import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Student, Subject, Exam, Result, AIReport, score_to_grade
from app.schemas.schemas import AIReportGenerate, AIReportResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/reports", tags=["reports"])


async def generate_student_analysis(db: AsyncSession, exam_id: str, student_id: str, user_id: str) -> dict:
    exam = await db.get(Exam, exam_id)
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    student = await db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    result = await db.execute(
        select(Result).where(Result.exam_id == exam_id, Result.student_id == student_id, Result.user_id == user_id)
    )
    results = result.scalars().all()
    if not results:
        raise HTTPException(status_code=400, detail="No results found for this student in this exam")

    subject_results = []
    for r in results:
        subject = await db.get(Subject, r.subject_id)
        subject_results.append({
            "subject": subject.name if subject else "Unknown",
            "class_test": r.class_test,
            "assignment": r.assignment,
            "mid_term": r.mid_term,
            "exam_score": r.exam_score,
            "score": r.score,
            "total": r.total_marks,
            "grade": r.grade,
            "percentage": r.percentage,
        })

    percentages = [r.percentage for r in results]
    avg = sum(percentages) / len(percentages) if percentages else 0
    passed = sum(1 for p in percentages if p >= 50)
    num_subjects = len(results)

    sorted_by_score = sorted(subject_results, key=lambda x: x["percentage"], reverse=True)
    best = sorted_by_score[:3]
    worst = sorted_by_score[-3:] if len(sorted_by_score) >= 3 else sorted_by_score

    title = f"AI Report: {student.name} - {exam.name}"

    summary = (
        f"{student.name} performed {'well' if avg >= 60 else 'moderately'} in the {exam.name}, "
        f"achieving an average of {avg:.0f}/100 with strong results in "
        f"{best[0]['subject']} ({best[0]['score']:.0f}/100) "
        + (f"and {best[1]['subject']} ({best[1]['score']:.0f}/100). " if len(best) > 1 else ". ")
        + f"{'She' if student.gender == 'Female' else 'He'} consistently demonstrates solid understanding in "
        f"{'practical and theoretical topics' if avg >= 60 else 'some areas'} "
        f"but shows room for improvement in {worst[-1]['subject']}"
        + (" and some assessment consistency." if avg < 75 else ".")
    )

    strengths = []
    for sr in best:
        if sr["percentage"] >= 60:
            grade_label = sr["grade"]
            detail_parts = []
            if sr["class_test"] > 0 or sr["assignment"] > 0:
                detail_parts.append(f"{sr['score']:.0f}/{sr['total']}, {grade_label}")
            else:
                detail_parts.append(f"{sr['percentage']:.0f}%, {grade_label}")
            strengths.append(
                f"Strong {'theoretical and examination ' if sr['percentage'] >= 70 else ''}performance in "
                f"{sr['subject']} ({', '.join(detail_parts)}) indicating good grasp of concepts"
            )
    if not strengths:
        strengths.append(f"Shows potential across subjects with {avg:.0f}% average")

    high_class_tests = [sr for sr in subject_results if sr["class_test"] >= 8]
    if high_class_tests:
        subjects_str = " and ".join([s["subject"] for s in high_class_tests[:2]])
        strengths.append(
            f"High class test results in {subjects_str} "
            f"({'/'.join([str(int(s['class_test'])) + '/10' for s in high_class_tests[:2]])}) "
            f"reflecting quick comprehension and accuracy in class assessments"
        )

    weaknesses = []
    for sr in reversed(sorted_by_score):
        if sr["percentage"] < 70 and len(weaknesses) < 2:
            weaknesses.append(
                f"Lower continuous assessment and mid-term scores in {sr['subject']} "
                f"(Total {sr['score']:.0f}/{sr['total']}, {sr['grade']}) suggest gaps in "
                f"foundational concepts and application"
            )
    low_midterms = [sr for sr in subject_results if sr["mid_term"] > 0 and sr["mid_term"] < 22]
    if low_midterms and len(weaknesses) < 2:
        subjects_str = " and ".join([s["subject"] for s in low_midterms[:2]])
        weaknesses.append(
            f"Mid-term and exam contributions are relatively lower in {subjects_str} "
            f"indicating the need for more consistent exam preparation and time management"
        )
    if not weaknesses:
        weaknesses.append("All areas performing at acceptable levels")

    pronoun = "she" if student.gender == "Female" else "he"
    Pronoun = "She" if student.gender == "Female" else "He"

    predictions = []
    if avg >= 60:
        predictions.append(
            f"If {student.name} maintains {'her' if student.gender == 'Female' else 'his'} current effort "
            f"and addresses the identified concept gaps, {pronoun} is likely to perform well in "
            f"end-of-year exams and could achieve strong results in external assessments such as "
            f"WASSCE-level subjects."
        )
    else:
        predictions.append(
            f"{student.name} needs focused improvement to achieve passing grades in end-of-year exams."
        )

    recommendations = []
    for sr in reversed(sorted_by_score):
        if sr["percentage"] < 70 and len(recommendations) < 2:
            recommendations.append(
                f"Schedule weekly focused revision sessions for {sr['subject']} targeting core concepts "
                f"and complete targeted practice questions after each topic"
            )
    if len(recommendations) < 3:
        recommendations.append(
            f"Improve exam technique by practicing timed past-paper questions to convert "
            f"class-test accuracy into higher exam scores"
        )
    if best:
        recommendations.append(
            f"Continue strong work in {best[0]['subject']}"
            + (f" and {best[1]['subject']}" if len(best) > 1 else "")
            + " while seeking peer tutoring or teacher clarification on weaker topics."
        )

    school_remark = (
        f"{student.name} has shown {'commendable' if avg >= 60 else 'some'} effort and "
        f"{'clear' if avg >= 60 else 'developing'} potential this term; with focused revision on "
        f"weaker areas {pronoun} can move from {'good to excellent' if avg >= 60 else 'average to good'}. "
        f"Keep up the {'positive attitude' if avg >= 60 else 'effort'} and consistent practice"
        f"{chr(8212)}your hard work will pay off."
    )

    return {
        "title": title,
        "summary": summary,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "predictions": predictions,
        "recommendations": recommendations,
        "school_remark": school_remark,
        "student_average": round(avg, 1),
        "student_passed": passed,
        "student_subjects": num_subjects,
    }


async def generate_exam_analysis(db: AsyncSession, exam_id: str, user_id: str) -> dict:
    exam = await db.get(Exam, exam_id)
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    result = await db.execute(
        select(Result).where(Result.exam_id == exam_id, Result.user_id == user_id)
    )
    results = result.scalars().all()
    if not results:
        raise HTTPException(status_code=400, detail="No results found for this exam")

    percentages = [r.percentage for r in results]
    avg_score = sum(percentages) / len(percentages) if percentages else 0
    pass_count = sum(1 for p in percentages if p >= 50)
    pass_rate = (pass_count / len(percentages)) * 100 if percentages else 0

    subject_avgs = {}
    for r in results:
        subject = await db.get(Subject, r.subject_id)
        name = subject.name if subject else "Unknown"
        subject_avgs.setdefault(name, []).append(r.percentage)
    subject_performance = {k: sum(v) / len(v) for k, v in subject_avgs.items()}
    best_subjects = sorted(subject_performance.items(), key=lambda x: x[1], reverse=True)
    worst_subjects = sorted(subject_performance.items(), key=lambda x: x[1])

    student_avgs = {}
    for r in results:
        student = await db.get(Student, r.student_id)
        name = student.name if student else "Unknown"
        student_avgs.setdefault(name, []).append(r.percentage)

    title = f"AI Report: {exam.name} - {exam.class_name}"
    summary = (
        f"Analysis of {exam.name} for {exam.class_name}. "
        f"{len(results)} results across {len(subject_avgs)} subjects for {len(student_avgs)} students. "
        f"Class average: {avg_score:.1f}%. Pass rate: {pass_rate:.1f}%."
    )

    strengths, weaknesses, predictions, recommendations = [], [], [], []
    if avg_score >= 70:
        strengths.append(f"Strong overall class performance with {avg_score:.1f}% average")
    if pass_rate >= 80:
        strengths.append(f"High pass rate of {pass_rate:.1f}%")
    for subj, avg in best_subjects[:3]:
        if avg >= 60:
            strengths.append(f"Good performance in {subj} (avg {avg:.1f}%)")
    if not strengths:
        strengths.append("Students show potential for improvement")

    if avg_score < 50:
        weaknesses.append(f"Below-average class performance at {avg_score:.1f}%")
    for subj, avg in worst_subjects[:2]:
        if avg < 50:
            weaknesses.append(f"Low performance in {subj} (avg {avg:.1f}%)")
    if not weaknesses:
        weaknesses.append("All areas performing at acceptable levels")

    predictions.append(f"Expected improvement with targeted intervention")
    recommendations.append("Review teaching methods for subjects with below-average performance")

    return {
        "title": title, "summary": summary, "strengths": strengths,
        "weaknesses": weaknesses, "predictions": predictions,
        "recommendations": recommendations, "school_remark": "",
        "student_average": None, "student_passed": None, "student_subjects": None,
    }


def build_response(report: AIReport, analysis: dict, student=None) -> AIReportResponse:
    return AIReportResponse(
        id=report.id, exam_id=report.exam_id,
        student_id=report.student_id,
        student_name=student.name if student else None,
        student_class=student.class_name if student else None,
        student_gender=student.gender if student else None,
        student_average=analysis.get("student_average"),
        student_passed=analysis.get("student_passed"),
        student_subjects=analysis.get("student_subjects"),
        title=report.title, summary=report.summary,
        strengths=json.loads(report.strengths),
        weaknesses=json.loads(report.weaknesses),
        predictions=json.loads(report.predictions),
        recommendations=json.loads(report.recommendations),
        school_remark=report.school_remark,
        generated_at=report.generated_at,
    )


@router.get("", response_model=list[AIReportResponse])
async def list_reports(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(
        select(AIReport).where(AIReport.user_id == user.id).order_by(AIReport.generated_at.desc())
    )
    reports = result.scalars().all()
    responses = []
    for r in reports:
        student = await db.get(Student, r.student_id) if r.student_id else None
        student_results = []
        if student:
            res = await db.execute(
                select(Result).where(Result.exam_id == r.exam_id, Result.student_id == r.student_id, Result.user_id == user.id)
            )
            student_results = res.scalars().all()
        pcts = [sr.percentage for sr in student_results]
        avg = sum(pcts) / len(pcts) if pcts else None
        passed = sum(1 for p in pcts if p >= 50) if pcts else None
        responses.append(AIReportResponse(
            id=r.id, exam_id=r.exam_id,
            student_id=r.student_id,
            student_name=student.name if student else None,
            student_class=student.class_name if student else None,
            student_gender=student.gender if student else None,
            student_average=round(avg, 1) if avg is not None else None,
            student_passed=passed,
            student_subjects=len(student_results) if student_results else None,
            title=r.title, summary=r.summary,
            strengths=json.loads(r.strengths),
            weaknesses=json.loads(r.weaknesses),
            predictions=json.loads(r.predictions),
            recommendations=json.loads(r.recommendations),
            school_remark=r.school_remark,
            generated_at=r.generated_at,
        ))
    return responses


@router.post("", response_model=AIReportResponse, status_code=201)
async def generate_report(data: AIReportGenerate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    student = None
    if data.student_id:
        analysis = await generate_student_analysis(db, data.exam_id, data.student_id, user.id)
        student = await db.get(Student, data.student_id)
    else:
        analysis = await generate_exam_analysis(db, data.exam_id, user.id)

    report = AIReport(
        exam_id=data.exam_id,
        student_id=data.student_id,
        title=analysis["title"],
        summary=analysis["summary"],
        strengths=json.dumps(analysis["strengths"]),
        weaknesses=json.dumps(analysis["weaknesses"]),
        predictions=json.dumps(analysis["predictions"]),
        recommendations=json.dumps(analysis["recommendations"]),
        school_remark=analysis.get("school_remark", ""),
        user_id=user.id,
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)

    return AIReportResponse(
        id=report.id, exam_id=report.exam_id,
        student_id=report.student_id,
        student_name=student.name if student else None,
        student_class=student.class_name if student else None,
        student_gender=student.gender if student else None,
        student_average=analysis.get("student_average"),
        student_passed=analysis.get("student_passed"),
        student_subjects=analysis.get("student_subjects"),
        title=report.title, summary=report.summary,
        strengths=analysis["strengths"],
        weaknesses=analysis["weaknesses"],
        predictions=analysis["predictions"],
        recommendations=analysis["recommendations"],
        school_remark=analysis.get("school_remark", ""),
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
