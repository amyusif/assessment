import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

/**
 * Cloud Function to recalculate results when marks are created or updated
 * This ensures all calculations are done server-side and are consistent
 */
export const recalculateResults = functions.firestore
  .document('marks/{markId}')
  .onWrite(async (change, context) => {
    try {
      const markData = change.after.exists ? change.after.data() : change.before.data();
      if (!markData) return;

      const { schoolId, studentId, assessmentId } = markData;

      // Get assessment details
      const assessmentDoc = await db.collection('assessments').doc(assessmentId).get();
      if (!assessmentDoc.exists) return;

      const assessment = assessmentDoc.data()!;
      const { classId, subjectId, semester } = assessment;

      // Get all assessments for this class and semester
      const assessmentsSnapshot = await db
        .collection('assessments')
        .where('schoolId', '==', schoolId)
        .where('classId', '==', classId)
        .where('semester', '==', semester)
        .get();

      // Get all marks for this student
      const marksSnapshot = await db
        .collection('marks')
        .where('schoolId', '==', schoolId)
        .where('studentId', '==', studentId)
        .get();

      const marksMap = new Map();
      marksSnapshot.forEach((doc) => {
        const mark = doc.data();
        marksMap.set(mark.assessmentId, mark.score);
      });

      // Group assessments by subject
      const subjectAssessments = new Map();
      assessmentsSnapshot.forEach((doc) => {
        const assess = { id: doc.id, ...doc.data() };
        if (!subjectAssessments.has(assess.subjectId)) {
          subjectAssessments.set(assess.subjectId, []);
        }
        subjectAssessments.get(assess.subjectId).push(assess);
      });

      // Get subjects
      const subjectsSnapshot = await db
        .collection('subjects')
        .where('schoolId', '==', schoolId)
        .get();

      const subjectsMap = new Map();
      subjectsSnapshot.forEach((doc) => {
        subjectsMap.set(doc.id, doc.data());
      });

      // Calculate subject results
      const subjectResults: any[] = [];
      let totalWeightedScore = 0;
      let subjectCount = 0;

      for (const [subId, assessments] of subjectAssessments.entries()) {
        const subject = subjectsMap.get(subId);
        if (!subject) continue;

        const assessmentResults: any[] = [];
        let totalWeight = 0;
        let weightedSum = 0;

        for (const assess of assessments) {
          const score = marksMap.get(assess.id) || 0;
          const percentage = (score / assess.maxScore) * 100;
          
          assessmentResults.push({
            assessmentId: assess.id,
            assessmentTitle: assess.title,
            score,
            maxScore: assess.maxScore,
            percentage: Math.round(percentage * 100) / 100,
            weight: assess.weight,
          });

          weightedSum += percentage * assess.weight;
          totalWeight += assess.weight;
        }

        const weightedScore = totalWeight > 0 ? weightedSum / totalWeight : 0;

        // Get grading scale from settings
        const settingsSnapshot = await db
          .collection('settings')
          .where('schoolId', '==', schoolId)
          .limit(1)
          .get();

        let grade = 'F';
        if (!settingsSnapshot.empty) {
          const settings = settingsSnapshot.docs[0].data();
          const gradingScale = settings.gradingScale || [];
          
          for (const scale of gradingScale) {
            if (weightedScore >= scale.minPercentage && weightedScore <= scale.maxPercentage) {
              grade = scale.grade;
              break;
            }
          }
        } else {
          // Default grading
          if (weightedScore >= 90) grade = 'A';
          else if (weightedScore >= 80) grade = 'B';
          else if (weightedScore >= 70) grade = 'C';
          else if (weightedScore >= 60) grade = 'D';
          else if (weightedScore >= 50) grade = 'E';
        }

        subjectResults.push({
          subjectId: subId,
          subjectName: subject.name,
          assessments: assessmentResults,
          weightedScore: Math.round(weightedScore * 100) / 100,
          grade,
        });

        totalWeightedScore += weightedScore;
        subjectCount++;
      }

      const semesterAverage = subjectCount > 0 ? totalWeightedScore / subjectCount : 0;

      // Check if there's a result for the other semester to calculate yearly average
      let yearlyAverage: number | undefined;
      const otherSemester = semester === 'first' ? 'second' : 'first';
      const otherSemesterResult = await db
        .collection('results')
        .where('schoolId', '==', schoolId)
        .where('studentId', '==', studentId)
        .where('semester', '==', otherSemester)
        .limit(1)
        .get();

      if (!otherSemesterResult.empty) {
        const otherResult = otherSemesterResult.docs[0].data();
        yearlyAverage = (semesterAverage + otherResult.semesterAverage) / 2;
      }

      // Save or update result
      const resultId = `${studentId}_${semester}`;
      const resultData = {
        schoolId,
        studentId,
        semester,
        subjectResults,
        semesterAverage: Math.round(semesterAverage * 100) / 100,
        yearlyAverage: yearlyAverage ? Math.round(yearlyAverage * 100) / 100 : null,
        generatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      await db.collection('results').doc(resultId).set(resultData, { merge: true });

      // If we calculated a yearly average, update the other semester's result too
      if (yearlyAverage) {
        const otherResultId = `${studentId}_${otherSemester}`;
        await db.collection('results').doc(otherResultId).update({
          yearlyAverage: Math.round(yearlyAverage * 100) / 100,
        });
      }

      console.log(`Results recalculated for student ${studentId}, semester ${semester}`);
    } catch (error) {
      console.error('Error recalculating results:', error);
    }
  });

/**
 * Cloud Function to create audit log entries
 */
export const createAuditLog = functions.firestore
  .document('{collection}/{documentId}')
  .onWrite(async (change, context) => {
    const collection = context.params.collection;
    const documentId = context.params.documentId;

    // Only log specific collections
    const loggedCollections = ['students', 'classes', 'assessments', 'marks', 'users'];
    if (!loggedCollections.includes(collection)) return;

    try {
      let action: string;
      if (!change.before.exists) {
        action = `create_${collection.slice(0, -1)}`; // Remove 's' from plural
      } else if (!change.after.exists) {
        action = `delete_${collection.slice(0, -1)}`;
      } else {
        action = `update_${collection.slice(0, -1)}`;
      }

      const data = change.after.exists ? change.after.data() : change.before.data();
      if (!data) return;

      const auditLog = {
        schoolId: data.schoolId || '',
        action,
        performedBy: data.enteredBy || data.updatedBy || 'system',
        targetId: documentId,
        details: {
          before: change.before.exists ? change.before.data() : null,
          after: change.after.exists ? change.after.data() : null,
        },
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      };

      await db.collection('audit_logs').add(auditLog);
      console.log(`Audit log created for ${action} on ${collection}/${documentId}`);
    } catch (error) {
      console.error('Error creating audit log:', error);
    }
  });
