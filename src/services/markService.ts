import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Mark } from '../types';

const COLLECTION_NAME = 'marks';

/**
 * Get marks for an assessment
 */
export const getMarksByAssessment = async (
  schoolId: string,
  assessmentId: string
): Promise<Mark[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('schoolId', '==', schoolId),
      where('assessmentId', '==', assessmentId)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      enteredAt: doc.data().enteredAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as Mark[];
  } catch (error) {
    console.error('Error fetching marks:', error);
    throw new Error('Failed to fetch marks');
  }
};

/**
 * Get marks for a student
 */
export const getMarksByStudent = async (
  schoolId: string,
  studentId: string
): Promise<Mark[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('schoolId', '==', schoolId),
      where('studentId', '==', studentId)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      enteredAt: doc.data().enteredAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as Mark[];
  } catch (error) {
    console.error('Error fetching marks:', error);
    throw new Error('Failed to fetch marks');
  }
};

/**
 * Get a specific mark
 */
export const getMark = async (
  assessmentId: string,
  studentId: string
): Promise<Mark | null> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('assessmentId', '==', assessmentId),
      where('studentId', '==', studentId)
    );
    
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return null;
    }
    
    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
      enteredAt: doc.data().enteredAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    } as Mark;
  } catch (error) {
    console.error('Error fetching mark:', error);
    throw new Error('Failed to fetch mark');
  }
};

/**
 * Save or update a mark
 */
export const saveMark = async (
  schoolId: string,
  assessmentId: string,
  studentId: string,
  score: number,
  enteredBy: string
): Promise<string> => {
  try {
    // Check if mark already exists
    const existingMark = await getMark(assessmentId, studentId);
    
    if (existingMark) {
      // Update existing mark
      const docRef = doc(db, COLLECTION_NAME, existingMark.id);
      await updateDoc(docRef, {
        score,
        updatedAt: serverTimestamp(),
      });
      return existingMark.id;
    } else {
      // Create new mark
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        schoolId,
        assessmentId,
        studentId,
        score,
        enteredBy,
        enteredAt: serverTimestamp(),
      });
      return docRef.id;
    }
  } catch (error) {
    console.error('Error saving mark:', error);
    throw new Error('Failed to save mark');
  }
};

/**
 * Save multiple marks in a batch
 */
export const saveMarks = async (
  schoolId: string,
  assessmentId: string,
  marks: Array<{ studentId: string; score: number }>,
  enteredBy: string
): Promise<void> => {
  try {
    const batch = writeBatch(db);
    
    for (const mark of marks) {
      const existingMark = await getMark(assessmentId, mark.studentId);
      
      if (existingMark) {
        const docRef = doc(db, COLLECTION_NAME, existingMark.id);
        batch.update(docRef, {
          score: mark.score,
          updatedAt: serverTimestamp(),
        });
      } else {
        const docRef = doc(collection(db, COLLECTION_NAME));
        batch.set(docRef, {
          schoolId,
          assessmentId,
          studentId: mark.studentId,
          score: mark.score,
          enteredBy,
          enteredAt: serverTimestamp(),
        });
      }
    }
    
    await batch.commit();
  } catch (error) {
    console.error('Error saving marks:', error);
    throw new Error('Failed to save marks');
  }
};

/**
 * Delete a mark
 */
export const deleteMark = async (markId: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, markId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting mark:', error);
    throw new Error('Failed to delete mark');
  }
};
