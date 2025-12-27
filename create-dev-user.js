/**
 * Create Dev User Script
 * Creates initial dev user in Firestore
 */

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc, serverTimestamp } = require('firebase/firestore');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB_qmYVcMvIuF8ZwWhPofgye1RJT1k_0FA",
  authDomain: "fyprojects-6da35.firebaseapp.com",
  projectId: "fyprojects-6da35",
  storageBucket: "fyprojects-6da35.firebasestorage.app",
  messagingSenderId: "895249449156",
  appId: "1:895249449156:web:4d25ec2f289b4511c2c991",
  measurementId: "G-8XV2E88S9M"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function createDevUser() {
  try {
    console.log('Creating initial data...\n');

    // 1. Create School
    const schoolId = 'school_demo';
    console.log('Creating school...');
    await setDoc(doc(db, 'schools', schoolId), {
      name: 'Demo School',
      code: 'DEMO',
      address: '123 Education Street',
      plan: 'premium',
      isActive: true,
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

    // 3. Create Dev User
    console.log('Creating dev user...');
    const devUserId = 'user_dev';
    await setDoc(doc(db, 'users', devUserId), {
      username: 'dev',
      password: 'pass',
      fullName: 'Developer',
      role: 'admin',
      schoolId: schoolId,
      assignedClassIds: [],
      isActive: true,
      createdAt: serverTimestamp(),
    });
    console.log('✓ Dev user created\n');

    // Success message
    console.log('\n========================================');
    console.log('Setup completed successfully!');
    console.log('========================================\n');
    console.log('Login credentials:');
    console.log('  Username: dev');
    console.log('  Password: pass');
    console.log('\n========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error during setup:', error);
    process.exit(1);
  }
}

// Run the setup
createDevUser();
