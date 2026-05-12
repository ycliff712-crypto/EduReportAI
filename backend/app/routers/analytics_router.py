from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Student, Subject, Exam, Result, AIReport
from app.schemas.schemas import DashboardResponse, AnalyticsResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api", tags=["analytics"])


@router.get("/analytics/dashboard", response_model=DashboardResponse)
async def get_dashboard(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    students_result = await db.execute(select(Student).where(Student.user_id == user.id))
    students = students_result.scalars().all()
    total_students = len(students)
    male_count = sum(1 for s in students if s.gender.lower() == "male")
    female_count = sum(1 for s in students if s.gender.lower() == "female")
    classes = list(set(s.class_name for s in students))
    total_classes = len(classes)

    results_result = await db.execute(select(Result).where(Result.user_id == user.id))
    results = results_result.scalars().all()
    total_results = len(results)
    avg_score = sum(r.percentage for r in results) / len(results) if results else 0
    pass_rate = (sum(1 for r in results if r.percentage >= 50) / len(results)) * 100 if results else 0

    students_by_class = []
    class_counts = {}
    for s in students:
        class_counts[s.class_name] = class_counts.get(s.class_name, 0) + 1
    for cls, count in sorted(class_counts.items()):
        students_by_class.append({"class_name": cls, "count": count})

    exams_result = await db.execute(
        select(Exam).where(Exam.user_id == user.id).order_by(Exam.created_at.desc()).limit(5)
    )
    recent_exams = [
        {"id": e.id, "name": e.name, "class_name": e.class_name, "academic_year": e.academic_year}
        for e in exams_result.scalars().all()
    ]

    return DashboardResponse(
        total_students=total_students,
        male_count=male_count,
        female_count=female_count,
        total_classes=total_classes,
        average_score=round(avg_score, 1),
        pass_rate=round(pass_rate, 1),
        total_results=total_results,
        students_by_class=students_by_class,
        recent_exams=recent_exams,
    )


@router.get("/analytics", response_model=AnalyticsResponse)
async def get_analytics(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    results_result = await db.execute(select(Result).where(Result.user_id == user.id))
    results = results_result.scalars().all()

    subject_perf = {}
    for r in results:
        subject = await db.get(Subject, r.subject_id)
        name = subject.name if subject else "Unknown"
        subject_perf.setdefault(name, []).append(r.percentage)
    subject_performance = [
        {"subject": k, "average": round(sum(v) / len(v), 1), "count": len(v)}
        for k, v in sorted(subject_perf.items())
    ]

    class_perf = {}
    for r in results:
        exam = await db.get(Exam, r.exam_id)
        cls = exam.class_name if exam else "Unknown"
        class_perf.setdefault(cls, []).append(r.percentage)
    class_performance = [
        {"class_name": k, "average": round(sum(v) / len(v), 1), "count": len(v)}
        for k, v in sorted(class_perf.items())
    ]

    grade_frequency = {}
    for r in results:
        grade_frequency[r.grade] = grade_frequency.get(r.grade, 0) + 1

    student_avgs = {}
    student_classes = {}
    for r in results:
        student = await db.get(Student, r.student_id)
        if student:
            student_avgs.setdefault(student.name, []).append(r.percentage)
            student_classes[student.name] = student.class_name
    sorted_students = sorted(student_avgs.items(), key=lambda x: sum(x[1]) / len(x[1]), reverse=True)
    top_performers = [
        {"name": name, "average": round(sum(scores) / len(scores), 1), "class_name": student_classes.get(name, "")}
        for name, scores in sorted_students[:10]
    ]

    at_risk_students = [
        {"name": name, "average": round(sum(scores) / len(scores), 1), "class_name": student_classes.get(name, "")}
        for name, scores in sorted_students
        if sum(scores) / len(scores) < 50
    ]

    subject_rankings = sorted(subject_performance, key=lambda x: x["average"], reverse=True)
    for i, sr in enumerate(subject_rankings):
        sr["rank"] = i + 1
        avg = sr["average"]
        if avg >= 75:
            sr["performance"] = "Excellent"
        elif avg >= 60:
            sr["performance"] = "Good"
        elif avg >= 50:
            sr["performance"] = "Average"
        else:
            sr["performance"] = "Below Average"

    return AnalyticsResponse(
        subject_performance=subject_performance,
        class_performance=class_performance,
        grade_frequency=grade_frequency,
        top_performers=top_performers,
        at_risk_students=at_risk_students,
        subject_rankings=subject_rankings,
    )
