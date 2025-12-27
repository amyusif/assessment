# ASAS - Automated School Assessment System

## 📚 Project Overview

ASAS (Automated School Assessment System) is a comprehensive desktop application built with Electron and Firebase that eliminates manual student assessment recording. The system automatically calculates percentages, weighted scores, semester averages, and yearly averages while providing analytics dashboards and guardian communication features.

**Academic Project**: Final Year Computer Science Project
**Technology Stack**: Electron, React, TypeScript, Firebase, Tailwind CSS

## ✨ Features

### Core Functionality
- ✅ **Automated Calculations**: Percentages, weighted scores, semester & yearly averages
- ✅ **Role-Based Access Control**: Admin, Tutor, and Viewer roles
- ✅ **Student Management**: Complete CRUD operations with class assignments
- ✅ **Assessment Management**: Create assessments with custom weights
- ✅ **Mark Entry**: Intuitive inline mark entry with real-time calculations
- ✅ **Analytics Dashboard**: Class averages, grade distributions, top/bottom performers
- ✅ **Guardian Communication**: Broadcast messages to parent/guardians
- ✅ **Report Generation**: PDF and CSV exports
- ✅ **Audit Logging**: Track all critical operations
- ✅ **Secure Authentication**: Firebase Authentication with role management

### User Roles

#### Admin
- Create and manage users (tutors, viewers)
- Create classes and subjects
- Configure grading scales
- View all dashboards and reports
- Full system access

#### Tutor
- Assigned to specific classes
- Input assessment marks
- View dashboards for assigned classes
- Send broadcast messages to guardians

#### Viewer
- Read-only access to reports and dashboards
- View analytics and student performance

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase account
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd reports
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Update with your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

4. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

5. **Initialize Firebase project**
   ```bash
   firebase init
   # Select Firestore, Functions, and Hosting
   ```

6. **Install Cloud Functions dependencies**
   ```bash
   cd functions
   npm install
   cd ..
   ```

### Development

1. **Start the development server**
   ```bash
   npm start
   ```

2. **Deploy Firebase Cloud Functions**
   ```bash
   cd functions
   npm run deploy
   cd ..
   ```

3. **Deploy Firestore rules**
   ```bash
   firebase deploy --only firestore:rules
   ```

### Building for Production

1. **Build the application**
   ```bash
   npm run package
   ```

2. **Create installers**
   ```bash
   npm run make
   ```

The built application will be in the `out` directory.

## 📊 Calculation Rules

### 1. Assessment Percentage
```
Percentage = (score / maxScore) × 100
```

### 2. Weighted Subject Score
```
Weighted Score = Σ((score / maxScore) × weight) / Σ(weight) × 100
```

### 3. Semester Average
```
Semester Average = Average of all subject weighted scores
```

### 4. Yearly Average
```
Yearly Average = (First Semester Average + Second Semester Average) / 2
```

### 5. Grading Scale (Configurable)
| Grade | Min % | Max % | Description |
|-------|-------|-------|-------------|
| A     | 90    | 100   | Excellent   |
| B     | 80    | 89    | Very Good   |
| C     | 70    | 79    | Good        |
| D     | 60    | 69    | Satisfactory|
| E     | 50    | 59    | Pass        |
| F     | 0     | 49    | Fail        |

## 🗄️ Database Structure

### Firestore Collections

```
schools/{schoolId}
├── name, code, address, plan, isActive, createdAt

users/{uid}
├── schoolId, role, email, fullName, assignedClassIds[], isActive, createdAt

classes/{classId}
├── schoolId, name, level, tutorId, academicYear, createdAt

subjects/{subjectId}
├── schoolId, name, code, createdAt

students/{studentId}
├── schoolId, classId, admissionNo, firstName, lastName, gender, status, createdAt

guardians/{guardianId}
├── schoolId, studentId, name, phone, email, relationship, createdAt

assessments/{assessmentId}
├── schoolId, classId, subjectId, title, semester, maxScore, weight, createdAt

marks/{markId}
├── schoolId, assessmentId, studentId, score, enteredBy, enteredAt

results/{resultId}
├── schoolId, studentId, semester, subjectResults[], semesterAverage, yearlyAverage, generatedAt

analytics/{analyticsId}
├── schoolId, classId, semester, classAverage, gradeDistribution[], topPerformers[], bottomPerformers[]

messages/{messageId}
├── schoolId, classId, message, sentBy, sentTo[], sentAt

settings/{settingsId}
├── schoolId, gradingScale[], academicYear, updatedAt

audit_logs/{logId}
├── schoolId, action, performedBy, targetId, timestamp
```

## 🔐 Security Rules

The application implements comprehensive Firestore security rules:

- **Authentication Required**: All operations require authentication
- **Role-Based Access**: 
  - Admins: Full access to all data in their school
  - Tutors: Read/write access to assigned classes only
  - Viewers: Read-only access
- **Data Isolation**: Users can only access data from their school
- **Server-Side Calculations**: Results and analytics can only be written by Cloud Functions
- **Audit Trail**: All critical operations are logged

## 🏗️ Architecture

### Frontend (Electron + React)
```
src/
├── components/        # Reusable UI components
│   └── Layout.tsx    # Main application layout
├── pages/            # Application pages
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Students.tsx
│   ├── Classes.tsx
│   ├── Subjects.tsx
│   ├── Assessments.tsx
│   ├── Analytics.tsx
│   ├── Messages.tsx
│   └── Settings.tsx
├── services/         # Firebase service layer
│   ├── authService.ts
│   ├── studentService.ts
│   ├── classService.ts
│   ├── subjectService.ts
│   ├── assessmentService.ts
│   ├── markService.ts
│   ├── analyticsService.ts
│   └── messageService.ts
├── contexts/         # React contexts
│   └── AuthContext.tsx
├── utils/           # Utility functions
│   ├── calculations.ts
│   └── reportGenerator.ts
├── types/           # TypeScript type definitions
│   └── index.ts
└── config/          # Configuration files
    └── firebase.ts
```

### Backend (Firebase Cloud Functions)
```
functions/
└── src/
    └── index.ts     # Cloud Functions
        ├── recalculateResults
        └── createAuditLog
```

## 🎯 Usage Guide

### First Time Setup

1. **Create Admin User** (Use Firebase Console)
   ```javascript
   // In Firebase Console > Authentication
   // Create user with email/password
   // Then add to Firestore:
   {
     uid: "firebase_auth_uid",
     schoolId: "school_001",
     role: "admin",
     email: "admin@school.com",
     fullName: "Admin Name",
     assignedClassIds: [],
     isActive: true,
     createdAt: serverTimestamp()
   }
   ```

2. **Login to Application**
   - Use admin credentials
   - Navigate to Settings to configure grading scale

3. **Set Up School Data**
   - Create subjects (e.g., Mathematics, English, Science)
   - Create classes (e.g., Grade 5A, Grade 6B)
   - Add students to classes

4. **Create Assessments**
   - Select class and subject
   - Set max score and weight
   - Choose semester

5. **Enter Marks**
   - Navigate to Assessments
   - Click "Enter Marks" for an assessment
   - Input scores for each student
   - Save (calculations happen automatically)

6. **View Analytics**
   - Select class and semester
   - Generate analytics report
   - Download PDF reports

7. **Guardian Communication**
   - Add guardian information for students
   - Compose broadcast messages
   - Send to all guardians of a class

## 📱 Screenshots

### Login Screen
- Clean, professional login interface
- Firebase authentication
- Role-based redirection

### Dashboard
- Overview statistics
- Quick action buttons
- Recent activity feed

### Student Management
- Searchable student list
- Add/Edit student forms
- Class assignment

### Assessment & Marks Entry
- Create assessments with custom weights
- Inline mark entry table
- Real-time percentage calculations

### Analytics Dashboard
- Class average display
- Grade distribution charts (Bar & Pie)
- Top performers list
- Students needing support

### Messages
- Broadcast message interface
- Message history log
- Guardian management

## 🧪 Testing

### Test Data Setup

Create test data in Firestore:

```javascript
// Test School
{
  id: "school_test",
  name: "Test High School",
  code: "THS001",
  address: "123 Test Street",
  plan: "premium",
  isActive: true
}

// Test Admin User
{
  uid: "test_admin_uid",
  schoolId: "school_test",
  role: "admin",
  email: "admin@test.school",
  fullName: "Test Administrator",
  assignedClassIds: [],
  isActive: true
}
```

### Manual Testing Checklist

- [ ] User authentication (login/logout)
- [ ] Student CRUD operations
- [ ] Class and subject management
- [ ] Assessment creation
- [ ] Mark entry and auto-calculation
- [ ] Analytics generation
- [ ] PDF report download
- [ ] Message broadcasting
- [ ] Role-based access control

## 🚨 Troubleshooting

### Common Issues

1. **Firebase Connection Error**
   - Check `.env` file configuration
   - Verify Firebase project settings
   - Ensure internet connection

2. **Calculations Not Working**
   - Deploy Cloud Functions: `cd functions && npm run deploy`
   - Check Firebase console for function logs

3. **Permission Denied Errors**
   - Deploy Firestore rules: `firebase deploy --only firestore:rules`
   - Verify user role in Firestore

4. **Application Won't Start**
   - Delete `node_modules` and reinstall: `npm install`
   - Clear Electron cache
   - Check for port conflicts

## 📄 License

MIT License - See LICENSE file for details

## 👥 Contributors

- **Developer**: [Your Name]
- **Academic Supervisor**: [Supervisor Name]
- **Institution**: [Your University]

## 🙏 Acknowledgments

- Firebase for backend infrastructure
- Electron for cross-platform desktop support
- React community for excellent documentation
- Tailwind CSS for beautiful UI components
- Recharts for data visualization

## 📞 Support

For issues and questions:
- Email: am.yusif530@gmail.com
- Project Documentation: See `/docs` folder
- Firebase Console: https://console.firebase.google.com

---

**Note**: This is an academic project for educational purposes. For production deployment, additional security hardening, error handling, and performance optimization are recommended.
