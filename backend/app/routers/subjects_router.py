from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Subject
from app.schemas.schemas import SubjectCreate, SubjectUpdate, SubjectResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/subjects", tags=["subjects"])


@router.get("", response_model=list[SubjectResponse])
async def list_subjects(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Subject).where(Subject.user_id == user.id).order_by(Subject.name))
    return [SubjectResponse(id=s.id, name=s.name, code=s.code, subject_type=s.subject_type) for s in result.scalars().all()]


@router.post("", response_model=SubjectResponse, status_code=201)
async def create_subject(data: SubjectCreate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    subject = Subject(**data.model_dump(), user_id=user.id)
    db.add(subject)
    await db.commit()
    await db.refresh(subject)
    return SubjectResponse(id=subject.id, name=subject.name, code=subject.code, subject_type=subject.subject_type)


@router.put("/{sid}", response_model=SubjectResponse)
async def update_subject(sid: str, data: SubjectUpdate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Subject).where(Subject.id == sid, Subject.user_id == user.id))
    subject = result.scalar_one_or_none()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(subject, key, value)
    await db.commit()
    await db.refresh(subject)
    return SubjectResponse(id=subject.id, name=subject.name, code=subject.code, subject_type=subject.subject_type)


@router.delete("/{sid}", status_code=204)
async def delete_subject(sid: str, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Subject).where(Subject.id == sid, Subject.user_id == user.id))
    subject = result.scalar_one_or_none()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    await db.delete(subject)
    await db.commit()
