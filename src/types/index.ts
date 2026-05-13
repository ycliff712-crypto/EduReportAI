export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  school_name: string;
}

export interface Student {
  id: string;
  name: string;
  student_id: string;
  class_name: string;
  gender: string;
  guardian_name: string;
  email?: string;
  phone?: string;
  status: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  subject_type: string;
}

export interface Exam {
  id: string;
  name: string;
  term: string;
  academic_year: string;
  class_name: string;
}

export interface Result {
  id: string;
  student_id: string;
  exam_id: string;
  subject_id: string;
  student_name: string;
  subject_name: string;
  exam_name: string;
  class_test: number;
  assignment: number;
  mid_term: number;
  exam_score: number;
  score: number;
  total_marks: number;
  grade: string;
  percentage: number;
}

export interface AIReport {
  id: string;
  exam_id: string;
  student_id?: string;
  student_name?: string;
  student_class?: string;
  student_gender?: string;
  student_average?: number;
  student_passed?: number;
  student_subjects?: number;
  title: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  predictions: string[];
  recommendations: string[];
  school_remark: string;
  generated_at: string;
}

export interface DashboardData {
  total_students: number;
  male_count: number;
  female_count: number;
  total_classes: number;
  average_score: number;
  pass_rate: number;
  total_results: number;
  students_by_class: { class_name: string; count: number }[];
  recent_exams: { id: string; name: string; class_name: string; academic_year: string }[];
}

export interface AnalyticsData {
  subject_performance: { subject: string; average: number; count: number }[];
  class_performance: { class_name: string; average: number; count: number }[];
  grade_frequency: Record<string, number>;
  top_performers: { name: string; average: number; class_name: string; subjects_count?: number }[];
  at_risk_students: { name: string; average: number; class_name: string }[];
  subject_rankings: { subject: string; average: number; count: number; rank: number; performance: string }[];
}

export interface DataOverview {
  students: number;
  classes: number;
  subjects: number;
  exams: number;
  results: number;
  ai_reports: number;
}

export interface Settings {
  account_email: string;
  account_name: string;
  account_role: string;
  school_name: string;
  data_overview: DataOverview;
}
