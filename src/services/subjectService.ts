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
import { Subject, SubjectFormData } from '../types';

const COLLECTION_NAME = 'subjects';

/**
 * Get all subjects for a school
 */
export const getSubjects = async (schoolId: string): Promise<Subject[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('schoolId', '==', schoolId),
      orderBy('name', 'asc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    })) as Subject[];
  } catch (error) {
    console.error('Error fetching subjects:', error);
    throw new Error('Failed to fetch subjects');
  }
};

/**
 * Get a single subject
 */
export const getSubject = async (subjectId: string): Promise<Subject | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, subjectId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate(),
    } as Subject;
  } catch (error) {
    console.error('Error fetching subject:', error);
    throw new Error('Failed to fetch subject');
  }
};

/**
 * Create a new subject
 */
export const createSubject = async (
  schoolId: string,
  data: SubjectFormData
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      schoolId,
      ...data,
      createdAt: serverTimestamp(),
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating subject:', error);
    throw new Error('Failed to create subject');
  }
};

/**
 * Update a subject
 */
export const updateSubject = async (
  subjectId: string,
  data: Partial<SubjectFormData>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, subjectId);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error('Error updating subject:', error);
    throw new Error('Failed to update subject');
  }
};

/**
 * Delete a subject
 */
export const deleteSubject = async (subjectId: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, subjectId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting subject:', error);
    throw new Error('Failed to delete subject');
  }
};
