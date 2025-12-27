import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Message, Guardian } from '../types';

const COLLECTION_NAME = 'messages';
const GUARDIANS_COLLECTION = 'guardians';

/**
 * Get guardians for students in a class
 */
export const getGuardiansByClass = async (
  schoolId: string,
  studentIds: string[]
): Promise<Guardian[]> => {
  try {
    if (studentIds.length === 0) return [];
    
    const q = query(
      collection(db, GUARDIANS_COLLECTION),
      where('schoolId', '==', schoolId),
      where('studentId', 'in', studentIds)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    })) as Guardian[];
  } catch (error) {
    console.error('Error fetching guardians:', error);
    throw new Error('Failed to fetch guardians');
  }
};

/**
 * Send message to guardians
 */
export const sendMessage = async (
  schoolId: string,
  classId: string,
  message: string,
  sentBy: string,
  recipientIds: string[]
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      schoolId,
      classId,
      message,
      sentBy,
      sentTo: recipientIds,
      sentAt: serverTimestamp(),
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error sending message:', error);
    throw new Error('Failed to send message');
  }
};

/**
 * Get message history for a class
 */
export const getMessageHistory = async (
  schoolId: string,
  classId: string
): Promise<Message[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('schoolId', '==', schoolId),
      where('classId', '==', classId),
      orderBy('sentAt', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      sentAt: doc.data().sentAt?.toDate(),
    })) as Message[];
  } catch (error) {
    console.error('Error fetching message history:', error);
    throw new Error('Failed to fetch message history');
  }
};

/**
 * Create or update guardian
 */
export const saveGuardian = async (
  schoolId: string,
  studentId: string,
  guardianData: Omit<Guardian, 'id' | 'schoolId' | 'studentId' | 'createdAt'>
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, GUARDIANS_COLLECTION), {
      schoolId,
      studentId,
      ...guardianData,
      createdAt: serverTimestamp(),
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error saving guardian:', error);
    throw new Error('Failed to save guardian');
  }
};
