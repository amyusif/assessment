// User & Authentication Types
export type UserRole = 'admin' | 'tutor' | 'viewer';

export interface User {
  uid: string;
  schoolId: string;
  role: UserRole;
  username: string;
  password: string;
  fullName: string;
  assignedClassIds: string[];
  isActive: boolean;
  createdAt: Date;
}

// School Types
export interface School {
  id: string;
  name: string;
  code: string;
  address: string;
  plan: 'free' | 'basic' | 'premium';
  isActive: boolean;
  createdAt: Date;
}

// Class Types
export interface Class {
  id: string;
  schoolId: string;
  name: string;
  level: string;
  tutorId: string;
  academicYear: string;
  createdAt: Date;
}

// Subject Types
export interface Subject {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  createdAt: Date;
}

// Student Types
export type StudentGender = 'male' | 'female' | 'other';
export type StudentStatus = 'active' | 'inactive' | 'graduated' | 'transferred';

export interface Student {
  id: string;
  schoolId: string;
  classId: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  gender: StudentGender;
  dateOfBirth?: Date;
  status: StudentStatus;
  createdAt: Date;
}

// Guardian Types
export interface Guardian {
  id: string;
  schoolId: string;
  studentId: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  createdAt: Date;
}

// Assessment Types
export type Semester = 'first' | 'second';

export interface Assessment {
  id: string;
  schoolId: string;
  classId: string;
  subjectId: string;
  title: string;
  semester: Semester;
  maxScore: number;
  weight: number;
  createdAt: Date;
}

// Mark Types
export interface Mark {
  id: string;
  schoolId: string;
  assessmentId: string;
  studentId: string;
  score: number;
  enteredBy: string;
  enteredAt: Date;
  updatedAt?: Date;
}

// Result Types
export interface SubjectResult {
  subjectId: string;
  subjectName: string;
  assessments: {
    assessmentId: string;
    assessmentTitle: string;
    score: number;
    maxScore: number;
    percentage: number;
    weight: number;
  }[];
  weightedScore: number;
  grade: string;
}

export interface Result {
  id: string;
  schoolId: string;
  studentId: string;
  semester: Semester;
  subjectResults: SubjectResult[];
  semesterAverage: number;
  yearlyAverage?: number;
  generatedAt: Date;
}

// Analytics Types
export interface GradeDistribution {
  grade: string;
  count: number;
  percentage: number;
}

export interface Analytics {
  id: string;
  schoolId: string;
  classId: string;
  semester: Semester;
  classAverage: number;
  gradeDistribution: GradeDistribution[];
  topPerformers: {
    studentId: string;
    studentName: string;
    average: number;
  }[];
  bottomPerformers: {
    studentId: string;
    studentName: string;
    average: number;
  }[];
  generatedAt: Date;
}

// Message Types
export interface Message {
  id: string;
  schoolId: string;
  classId: string;
  message: string;
  sentBy: string;
  sentTo: string[];
  sentAt: Date;
}

// Settings Types
export interface GradeScale {
  grade: string;
  minPercentage: number;
  maxPercentage: number;
  description: string;
}

export interface Settings {
  id: string;
  schoolId: string;
  gradingScale: GradeScale[];
  academicYear: string;
  updatedAt: Date;
}

// Audit Log Types
export type AuditAction =
  | 'create_student'
  | 'update_student'
  | 'delete_student'
  | 'create_class'
  | 'update_class'
  | 'delete_class'
  | 'create_assessment'
  | 'update_assessment'
  | 'delete_assessment'
  | 'enter_mark'
  | 'update_mark'
  | 'delete_mark'
  | 'create_user'
  | 'update_user'
  | 'delete_user'
  | 'send_message';

export interface AuditLog {
  id: string;
  schoolId: string;
  action: AuditAction;
  performedBy: string;
  targetId: string;
  details?: any;
  timestamp: Date;
}

// Form Types (for UI)
export interface LoginFormData {
  email: string;
  password: string;
}

export interface StudentFormData {
  admissionNo: string;
  firstName: string;
  lastName: string;
  gender: StudentGender;
  dateOfBirth?: string;
  classId: string;
}

export interface ClassFormData {
  name: string;
  level: string;
  tutorId: string;
  academicYear: string;
}

export interface SubjectFormData {
  name: string;
  code: string;
}

export interface AssessmentFormData {
  title: string;
  subjectId: string;
  semester: Semester;
  maxScore: number;
  weight: number;
}

export interface UserFormData {
  email: string;
  fullName: string;
  role: UserRole;
  password: string;
  assignedClassIds?: string[];
}

export interface MessageFormData {
  classId: string;
  message: string;
}

// Dashboard Types
export interface DashboardStats {
  totalStudents: number;
  totalClasses: number;
  totalAssessments: number;
  averagePerformance: number;
}
