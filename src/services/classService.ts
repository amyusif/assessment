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
import { Class, ClassFormData } from '../types';

const COLLECTION_NAME = 'classes';

/**
 * Get all classes for a school
 */
export const getClasses = async (schoolId: string): Promise<Class[]> => {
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
    })) as Class[];
  } catch (error) {
    console.error('Error fetching classes:', error);
    throw new Error('Failed to fetch classes');
  }
};

/**
 * Get classes assigned to a tutor
 */
export const getClassesByTutor = async (
  schoolId: string,
  tutorId: string
): Promise<Class[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('schoolId', '==', schoolId),
      where('tutorId', '==', tutorId),
      orderBy('name', 'asc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    })) as Class[];
  } catch (error) {
    console.error('Error fetching classes by tutor:', error);
    throw new Error('Failed to fetch classes');
  }
};

/**
 * Get a single class
 */
export const getClass = async (classId: string): Promise<Class | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, classId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate(),
    } as Class;
  } catch (error) {
    console.error('Error fetching class:', error);
    throw new Error('Failed to fetch class');
  }
};

/**
 * Create a new class
 */
export const createClass = async (
  schoolId: string,
  data: ClassFormData
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      schoolId,
      ...data,
      createdAt: serverTimestamp(),
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating class:', error);
    throw new Error('Failed to create class');
  }
};

/**
 * Update a class
 */
export const updateClass = async (
  classId: string,
  data: Partial<ClassFormData>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, classId);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error('Error updating class:', error);
    throw new Error('Failed to update class');
  }
};

/**
 * Delete a class
 */
export const deleteClass = async (classId: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, classId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting class:', error);
    throw new Error('Failed to delete class');
  }
};
