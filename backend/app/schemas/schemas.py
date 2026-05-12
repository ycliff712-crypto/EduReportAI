from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Auth
class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    school_name: str = "Smart School"

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    school_name: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# Student
class StudentCreate(BaseModel):
    name: str
    student_id: str
    class_name: str
    gender: str
    guardian_name: str = ""
    email: Optional[str] = None
    phone: Optional[str] = None

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    student_id: Optional[str] = None
    class_name: Optional[str] = None
    gender: Optional[str] = None
    guardian_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    status: Optional[str] = None

class StudentResponse(BaseModel):
    id: str
    name: str
    student_id: str
    class_name: str
    gender: str
    guardian_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    status: str


# Subject
class SubjectCreate(BaseModel):
    name: str
    code: str
    subject_type: str = "Core"

class SubjectUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    subject_type: Optional[str] = None

class SubjectResponse(BaseModel):
    id: str
    name: str
    code: str
    subject_type: str


# Exam
class ExamCreate(BaseModel):
    name: str
    term: str
    academic_year: str
    class_name: str

class ExamUpdate(BaseModel):
    name: Optional[str] = None
    term: Optional[str] = None
    academic_year: Optional[str] = None
    class_name: Optional[str] = None

class ExamResponse(BaseModel):
    id: str
    name: str
    term: str
    academic_year: str
    class_name: str


# Result
class ResultCreate(BaseModel):
    student_id: str
    exam_id: str
    subject_id: str
    score: float
    total_marks: int = 100

class ResultBulkEntry(BaseModel):
    exam_id: str
    subject_id: str
    entries: list[dict]

class ResultResponse(BaseModel):
    id: str
    student_id: str
    exam_id: str
    subject_id: str
    student_name: str
    subject_name: str
    exam_name: str
    score: float
    total_marks: int
    grade: str
    percentage: float


# AI Report
class AIReportGenerate(BaseModel):
    exam_id: str

class AIReportResponse(BaseModel):
    id: str
    exam_id: str
    title: str
    summary: str
    strengths: list[str]
    weaknesses: list[str]
    predictions: list[str]
    recommendations: list[str]
    generated_at: datetime


# Analytics
class DashboardResponse(BaseModel):
    total_students: int
    male_count: int
    female_count: int
    total_classes: int
    average_score: float
    pass_rate: float
    total_results: int
    students_by_class: list[dict]
    recent_exams: list[dict]

class AnalyticsResponse(BaseModel):
    subject_performance: list[dict]
    class_performance: list[dict]
    grade_frequency: dict
    top_performers: list[dict]
    at_risk_students: list[dict]
    subject_rankings: list[dict]


# Settings
class SchoolNameUpdate(BaseModel):
    school_name: str

class DataOverviewResponse(BaseModel):
    students: int
    classes: int
    subjects: int
    exams: int
    results: int
    ai_reports: int

class SettingsResponse(BaseModel):
    account_email: str
    account_name: str
    account_role: str
    school_name: str
    data_overview: DataOverviewResponse
