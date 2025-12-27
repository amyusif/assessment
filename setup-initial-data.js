/**
 * Initial Data Setup Script
 * Run this script to create initial data in Firestore
 * 
 * Usage: node setup-initial-data.js
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize Firebase
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function setupInitialData() {
  try {
    console.log('Starting initial data setup...\n');

    // 1. Create School
    const schoolId = 'school_demo';
    console.log('Creating school...');
    await setDoc(doc(db, 'schools', schoolId), {
      name: 'Demo School',
      address: '123 Education Street',
      phone: '+1234567890',
      email: 'demo@school.com',
      createdAt: serverTimestamp(),
    });
    console.log('✓ School created\n');

    // 2. Create Settings
    console.log('Creating system settings...');
    await setDoc(doc(db, 'settings', schoolId), {
      schoolId: schoolId,
      academicYear: '2024-2025',
      currentSemester: 1,
      gradingScale: [
        { grade: 'A', minPercentage: 90, maxPercentage: 100, description: 'Excellent' },
        { grade: 'B', minPercentage: 80, maxPercentage: 89, description: 'Very Good' },
        { grade: 'C', minPercentage: 70, maxPercentage: 79, description: 'Good' },
        { grade: 'D', minPercentage: 60, maxPercentage: 69, description: 'Satisfactory' },
        { grade: 'E', minPercentage: 50, maxPercentage: 59, description: 'Pass' },
        { grade: 'F', minPercentage: 0, maxPercentage: 49, description: 'Fail' },
      ],
      updatedAt: serverTimestamp(),
    });
    console.log('✓ Settings created\n');

    // 3. Create Admin User
    console.log('Creating admin user...');
    const adminEmail = 'admin@school.com';
    const adminPassword = 'admin123456';
    
    let adminUid;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
      adminUid = userCredential.user.uid;
      console.log(`✓ Admin auth account created (UID: ${adminUid})`);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        console.log('! Admin email already exists, using existing account');
        // For existing users, you'll need to manually get the UID from Firebase Console
        // or sign in to get it
        const { signInWithEmailAndPassword } = await import('firebase/auth');
        const userCredential = await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
        adminUid = userCredential.user.uid;
        console.log(`✓ Using existing admin UID: ${adminUid}`);
      } else {
        throw error;
      }
    }

    // Create admin user document in Firestore
    await setDoc(doc(db, 'users', adminUid), {
      email: adminEmail,
      fullName: 'Admin User',
      role: 'admin',
      schoolId: schoolId,
      assignedClassIds: [],
      isActive: true,
      createdAt: serverTimestamp(),
    });
    console.log('✓ Admin user profile created\n');

    // 4. Create Sample Tutor User
    console.log('Creating sample tutor user...');
    const tutorEmail = 'tutor@school.com';
    const tutorPassword = 'tutor123456';
    
    let tutorUid;
    try {
      const tutorCredential = await createUserWithEmailAndPassword(auth, tutorEmail, tutorPassword);
      tutorUid = tutorCredential.user.uid;
      console.log(`✓ Tutor auth account created (UID: ${tutorUid})`);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        console.log('! Tutor email already exists, using existing account');
        const { signInWithEmailAndPassword } = await import('firebase/auth');
        const tutorCredential = await signInWithEmailAndPassword(auth, tutorEmail, tutorPassword);
        tutorUid = tutorCredential.user.uid;
        console.log(`✓ Using existing tutor UID: ${tutorUid}`);
      } else {
        throw error;
      }
    }

    await setDoc(doc(db, 'users', tutorUid), {
      email: tutorEmail,
      fullName: 'John Tutor',
      role: 'tutor',
      schoolId: schoolId,
      assignedClassIds: [],
      isActive: true,
      createdAt: serverTimestamp(),
    });
    console.log('✓ Tutor user profile created\n');

    // Success message
    console.log('\n========================================');
    console.log('Initial data setup completed successfully!');
    console.log('========================================\n');
    console.log('You can now login with:');
    console.log('\nAdmin Account:');
    console.log(`  Email: ${adminEmail}`);
    console.log(`  Password: ${adminPassword}`);
    console.log('\nTutor Account:');
    console.log(`  Email: ${tutorEmail}`);
    console.log(`  Password: ${tutorPassword}`);
    console.log('\n========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error during setup:', error);
    process.exit(1);
  }
}

// Run the setup
setupInitialData();
