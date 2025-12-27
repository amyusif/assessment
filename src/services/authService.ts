import { collection, query, where, getDocs, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { User, UserRole } from '../types';

// Simple in-memory session storage
let currentSession: { user: User } | null = null;

/**
 * Sign in with username and password
 */
export const signIn = async (username: string, password: string): Promise<User> => {
  try {
    // Query users collection for matching username
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      throw new Error('Invalid username or password');
    }
    
    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();
    
    // Simple password check (in production, use proper hashing)
    if (userData.password !== password) {
      throw new Error('Invalid username or password');
    }
    
    if (!userData.isActive) {
      throw new Error('Account is inactive');
    }
    
    const user = {
      uid: userDoc.id,
      ...userData,
      createdAt: userData.createdAt?.toDate(),
    } as User;
    
    // Store in session
    currentSession = { user };
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    return user;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign in');
  }
};

/**
 * Sign out current user
 */
export const signOut = async (): Promise<void> => {
  try {
    currentSession = null;
    localStorage.removeItem('currentUser');
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign out');
  }
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    // Check session first
    if (currentSession) {
      return currentSession.user;
    }
    
    // Check localStorage
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      user.createdAt = new Date(user.createdAt);
      currentSession = { user };
      return user;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
};

/**
 * Create a new user (Admin only)
 */
export const createUser = async (
  username: string,
  password: string,
  userData: Omit<User, 'uid' | 'createdAt' | 'username' | 'password'>
): Promise<string> => {
  try {
    // Check if username already exists
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      throw new Error('Username already exists');
    }
    
    // Generate a unique ID
    const newUserRef = doc(collection(db, 'users'));
    
    await setDoc(newUserRef, {
      username,
      password, // In production, hash this!
      ...userData,
      createdAt: serverTimestamp(),
    });
    
    return newUserRef.id;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to create user');
  }
};

/**
 * Subscribe to auth state changes
 */
export const onAuthChange = (callback: (user: User | null) => void) => {
  // Check for stored user on mount
  getCurrentUser().then(callback);
  
  // Return cleanup function
  return () => {};
};
