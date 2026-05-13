import csv
import io
import json
from datetime import datetime
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.auth import get_current_user
from app.models.models import Student, Subject, Exam, Result, AIReport

router = APIRouter(prefix="/api/export", tags=["Export"])


# ── helpers ──────────────────────────────────────────────────────────────

def _grade(score: float) -> str:
    if score >= 80: return "A1"
    if score >= 70: return "B2"
    if score >= 65: return "B3"
    if score >= 60: return "C4"
    if score >= 55: return "C5"
    if score >= 50: return "C6"
    if score >= 40: return "D7"
    if score >= 30: return "E8"
    return "F9"


async def _students(db: AsyncSession, user_id: str):
    rows = (await db.execute(select(Student).where(Student.user_id == user_id).order_by(Student.name))).scalars().all()
    return rows


async def _results_with_names(db: AsyncSession, user_id: str, exam_id: str = ""):
    q = select(Result, Student.name, Student.student_id.label("sid"), Subject.name.label("subj"), Exam.name.label("exam_name"), Exam.class_name.label("cls"))\
        .join(Student, Result.student_id == Student.id)\
        .join(Subject, Result.subject_id == Subject.id)\
        .join(Exam, Result.exam_id == Exam.id)\
        .where(Result.user_id == user_id)
    if exam_id:
        q = q.where(Result.exam_id == exam_id)
    q = q.order_by(Student.name)
    return (await db.execute(q)).all()


async def _reports(db: AsyncSession, user_id: str):
    q = select(AIReport, Student.name.label("sname"), Student.student_id.label("sid"), Exam.name.label("ename"), Exam.class_name.label("cls"))\
        .join(Exam, AIReport.exam_id == Exam.id)\
        .outerjoin(Student, AIReport.student_id == Student.id)\
        .where(AIReport.user_id == user_id)\
        .order_by(AIReport.generated_at.desc())
    return (await db.execute(q)).all()


# ── CSV ──────────────────────────────────────────────────────────────────

@router.get("/students/csv")
async def export_students_csv(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _students(db, user["id"])
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Name", "Student ID", "Class", "Gender", "Guardian"])
    for s in rows:
        w.writerow([s.name, s.student_id, s.class_name, s.gender, s.guardian_name or ""])
    buf.seek(0)
    return StreamingResponse(buf, media_type="text/csv",
                             headers={"Content-Disposition": f"attachment; filename=students_{datetime.now():%Y%m%d}.csv"})


@router.get("/results/csv")
async def export_results_csv(exam_id: str = "", db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _results_with_names(db, user["id"], exam_id)
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Student", "Student ID", "Exam", "Class", "Subject", "C/Test", "Assignment", "Mid-Term", "Exam Score", "Total", "Grade"])
    for r, sname, sid, subj, ename, cls in rows:
        w.writerow([sname, sid, ename, cls, subj, r.class_test, r.assignment, r.mid_term, r.exam_score, r.score, r.grade])
    buf.seek(0)
    return StreamingResponse(buf, media_type="text/csv",
                             headers={"Content-Disposition": f"attachment; filename=results_{datetime.now():%Y%m%d}.csv"})


@router.get("/reports/csv")
async def export_reports_csv(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _reports(db, user["id"])
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Title", "Student", "Student ID", "Exam", "Class", "Summary", "Strengths", "Weaknesses", "Predictions", "Recommendations", "School Remark", "Generated"])
    for rpt, sname, sid, ename, cls in rows:
        strengths = "; ".join(json.loads(rpt.strengths)) if rpt.strengths else ""
        weaknesses = "; ".join(json.loads(rpt.weaknesses)) if rpt.weaknesses else ""
        predictions = "; ".join(json.loads(rpt.predictions)) if rpt.predictions else ""
        recommendations = "; ".join(json.loads(rpt.recommendations)) if rpt.recommendations else ""
        w.writerow([rpt.title, sname or "", sid or "", ename, cls, rpt.summary, strengths, weaknesses, predictions, recommendations, rpt.school_remark, rpt.generated_at.strftime("%Y-%m-%d %H:%M")])
    buf.seek(0)
    return StreamingResponse(buf, media_type="text/csv",
                             headers={"Content-Disposition": f"attachment; filename=ai_reports_{datetime.now():%Y%m%d}.csv"})


# ── PDF ──────────────────────────────────────────────────────────────────

def _build_pdf_students(rows):
    from reportlab.lib.pagesizes import A4
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4)
    styles = getSampleStyleSheet()
    elements = [Paragraph("EduReport AI - Students Report", styles["Title"]), Spacer(1, 12)]
    data = [["#", "Name", "Student ID", "Class", "Gender", "Guardian"]]
    for i, s in enumerate(rows, 1):
        data.append([str(i), s.name, s.student_id, s.class_name, s.gender, s.guardian_name or ""])
    t = Table(data, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1B3A5C")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F1F5F9")]),
    ]))
    elements.append(t)
    doc.build(elements)
    buf.seek(0)
    return buf


def _build_pdf_results(rows):
    from reportlab.lib.pagesizes import A4, landscape
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=landscape(A4))
    styles = getSampleStyleSheet()
    elements = [Paragraph("EduReport AI - Results Report", styles["Title"]), Spacer(1, 12)]
    data = [["#", "Student", "ID", "Exam", "Class", "Subject", "C/Test", "Assign", "Mid-T", "Exam", "Total", "Grade"]]
    for i, (r, sname, sid, subj, ename, cls) in enumerate(rows, 1):
        data.append([str(i), sname, sid, ename, cls, subj, str(r.class_test), str(r.assignment), str(r.mid_term), str(r.exam_score), str(r.score), r.grade])
    t = Table(data, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1B3A5C")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F1F5F9")]),
    ]))
    elements.append(t)
    doc.build(elements)
    buf.seek(0)
    return buf


def _build_pdf_reports(rows):
    from reportlab.lib.pagesizes import A4
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4)
    styles = getSampleStyleSheet()
    heading = ParagraphStyle("rptHeading", parent=styles["Heading2"], textColor=colors.HexColor("#1B3A5C"))
    elements = [Paragraph("EduReport AI - AI Reports", styles["Title"]), Spacer(1, 12)]
    for rpt, sname, sid, ename, cls in rows:
        elements.append(Paragraph(rpt.title, heading))
        if sname:
            elements.append(Paragraph(f"<b>Student:</b> {sname} ({sid}) | <b>Class:</b> {cls} | <b>Exam:</b> {ename}", styles["Normal"]))
        else:
            elements.append(Paragraph(f"<b>Exam:</b> {ename} | <b>Class:</b> {cls}", styles["Normal"]))
        elements.append(Spacer(1, 6))
        elements.append(Paragraph(f"<i>{rpt.summary}</i>", styles["Normal"]))
        elements.append(Spacer(1, 6))
        strengths = json.loads(rpt.strengths) if rpt.strengths else []
        weaknesses = json.loads(rpt.weaknesses) if rpt.weaknesses else []
        predictions = json.loads(rpt.predictions) if rpt.predictions else []
        recommendations = json.loads(rpt.recommendations) if rpt.recommendations else []
        for label, items, col in [("Strengths", strengths, "#10B981"), ("Areas for Improvement", weaknesses, "#EF4444"), ("Predictions", predictions, "#3B82F6"), ("Recommendations", recommendations, "#F59E0B")]:
            if items:
                elements.append(Paragraph(f"<font color='{col}'><b>{label}:</b></font>", styles["Normal"]))
                for item in items:
                    elements.append(Paragraph(f"  • {item}", styles["Normal"]))
        if rpt.school_remark:
            elements.append(Spacer(1, 4))
            elements.append(Paragraph(f"<b>School Remark:</b> <i>{rpt.school_remark}</i>", styles["Normal"]))
        elements.append(Spacer(1, 18))
    doc.build(elements)
    buf.seek(0)
    return buf


@router.get("/students/pdf")
async def export_students_pdf(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _students(db, user["id"])
    buf = _build_pdf_students(rows)
    return StreamingResponse(buf, media_type="application/pdf",
                             headers={"Content-Disposition": f"attachment; filename=students_{datetime.now():%Y%m%d}.pdf"})


@router.get("/results/pdf")
async def export_results_pdf(exam_id: str = "", db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _results_with_names(db, user["id"], exam_id)
    buf = _build_pdf_results(rows)
    return StreamingResponse(buf, media_type="application/pdf",
                             headers={"Content-Disposition": f"attachment; filename=results_{datetime.now():%Y%m%d}.pdf"})


@router.get("/reports/pdf")
async def export_reports_pdf(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _reports(db, user["id"])
    buf = _build_pdf_reports(rows)
    return StreamingResponse(buf, media_type="application/pdf",
                             headers={"Content-Disposition": f"attachment; filename=ai_reports_{datetime.now():%Y%m%d}.pdf"})


# ── Word (DOCX) ─────────────────────────────────────────────────────────

def _build_docx_students(rows):
    from docx import Document
    from docx.shared import Inches, Pt, RGBColor
    from docx.enum.table import WD_TABLE_ALIGNMENT
    doc = Document()
    doc.add_heading("EduReport AI - Students Report", level=1)
    doc.add_paragraph(f"Generated: {datetime.now():%B %d, %Y}")
    table = doc.add_table(rows=1, cols=5)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(["Name", "Student ID", "Class", "Gender", "Guardian"]):
        cell = table.rows[0].cells[i]
        cell.text = h
        for p in cell.paragraphs:
            for run in p.runs:
                run.bold = True
    for s in rows:
        row = table.add_row().cells
        row[0].text = s.name
        row[1].text = s.student_id
        row[2].text = s.class_name
        row[3].text = s.gender
        row[4].text = s.guardian_name or ""
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf


def _build_docx_results(rows):
    from docx import Document
    from docx.enum.table import WD_TABLE_ALIGNMENT
    doc = Document()
    doc.add_heading("EduReport AI - Results Report", level=1)
    doc.add_paragraph(f"Generated: {datetime.now():%B %d, %Y}")
    table = doc.add_table(rows=1, cols=10)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(["Student", "ID", "Exam", "Subject", "C/Test", "Assign", "Mid-Term", "Exam", "Total", "Grade"]):
        cell = table.rows[0].cells[i]
        cell.text = h
        for p in cell.paragraphs:
            for run in p.runs:
                run.bold = True
    for r, sname, sid, subj, ename, cls in rows:
        row = table.add_row().cells
        row[0].text = sname
        row[1].text = sid
        row[2].text = ename
        row[3].text = subj
        row[4].text = str(r.class_test)
        row[5].text = str(r.assignment)
        row[6].text = str(r.mid_term)
        row[7].text = str(r.exam_score)
        row[8].text = str(r.score)
        row[9].text = r.grade
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf


def _build_docx_reports(rows):
    from docx import Document
    doc = Document()
    doc.add_heading("EduReport AI - AI Reports", level=1)
    doc.add_paragraph(f"Generated: {datetime.now():%B %d, %Y}")
    for rpt, sname, sid, ename, cls in rows:
        doc.add_heading(rpt.title, level=2)
        if sname:
            doc.add_paragraph(f"Student: {sname} ({sid}) | Class: {cls} | Exam: {ename}")
        else:
            doc.add_paragraph(f"Exam: {ename} | Class: {cls}")
        doc.add_paragraph(rpt.summary).italic = True
        strengths = json.loads(rpt.strengths) if rpt.strengths else []
        weaknesses = json.loads(rpt.weaknesses) if rpt.weaknesses else []
        predictions = json.loads(rpt.predictions) if rpt.predictions else []
        recommendations = json.loads(rpt.recommendations) if rpt.recommendations else []
        for label, items in [("Strengths", strengths), ("Areas for Improvement", weaknesses), ("Predictions", predictions), ("Recommendations", recommendations)]:
            if items:
                doc.add_heading(label, level=3)
                for item in items:
                    doc.add_paragraph(item, style="List Bullet")
        if rpt.school_remark:
            doc.add_heading("School Remark", level=3)
            doc.add_paragraph(rpt.school_remark).italic = True
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf


@router.get("/students/docx")
async def export_students_docx(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _students(db, user["id"])
    buf = _build_docx_students(rows)
    return StreamingResponse(buf, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                             headers={"Content-Disposition": f"attachment; filename=students_{datetime.now():%Y%m%d}.docx"})


@router.get("/results/docx")
async def export_results_docx(exam_id: str = "", db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _results_with_names(db, user["id"], exam_id)
    buf = _build_docx_results(rows)
    return StreamingResponse(buf, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                             headers={"Content-Disposition": f"attachment; filename=results_{datetime.now():%Y%m%d}.docx"})


@router.get("/reports/docx")
async def export_reports_docx(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    rows = await _reports(db, user["id"])
    buf = _build_docx_reports(rows)
    return StreamingResponse(buf, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                             headers={"Content-Disposition": f"attachment; filename=ai_reports_{datetime.now():%Y%m%d}.docx"})
