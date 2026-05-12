from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Student, Subject, Exam, Result, AIReport, SchoolSettings
from app.schemas.schemas import SchoolNameUpdate, SettingsResponse, DataOverviewResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("", response_model=SettingsResponse)
async def get_settings(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    settings_result = await db.execute(
        select(SchoolSettings).where(SchoolSettings.user_id == user.id)
    )
    settings = settings_result.scalar_one_or_none()
    school_name = settings.school_name if settings and settings.school_name else user.school_name

    students = await db.execute(select(func.count()).select_from(Student).where(Student.user_id == user.id))
    students_count = students.scalar() or 0

    classes_result = await db.execute(
        select(Student.class_name).where(Student.user_id == user.id).distinct()
    )
    classes_count = len(classes_result.all())

    subjects = await db.execute(select(func.count()).select_from(Subject).where(Subject.user_id == user.id))
    subjects_count = subjects.scalar() or 0

    exams = await db.execute(select(func.count()).select_from(Exam).where(Exam.user_id == user.id))
    exams_count = exams.scalar() or 0

    results = await db.execute(select(func.count()).select_from(Result).where(Result.user_id == user.id))
    results_count = results.scalar() or 0

    reports = await db.execute(select(func.count()).select_from(AIReport).where(AIReport.user_id == user.id))
    reports_count = reports.scalar() or 0

    return SettingsResponse(
        account_email=user.email,
        account_name=user.name,
        account_role=user.role,
        school_name=school_name,
        data_overview=DataOverviewResponse(
            students=students_count,
            classes=classes_count,
            subjects=subjects_count,
            exams=exams_count,
            results=results_count,
            ai_reports=reports_count,
        ),
    )


@router.put("/school-name")
async def update_school_name(data: SchoolNameUpdate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    settings_result = await db.execute(
        select(SchoolSettings).where(SchoolSettings.user_id == user.id)
    )
    settings = settings_result.scalar_one_or_none()
    if settings:
        settings.school_name = data.school_name
    else:
        settings = SchoolSettings(school_name=data.school_name, user_id=user.id)
        db.add(settings)

    user.school_name = data.school_name
    await db.commit()
    return {"school_name": data.school_name}
