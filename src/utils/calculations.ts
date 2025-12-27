import { GradeScale } from '../types';

/**
 * Calculate assessment percentage
 * Formula: (score / maxScore) × 100
 */
export const calculateAssessmentPercentage = (
  score: number,
  maxScore: number
): number => {
  if (maxScore === 0) return 0;
  return (score / maxScore) * 100;
};

/**
 * Calculate weighted subject score
 * Formula: Σ((score / maxScore) × weight) / Σ(weight) × 100
 */
export const calculateWeightedSubjectScore = (
  assessments: Array<{ score: number; maxScore: number; weight: number }>
): number => {
  if (assessments.length === 0) return 0;
  
  const totalWeight = assessments.reduce((sum, a) => sum + a.weight, 0);
  if (totalWeight === 0) return 0;
  
  const weightedSum = assessments.reduce((sum, a) => {
    const percentage = calculateAssessmentPercentage(a.score, a.maxScore);
    return sum + (percentage * a.weight);
  }, 0);
  
  return weightedSum / totalWeight;
};

/**
 * Calculate semester average
 * Formula: Average of all subject percentages
 */
export const calculateSemesterAverage = (subjectScores: number[]): number => {
  if (subjectScores.length === 0) return 0;
  const sum = subjectScores.reduce((acc, score) => acc + score, 0);
  return sum / subjectScores.length;
};

/**
 * Calculate yearly average
 * Formula: Average of semester averages
 */
export const calculateYearlyAverage = (
  firstSemesterAverage: number,
  secondSemesterAverage: number
): number => {
  return (firstSemesterAverage + secondSemesterAverage) / 2;
};

/**
 * Get grade from percentage based on grading scale
 */
export const getGrade = (percentage: number, gradingScale: GradeScale[]): string => {
  const sortedScale = [...gradingScale].sort((a, b) => b.minPercentage - a.minPercentage);
  
  for (const scale of sortedScale) {
    if (percentage >= scale.minPercentage && percentage <= scale.maxPercentage) {
      return scale.grade;
    }
  }
  
  return 'F'; // Default grade if no match
};

/**
 * Default grading scale
 */
export const defaultGradingScale: GradeScale[] = [
  { grade: 'A', minPercentage: 90, maxPercentage: 100, description: 'Excellent' },
  { grade: 'B', minPercentage: 80, maxPercentage: 89, description: 'Very Good' },
  { grade: 'C', minPercentage: 70, maxPercentage: 79, description: 'Good' },
  { grade: 'D', minPercentage: 60, maxPercentage: 69, description: 'Satisfactory' },
  { grade: 'E', minPercentage: 50, maxPercentage: 59, description: 'Pass' },
  { grade: 'F', minPercentage: 0, maxPercentage: 49, description: 'Fail' },
];

/**
 * Calculate grade distribution
 */
export const calculateGradeDistribution = (
  percentages: number[],
  gradingScale: GradeScale[]
): { grade: string; count: number; percentage: number }[] => {
  if (percentages.length === 0) return [];
  
  const distribution = gradingScale.map((scale) => ({
    grade: scale.grade,
    count: 0,
    percentage: 0,
  }));
  
  percentages.forEach((percentage) => {
    const grade = getGrade(percentage, gradingScale);
    const gradeObj = distribution.find((d) => d.grade === grade);
    if (gradeObj) {
      gradeObj.count++;
    }
  });
  
  distribution.forEach((d) => {
    d.percentage = (d.count / percentages.length) * 100;
  });
  
  return distribution;
};

/**
 * Round to specified decimal places
 */
export const roundToDecimal = (value: number, decimals: number = 2): number => {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
};
