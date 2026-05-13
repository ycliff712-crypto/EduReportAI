from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.models import User, Student, Subject, Exam, Result, score_to_grade, AIReport
from app.schemas.schemas import ResultCreate, ResultResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/results", tags=["results"])


@router.get("", response_model=list[ResultResponse])
async def list_results(
    exam_id: str = Query("", description="Filter by exam"),
    student_id: str = Query("", description="Filter by student"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Result).where(Result.user_id == user.id)
    if exam_id:
        query = query.where(Result.exam_id == exam_id)
    if student_id:
        query = query.where(Result.student_id == student_id)
    query = query.order_by(Result.created_at.desc())
    result = await db.execute(query)
    rows = result.scalars().all()

    responses = []
    for r in rows:
        student = await db.get(Student, r.student_id)
        subject = await db.get(Subject, r.subject_id)
        exam = await db.get(Exam, r.exam_id)
        responses.append(ResultResponse(
            id=r.id, student_id=r.student_id, exam_id=r.exam_id, subject_id=r.subject_id,
            student_name=student.name if student else "Unknown",
            subject_name=subject.name if subject else "Unknown",
            exam_name=exam.name if exam else "Unknown",
            class_test=r.class_test, assignment=r.assignment,
            mid_term=r.mid_term, exam_score=r.exam_score,
            score=r.score, total_marks=r.total_marks, grade=r.grade, percentage=r.percentage,
        ))
    return responses


@router.post("", response_model=ResultResponse, status_code=201)
async def create_result(data: ResultCreate, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    student = await db.get(Student, data.student_id)
    if not student or student.user_id != user.id:
        raise HTTPException(status_code=404, detail="Student not found")
    exam = await db.get(Exam, data.exam_id)
    if not exam or exam.user_id != user.id:
        raise HTTPException(status_code=404, detail="Exam not found")
    subject = await db.get(Subject, data.subject_id)
    if not subject or subject.user_id != user.id:
        raise HTTPException(status_code=404, detail="Subject not found")

    total = data.class_test + data.assignment + data.mid_term + data.exam_score
    if total > 0:
        score = total
    else:
        score = data.score
    total_marks = data.total_marks

    existing = await db.execute(
        select(Result).where(
            Result.student_id == data.student_id,
            Result.exam_id == data.exam_id,
            Result.subject_id == data.subject_id,
            Result.user_id == user.id,
        )
    )
    existing_result = existing.scalar_one_or_none()

    pct = (score / total_marks) * 100 if total_marks > 0 else 0
    grade = score_to_grade(pct)

    if existing_result:
        existing_result.class_test = data.class_test
        existing_result.assignment = data.assignment
        existing_result.mid_term = data.mid_term
        existing_result.exam_score = data.exam_score
        existing_result.score = score
        existing_result.total_marks = total_marks
        existing_result.grade = grade
        existing_result.percentage = round(pct, 1)
        await db.commit()
        await db.refresh(existing_result)
        r = existing_result
    else:
        r = Result(
            student_id=data.student_id, exam_id=data.exam_id, subject_id=data.subject_id,
            class_test=data.class_test, assignment=data.assignment,
            mid_term=data.mid_term, exam_score=data.exam_score,
            score=score, total_marks=total_marks, grade=grade,
            percentage=round(pct, 1), user_id=user.id,
        )
        db.add(r)
        await db.commit()
        await db.refresh(r)

    return ResultResponse(
        id=r.id, student_id=r.student_id, exam_id=r.exam_id, subject_id=r.subject_id,
        student_name=student.name, subject_name=subject.name, exam_name=exam.name,
        class_test=r.class_test, assignment=r.assignment,
        mid_term=r.mid_term, exam_score=r.exam_score,
        score=r.score, total_marks=r.total_marks, grade=r.grade, percentage=r.percentage,
    )


@router.delete("/{rid}", status_code=204)
async def delete_result(rid: str, db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Result).where(Result.id == rid, Result.user_id == user.id))
    r = result.scalar_one_or_none()
    if not r:
        raise HTTPException(status_code=404, detail="Result not found")
    await db.delete(r)
    await db.commit()


@router.delete("", status_code=204)
async def clear_all_results(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    await db.execute(delete(AIReport).where(AIReport.user_id == user.id))
    await db.execute(delete(Result).where(Result.user_id == user.id))
    await db.commit()
