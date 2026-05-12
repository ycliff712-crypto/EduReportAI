from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Exam
from app.schemas.schemas import ExamCreate, ExamUpdate, ExamResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/exams", tags=["exams"])


@router.get("", response_model=list[ExamResponse])
async def list_exams(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Exam).where(Exam.user_id == user.id).order_by(Exam.created_at.desc()))
    return [ExamResponse(id=e.id, name=e.name, term=e.term, academic_year=e.academic_year, class_name=e.class_name) for e in result.scalars().all()]


@router.post("", response_model=ExamResponse, status_code=201)
async def create_exam(data: ExamCreate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    exam = Exam(**data.model_dump(), user_id=user.id)
    db.add(exam)
    await db.commit()
    await db.refresh(exam)
    return ExamResponse(id=exam.id, name=exam.name, term=exam.term, academic_year=exam.academic_year, class_name=exam.class_name)


@router.put("/{eid}", response_model=ExamResponse)
async def update_exam(eid: str, data: ExamUpdate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Exam).where(Exam.id == eid, Exam.user_id == user.id))
    exam = result.scalar_one_or_none()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(exam, key, value)
    await db.commit()
    await db.refresh(exam)
    return ExamResponse(id=exam.id, name=exam.name, term=exam.term, academic_year=exam.academic_year, class_name=exam.class_name)


@router.delete("/{eid}", status_code=204)
async def delete_exam(eid: str, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Exam).where(Exam.id == eid, Exam.user_id == user.id))
    exam = result.scalar_one_or_none()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    await db.delete(exam)
    await db.commit()
