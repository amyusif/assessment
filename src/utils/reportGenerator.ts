import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Result, Student, Class, Analytics } from '../types';
import { format } from 'date-fns';

/**
 * Generate student report card PDF
 */
export const generateStudentReportPDF = (
  student: Student,
  classInfo: Class,
  result: Result
): void => {
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(20);
  doc.text('Student Report Card', 105, 20, { align: 'center' });
  
  // Student Information
  doc.setFontSize(12);
  doc.text(`Student: ${student.firstName} ${student.lastName}`, 20, 40);
  doc.text(`Admission No: ${student.admissionNo}`, 20, 48);
  doc.text(`Class: ${classInfo.name}`, 20, 56);
  doc.text(`Semester: ${result.semester === 'first' ? 'First' : 'Second'}`, 20, 64);
  doc.text(`Academic Year: ${classInfo.academicYear}`, 20, 72);
  
  // Subject Results Table
  const tableData = result.subjectResults.map((subject) => [
    subject.subjectName,
    subject.weightedScore.toFixed(2),
    subject.grade,
  ]);
  
  autoTable(doc, {
    startY: 85,
    head: [['Subject', 'Score (%)', 'Grade']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
  });
  
  // Summary
  const finalY = (doc as any).lastAutoTable.finalY || 85;
  doc.setFontSize(14);
  doc.text(`Semester Average: ${result.semesterAverage.toFixed(2)}%`, 20, finalY + 15);
  
  if (result.yearlyAverage) {
    doc.text(`Yearly Average: ${result.yearlyAverage.toFixed(2)}%`, 20, finalY + 25);
  }
  
  // Footer
  doc.setFontSize(10);
  doc.text(
    `Generated on: ${format(new Date(), 'PPP')}`,
    20,
    doc.internal.pageSize.height - 20
  );
  
  // Save
  doc.save(`${student.firstName}_${student.lastName}_Report_${result.semester}.pdf`);
};

/**
 * Generate class analytics report PDF
 */
export const generateClassAnalyticsPDF = (
  classInfo: Class,
  analytics: Analytics
): void => {
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(20);
  doc.text('Class Analytics Report', 105, 20, { align: 'center' });
  
  // Class Information
  doc.setFontSize(12);
  doc.text(`Class: ${classInfo.name}`, 20, 40);
  doc.text(`Academic Year: ${classInfo.academicYear}`, 20, 48);
  doc.text(`Semester: ${analytics.semester === 'first' ? 'First' : 'Second'}`, 20, 56);
  doc.text(`Class Average: ${analytics.classAverage.toFixed(2)}%`, 20, 64);
  
  // Grade Distribution
  doc.setFontSize(14);
  doc.text('Grade Distribution', 20, 80);
  
  const gradeData = analytics.gradeDistribution.map((grade) => [
    grade.grade,
    grade.count.toString(),
    `${grade.percentage.toFixed(1)}%`,
  ]);
  
  autoTable(doc, {
    startY: 85,
    head: [['Grade', 'Count', 'Percentage']],
    body: gradeData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
  });
  
  // Top Performers
  let finalY = (doc as any).lastAutoTable.finalY || 85;
  doc.setFontSize(14);
  doc.text('Top Performers', 20, finalY + 15);
  
  const topPerformersData = analytics.topPerformers.map((student) => [
    student.studentName,
    student.average.toFixed(2),
  ]);
  
  autoTable(doc, {
    startY: finalY + 20,
    head: [['Student', 'Average (%)']],
    body: topPerformersData,
    theme: 'grid',
    headStyles: { fillColor: [34, 197, 94] },
  });
  
  // Bottom Performers
  finalY = (doc as any).lastAutoTable.finalY || finalY + 20;
  doc.setFontSize(14);
  doc.text('Students Needing Support', 20, finalY + 15);
  
  const bottomPerformersData = analytics.bottomPerformers.map((student) => [
    student.studentName,
    student.average.toFixed(2),
  ]);
  
  autoTable(doc, {
    startY: finalY + 20,
    head: [['Student', 'Average (%)']],
    body: bottomPerformersData,
    theme: 'grid',
    headStyles: { fillColor: [239, 68, 68] },
  });
  
  // Footer
  finalY = (doc as any).lastAutoTable.finalY || finalY + 20;
  doc.setFontSize(10);
  doc.text(
    `Generated on: ${format(new Date(), 'PPP')}`,
    20,
    doc.internal.pageSize.height - 20
  );
  
  // Save
  doc.save(`${classInfo.name}_Analytics_${analytics.semester}.pdf`);
};

/**
 * Export data to CSV
 */
export const exportToCSV = (data: any[], filename: string): void => {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers.map((header) => {
        const value = row[header];
        return typeof value === 'string' && value.includes(',')
          ? `"${value}"`
          : value;
      }).join(',')
    ),
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
