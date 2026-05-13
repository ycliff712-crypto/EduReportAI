import AsyncStorage from '@react-native-async-storage/async-storage';
import { Student, Subject, Exam, Result, AIReport, DashboardData, AnalyticsData, Settings } from '../types';

const API_URL = 'https://edureport-ai-api.fly.dev';

let authToken: string | null = null;

async function getToken(): Promise<string | null> {
  if (authToken) return authToken;
  authToken = await AsyncStorage.getItem('token');
  return authToken;
}

export function setToken(token: string | null) {
  authToken = token;
  if (token) AsyncStorage.setItem('token', token);
  else AsyncStorage.removeItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...((options.headers as Record<string, string>) || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (res.status === 204) return undefined as unknown as T;
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

// Auth
export async function login(email: string, password: string) {
  return request<{ access_token: string; user: any }>('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password }),
  });
}

export async function register(email: string, password: string, name: string, school_name: string) {
  return request<{ access_token: string; user: any }>('/api/auth/register', {
    method: 'POST', body: JSON.stringify({ email, password, name, school_name }),
  });
}

export async function getMe() {
  return request<any>('/api/auth/me');
}

// Students
export async function getStudents(search = '', class_name = '') {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (class_name) params.set('class_name', class_name);
  return request<Student[]>(`/api/students?${params}`);
}

export async function createStudent(data: Omit<Student, 'id' | 'status'>) {
  return request<Student>('/api/students', { method: 'POST', body: JSON.stringify(data) });
}

export async function deleteStudent(id: string) {
  return request<void>(`/api/students/${id}`, { method: 'DELETE' });
}

export async function deleteAllStudents() {
  return request<void>('/api/students', { method: 'DELETE' });
}

// Subjects
export async function getSubjects() {
  return request<Subject[]>('/api/subjects');
}

export async function createSubject(data: { name: string; code: string; subject_type: string }) {
  return request<Subject>('/api/subjects', { method: 'POST', body: JSON.stringify(data) });
}

export async function deleteSubject(id: string) {
  return request<void>(`/api/subjects/${id}`, { method: 'DELETE' });
}

// Exams
export async function getExams() {
  return request<Exam[]>('/api/exams');
}

export async function createExam(data: { name: string; term: string; academic_year: string; class_name: string }) {
  return request<Exam>('/api/exams', { method: 'POST', body: JSON.stringify(data) });
}

export async function deleteExam(id: string) {
  return request<void>(`/api/exams/${id}`, { method: 'DELETE' });
}

// Results
export async function getResults(exam_id = '', student_id = '') {
  const params = new URLSearchParams();
  if (exam_id) params.set('exam_id', exam_id);
  if (student_id) params.set('student_id', student_id);
  const qs = params.toString();
  return request<Result[]>(`/api/results${qs ? '?' + qs : ''}`);
}

export async function createResult(data: { student_id: string; exam_id: string; subject_id: string; class_test: number; assignment: number; mid_term: number; exam_score: number; score?: number; total_marks?: number }) {
  return request<Result>('/api/results', { method: 'POST', body: JSON.stringify(data) });
}

export async function deleteResult(id: string) {
  return request<void>(`/api/results/${id}`, { method: 'DELETE' });
}

export async function clearAllResults() {
  return request<void>('/api/results', { method: 'DELETE' });
}

// Reports
export async function getReports() {
  return request<AIReport[]>('/api/reports');
}

export async function generateReport(exam_id: string, student_id?: string) {
  return request<AIReport>('/api/reports', { method: 'POST', body: JSON.stringify({ exam_id, student_id }) });
}

export async function deleteReport(id: string) {
  return request<void>(`/api/reports/${id}`, { method: 'DELETE' });
}

// Analytics
export async function getDashboard() {
  return request<DashboardData>('/api/analytics/dashboard');
}

export async function getAnalytics() {
  return request<AnalyticsData>('/api/analytics');
}

// Settings
export async function getSettings() {
  return request<Settings>('/api/settings');
}

export async function updateSchoolName(school_name: string) {
  return request<{ school_name: string }>('/api/settings/school-name', {
    method: 'PUT', body: JSON.stringify({ school_name }),
  });
}
