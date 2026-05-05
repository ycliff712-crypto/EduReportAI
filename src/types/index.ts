export interface Student {
  id: string;
  name: string;
  grade: string;
  section: string;
  rollNumber: string;
  avatar?: string;
  email?: string;
  phone?: string;
  parentName?: string;
  attendance: number;
  averageScore: number;
  status: 'active' | 'inactive';
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  teacher: string;
  grade: string;
  studentsCount: number;
  icon: string;
  color: string;
}

export interface Exam {
  id: string;
  name: string;
  subject: string;
  date: string;
  duration: string;
  totalMarks: number;
  grade: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  studentsCount: number;
}

export interface Result {
  id: string;
  studentName: string;
  examName: string;
  subject: string;
  score: number;
  totalMarks: number;
  grade: string;
  percentage: number;
  rank?: number;
  date: string;
}

export interface AIReport {
  id: string;
  title: string;
  type: 'student' | 'class' | 'subject' | 'overall';
  generatedAt: string;
  status: 'ready' | 'generating' | 'failed';
  summary: string;
  insights: string[];
}

export interface AnalyticsData {
  label: string;
  value: number;
  color: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalSubjects: number;
  totalExams: number;
  averageScore: number;
  attendanceRate: number;
  passRate: number;
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  StudentDetail: { student: Student };
  SubjectDetail: { subject: Subject };
  ExamDetail: { exam: Exam };
  ResultDetail: { result: Result };
  ReportDetail: { report: AIReport };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Students: undefined;
  Exams: undefined;
  Reports: undefined;
  More: undefined;
};
