from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Student
from app.schemas.schemas import StudentCreate, StudentUpdate, StudentResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/students", tags=["students"])


@router.get("", response_model=list[StudentResponse])
async def list_students(
    search: str = Query("", description="Search by name or ID"),
    class_name: str = Query("", description="Filter by class"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Student).where(Student.user_id == user.id)
    if search:
        query = query.where(
            (Student.name.ilike(f"%{search}%")) | (Student.student_id.ilike(f"%{search}%"))
        )
    if class_name:
        query = query.where(Student.class_name == class_name)
    query = query.order_by(Student.name)
    result = await db.execute(query)
    return [StudentResponse(
        id=s.id, name=s.name, student_id=s.student_id, class_name=s.class_name,
        gender=s.gender, guardian_name=s.guardian_name, email=s.email,
        phone=s.phone, status=s.status,
    ) for s in result.scalars().all()]


@router.post("", response_model=StudentResponse, status_code=201)
async def create_student(data: StudentCreate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    student = Student(**data.model_dump(), user_id=user.id)
    db.add(student)
    await db.commit()
    await db.refresh(student)
    return StudentResponse(
        id=student.id, name=student.name, student_id=student.student_id,
        class_name=student.class_name, gender=student.gender,
        guardian_name=student.guardian_name, email=student.email,
        phone=student.phone, status=student.status,
    )


@router.put("/{sid}", response_model=StudentResponse)
async def update_student(sid: str, data: StudentUpdate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Student).where(Student.id == sid, Student.user_id == user.id))
    student = result.scalar_one_or_none()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(student, key, value)
    await db.commit()
    await db.refresh(student)
    return StudentResponse(
        id=student.id, name=student.name, student_id=student.student_id,
        class_name=student.class_name, gender=student.gender,
        guardian_name=student.guardian_name, email=student.email,
        phone=student.phone, status=student.status,
    )


@router.delete("/{sid}", status_code=204)
async def delete_student(sid: str, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Student).where(Student.id == sid, Student.user_id == user.id))
    student = result.scalar_one_or_none()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    await db.delete(student)
    await db.commit()


@router.delete("", status_code=204)
async def delete_all_students(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Student).where(Student.user_id == user.id))
    for s in result.scalars().all():
        await db.delete(s)
    await db.commit()
