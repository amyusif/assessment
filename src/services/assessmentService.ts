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
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Assessment, AssessmentFormData } from '../types';

const COLLECTION_NAME = 'assessments';

/**
 * Get all assessments for a class and subject
 */
export const getAssessments = async (
  schoolId: string,
  classId: string,
  subjectId?: string
): Promise<Assessment[]> => {
  try {
    let q;
    if (subjectId) {
      q = query(
        collection(db, COLLECTION_NAME),
        where('schoolId', '==', schoolId),
        where('classId', '==', classId),
        where('subjectId', '==', subjectId),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(
        collection(db, COLLECTION_NAME),
        where('schoolId', '==', schoolId),
        where('classId', '==', classId),
        orderBy('createdAt', 'desc')
      );
    }
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    })) as Assessment[];
  } catch (error) {
    console.error('Error fetching assessments:', error);
    throw new Error('Failed to fetch assessments');
  }
};

/**
 * Get a single assessment
 */
export const getAssessment = async (assessmentId: string): Promise<Assessment | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, assessmentId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate(),
    } as Assessment;
  } catch (error) {
    console.error('Error fetching assessment:', error);
    throw new Error('Failed to fetch assessment');
  }
};

/**
 * Create a new assessment
 */
export const createAssessment = async (
  schoolId: string,
  classId: string,
  data: AssessmentFormData
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      schoolId,
      classId,
      ...data,
      createdAt: serverTimestamp(),
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating assessment:', error);
    throw new Error('Failed to create assessment');
  }
};

/**
 * Update an assessment
 */
export const updateAssessment = async (
  assessmentId: string,
  data: Partial<AssessmentFormData>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, assessmentId);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error('Error updating assessment:', error);
    throw new Error('Failed to update assessment');
  }
};

/**
 * Delete an assessment
 */
export const deleteAssessment = async (assessmentId: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, assessmentId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting assessment:', error);
    throw new Error('Failed to delete assessment');
  }
};
