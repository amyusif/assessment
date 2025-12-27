import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Result, Analytics, Semester, GradeScale } from '../types';
import { getStudentsByClass } from './studentService';
import { getMarksByStudent } from './markService';
import { getAssessments } from './assessmentService';
import { getSubject } from './subjectService';
import {
  calculateWeightedSubjectScore,
  calculateSemesterAverage,
  calculateYearlyAverage,
  getGrade,
  calculateGradeDistribution,
  roundToDecimal,
} from '../utils/calculations';

/**
 * Generate results for a student for a specific semester
 */
export const generateStudentResult = async (
  schoolId: string,
  studentId: string,
  classId: string,
  semester: Semester,
  gradingScale: GradeScale[]
): Promise<Result | null> => {
  try {
    // Get all marks for the student
    const marks = await getMarksByStudent(schoolId, studentId);
    
    // Get all assessments for the class
    const assessments = await getAssessments(schoolId, classId);
    
    // Filter assessments by semester
    const semesterAssessments = assessments.filter((a) => a.semester === semester);
    
    // Group assessments by subject
    const subjectAssessmentMap = new Map<string, typeof semesterAssessments>();
    semesterAssessments.forEach((assessment) => {
      if (!subjectAssessmentMap.has(assessment.subjectId)) {
        subjectAssessmentMap.set(assessment.subjectId, []);
      }
      subjectAssessmentMap.get(assessment.subjectId)!.push(assessment);
    });
    
    // Calculate subject results
    const subjectResults = await Promise.all(
      Array.from(subjectAssessmentMap.entries()).map(async ([subjectId, subjectAssessments]) => {
        const subject = await getSubject(subjectId);
        if (!subject) return null;
        
        const assessmentResults = subjectAssessments.map((assessment) => {
          const mark = marks.find((m) => m.assessmentId === assessment.id);
          const score = mark?.score || 0;
          const percentage = (score / assessment.maxScore) * 100;
          
          return {
            assessmentId: assessment.id,
            assessmentTitle: assessment.title,
            score,
            maxScore: assessment.maxScore,
            percentage: roundToDecimal(percentage),
            weight: assessment.weight,
          };
        });
        
        const weightedScore = calculateWeightedSubjectScore(
          assessmentResults.map((a) => ({
            score: a.score,
            maxScore: a.maxScore,
            weight: a.weight,
          }))
        );
        
        const grade = getGrade(weightedScore, gradingScale);
        
        return {
          subjectId,
          subjectName: subject.name,
          assessments: assessmentResults,
          weightedScore: roundToDecimal(weightedScore),
          grade,
        };
      })
    );
    
    const validSubjectResults = subjectResults.filter((r) => r !== null) as any[];
    
    if (validSubjectResults.length === 0) {
      return null;
    }
    
    const semesterAverage = calculateSemesterAverage(
      validSubjectResults.map((r) => r.weightedScore)
    );
    
    return {
      id: `${studentId}_${semester}`,
      schoolId,
      studentId,
      semester,
      subjectResults: validSubjectResults,
      semesterAverage: roundToDecimal(semesterAverage),
      generatedAt: new Date(),
    };
  } catch (error) {
    console.error('Error generating student result:', error);
    return null;
  }
};

/**
 * Generate analytics for a class
 */
export const generateClassAnalytics = async (
  schoolId: string,
  classId: string,
  semester: Semester,
  gradingScale: GradeScale[]
): Promise<Analytics | null> => {
  try {
    const students = await getStudentsByClass(schoolId, classId);
    
    if (students.length === 0) {
      return null;
    }
    
    const studentResults = await Promise.all(
      students.map((student) =>
        generateStudentResult(schoolId, student.id, classId, semester, gradingScale)
      )
    );
    
    const validResults = studentResults.filter((r) => r !== null) as Result[];
    
    if (validResults.length === 0) {
      return null;
    }
    
    const averages = validResults.map((r) => r.semesterAverage);
    const classAverage = calculateSemesterAverage(averages);
    
    const gradeDistribution = calculateGradeDistribution(averages, gradingScale);
    
    const studentsWithNames = await Promise.all(
      validResults.map(async (result) => {
        const student = students.find((s) => s.id === result.studentId);
        return {
          studentId: result.studentId,
          studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown',
          average: result.semesterAverage,
        };
      })
    );
    
    studentsWithNames.sort((a, b) => b.average - a.average);
    
    const topPerformers = studentsWithNames.slice(0, 5);
    const bottomPerformers = studentsWithNames.slice(-5).reverse();
    
    return {
      id: `${classId}_${semester}`,
      schoolId,
      classId,
      semester,
      classAverage: roundToDecimal(classAverage),
      gradeDistribution,
      topPerformers,
      bottomPerformers,
      generatedAt: new Date(),
    };
  } catch (error) {
    console.error('Error generating class analytics:', error);
    return null;
  }
};
