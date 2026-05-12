import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Student, Subject, Exam, Result, AIReport, score_to_grade
from app.schemas.schemas import AIReportGenerate, AIReportResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/reports", tags=["reports"])


async def generate_ai_analysis(db: AsyncSession, exam_id: str, user_id: str) -> dict:
    exam = await db.get(Exam, exam_id)
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    result = await db.execute(
        select(Result).where(Result.exam_id == exam_id, Result.user_id == user_id)
    )
    results = result.scalars().all()
    if not results:
        raise HTTPException(status_code=400, detail="No results found for this exam")

    scores = [r.score for r in results]
    percentages = [r.percentage for r in results]
    avg_score = sum(percentages) / len(percentages) if percentages else 0
    pass_count = sum(1 for p in percentages if p >= 50)
    fail_count = len(percentages) - pass_count
    pass_rate = (pass_count / len(percentages)) * 100 if percentages else 0
    max_score = max(percentages) if percentages else 0
    min_score = min(percentages) if percentages else 0

    subject_avgs = {}
    for r in results:
        subject = await db.get(Subject, r.subject_id)
        name = subject.name if subject else "Unknown"
        subject_avgs.setdefault(name, []).append(r.percentage)
    subject_performance = {k: sum(v) / len(v) for k, v in subject_avgs.items()}
    best_subjects = sorted(subject_performance.items(), key=lambda x: x[1], reverse=True)
    worst_subjects = sorted(subject_performance.items(), key=lambda x: x[1])

    grade_dist = {}
    for r in results:
        grade_dist[r.grade] = grade_dist.get(r.grade, 0) + 1

    student_avgs = {}
    for r in results:
        student = await db.get(Student, r.student_id)
        name = student.name if student else "Unknown"
        student_avgs.setdefault(name, []).append(r.percentage)
    student_performance = {k: sum(v) / len(v) for k, v in student_avgs.items()}
    top_students = sorted(student_performance.items(), key=lambda x: x[1], reverse=True)[:5]
    at_risk = [s for s, avg in student_performance.items() if avg < 50]

    title = f"AI Report: {exam.name} - {exam.class_name}"
    summary = (
        f"Analysis of {exam.name} for {exam.class_name} ({exam.term}, {exam.academic_year}). "
        f"{len(results)} results analyzed across {len(subject_avgs)} subjects for {len(student_avgs)} students. "
        f"Class average: {avg_score:.1f}%. Pass rate: {pass_rate:.1f}% ({pass_count} passed, {fail_count} failed). "
        f"Score range: {min_score:.1f}% - {max_score:.1f}%."
    )

    strengths = []
    if avg_score >= 70:
        strengths.append(f"Strong overall class performance with {avg_score:.1f}% average")
    if pass_rate >= 80:
        strengths.append(f"High pass rate of {pass_rate:.1f}%")
    for subj, avg in best_subjects[:3]:
        if avg >= 60:
            strengths.append(f"Good performance in {subj} (avg {avg:.1f}%)")
    if top_students:
        strengths.append(f"Top performer: {top_students[0][0]} with {top_students[0][1]:.1f}% average")
    if not strengths:
        strengths.append("Students show potential for improvement across subjects")

    weaknesses = []
    if avg_score < 50:
        weaknesses.append(f"Below-average class performance at {avg_score:.1f}%")
    if pass_rate < 70:
        weaknesses.append(f"Pass rate of {pass_rate:.1f}% needs improvement")
    for subj, avg in worst_subjects[:3]:
        if avg < 50:
            weaknesses.append(f"Low performance in {subj} (avg {avg:.1f}%)")
    if at_risk:
        weaknesses.append(f"{len(at_risk)} student(s) at risk of failing: {', '.join(at_risk[:3])}")
    if not weaknesses:
        weaknesses.append("All areas performing at acceptable levels")

    predictions = []
    if avg_score >= 70:
        predictions.append("Class is on track to achieve above-average performance")
    elif avg_score >= 50:
        predictions.append("Class performance is moderate and may improve with targeted intervention")
    else:
        predictions.append("Class needs significant support to improve pass rates")
    if at_risk:
        predictions.append(f"{len(at_risk)} student(s) may fail without additional support")
    predictions.append(f"Expected class average next term: {min(100, avg_score * 1.05):.1f}% with intervention")

    recommendations = []
    for subj, avg in worst_subjects[:2]:
        if avg < 60:
            recommendations.append(f"Provide extra tutoring in {subj} (currently {avg:.1f}%)")
    if at_risk:
        recommendations.append(f"Create individual improvement plans for at-risk students")
    if pass_rate < 80:
        recommendations.append("Implement peer-study groups to improve pass rate")
    recommendations.append("Review teaching methods for subjects with below-average performance")
    if not recommendations or len(recommendations) < 2:
        recommendations.append("Continue current teaching approach with periodic assessments")

    return {
        "title": title,
        "summary": summary,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "predictions": predictions,
        "recommendations": recommendations,
    }


@router.get("", response_model=list[AIReportResponse])
async def list_reports(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(
        select(AIReport).where(AIReport.user_id == user.id).order_by(AIReport.generated_at.desc())
    )
    reports = result.scalars().all()
    return [AIReportResponse(
        id=r.id, exam_id=r.exam_id, title=r.title, summary=r.summary,
        strengths=json.loads(r.strengths), weaknesses=json.loads(r.weaknesses),
        predictions=json.loads(r.predictions), recommendations=json.loads(r.recommendations),
        generated_at=r.generated_at,
    ) for r in reports]


@router.post("", response_model=AIReportResponse, status_code=201)
async def generate_report(data: AIReportGenerate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    analysis = await generate_ai_analysis(db, data.exam_id, user.id)

    report = AIReport(
        exam_id=data.exam_id,
        title=analysis["title"],
        summary=analysis["summary"],
        strengths=json.dumps(analysis["strengths"]),
        weaknesses=json.dumps(analysis["weaknesses"]),
        predictions=json.dumps(analysis["predictions"]),
        recommendations=json.dumps(analysis["recommendations"]),
        user_id=user.id,
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)

    return AIReportResponse(
        id=report.id, exam_id=report.exam_id, title=report.title, summary=report.summary,
        strengths=analysis["strengths"], weaknesses=analysis["weaknesses"],
        predictions=analysis["predictions"], recommendations=analysis["recommendations"],
        generated_at=report.generated_at,
    )


@router.delete("/{rid}", status_code=204)
async def delete_report(rid: str, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(AIReport).where(AIReport.id == rid, AIReport.user_id == user.id))
    report = result.scalar_one_or_none()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    await db.delete(report)
    await db.commit()
