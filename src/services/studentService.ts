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
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Student, StudentFormData } from '../types';

const COLLECTION_NAME = 'students';

/**
 * Get all students for a school
 */
export const getStudents = async (schoolId: string): Promise<Student[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('schoolId', '==', schoolId),
      orderBy('createdAt', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      dateOfBirth: doc.data().dateOfBirth?.toDate(),
    })) as Student[];
  } catch (error) {
    console.error('Error fetching students:', error);
    throw new Error('Failed to fetch students');
  }
};

/**
 * Get students by class
 */
export const getStudentsByClass = async (
  schoolId: string,
  classId: string
): Promise<Student[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('schoolId', '==', schoolId),
      where('classId', '==', classId),
      where('status', '==', 'active'),
      orderBy('lastName', 'asc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      dateOfBirth: doc.data().dateOfBirth?.toDate(),
    })) as Student[];
  } catch (error) {
    console.error('Error fetching students by class:', error);
    throw new Error('Failed to fetch students');
  }
};

/**
 * Get a single student
 */
export const getStudent = async (studentId: string): Promise<Student | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, studentId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return null;
    }
    
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate(),
      dateOfBirth: docSnap.data().dateOfBirth?.toDate(),
    } as Student;
  } catch (error) {
    console.error('Error fetching student:', error);
    throw new Error('Failed to fetch student');
  }
};

/**
 * Create a new student
 */
export const createStudent = async (
  schoolId: string,
  data: StudentFormData
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      schoolId,
      ...data,
      dateOfBirth: data.dateOfBirth ? Timestamp.fromDate(new Date(data.dateOfBirth)) : null,
      status: 'active',
      createdAt: serverTimestamp(),
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating student:', error);
    throw new Error('Failed to create student');
  }
};

/**
 * Update a student
 */
export const updateStudent = async (
  studentId: string,
  data: Partial<StudentFormData>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, studentId);
    const updateData: any = { ...data };
    
    if (data.dateOfBirth) {
      updateData.dateOfBirth = Timestamp.fromDate(new Date(data.dateOfBirth));
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating student:', error);
    throw new Error('Failed to update student');
  }
};

/**
 * Delete a student (soft delete by setting status to inactive)
 */
export const deleteStudent = async (studentId: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, studentId);
    await updateDoc(docRef, { status: 'inactive' });
  } catch (error) {
    console.error('Error deleting student:', error);
    throw new Error('Failed to delete student');
  }
};
