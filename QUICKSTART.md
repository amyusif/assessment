# ASAS Quick Start Guide

## 🚀 Quick Setup (5 Minutes)

This guide will get you running ASAS in development mode quickly.

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Your project is already configured: `fyprojects-6da35`
3. Enable these services:
   - ✅ Authentication (Email/Password)
   - ✅ Cloud Firestore
   - ✅ Cloud Functions (requires Blaze plan)

### Step 3: Environment Variables

The `.env` file is already configured with your Firebase credentials:
```
✅ API Key
✅ Auth Domain
✅ Project ID
✅ All other settings
```

### Step 4: Deploy Firebase

```bash
# Deploy Firestore Rules
firebase deploy --only firestore:rules

# Deploy Cloud Functions
cd functions
npm install
npm run build
firebase deploy --only functions
cd ..
```

### Step 5: Create Test Data

In Firebase Console > Firestore, create:

**1. School Document**
- Collection: `schools`
- Document ID: `school_001`
```json
{
  "name": "Test School",
  "code": "TEST001",
  "address": "123 Test St",
  "plan": "premium",
  "isActive": true,
  "createdAt": [current timestamp]
}
```

**2. Admin User**

First, create in Authentication:
- Email: `admin@test.school`
- Password: `Test123456!`
- Copy the generated UID

Then in Firestore:
- Collection: `users`
- Document ID: [the UID you copied]
```json
{
  "uid": "[the UID]",
  "schoolId": "school_001",
  "role": "admin",
  "email": "admin@test.school",
  "fullName": "Test Admin",
  "assignedClassIds": [],
  "isActive": true,
  "createdAt": [current timestamp]
}
```

**3. Settings Document**
- Collection: `settings`
- Document ID: `school_001_settings`
```json
{
  "schoolId": "school_001",
  "academicYear": "2024",
  "gradingScale": [
    {"grade": "A", "minPercentage": 90, "maxPercentage": 100, "description": "Excellent"},
    {"grade": "B", "minPercentage": 80, "maxPercentage": 89, "description": "Very Good"},
    {"grade": "C", "minPercentage": 70, "maxPercentage": 79, "description": "Good"},
    {"grade": "D", "minPercentage": 60, "maxPercentage": 69, "description": "Satisfactory"},
    {"grade": "E", "minPercentage": 50, "maxPercentage": 59, "description": "Pass"},
    {"grade": "F", "minPercentage": 0, "maxPercentage": 49, "description": "Fail"}
  ],
  "updatedAt": [current timestamp]
}
```

### Step 6: Run the Application

```bash
npm start
```

The app will open automatically. Login with:
- Email: `admin@test.school`
- Password: `Test123456!`

---

## 🎯 Your First Workflow

### 1. Create a Subject
1. Navigate to "Subjects"
2. Click "Add Subject"
3. Enter: "Mathematics" (Code: "MATH101")
4. Click "Create"

### 2. Create a Class
1. Navigate to "Classes"
2. Click "Add Class"
3. Enter:
   - Name: "Grade 5A"
   - Level: "Primary 5"
   - Tutor ID: [your admin UID]
   - Academic Year: "2024"
4. Click "Create"

### 3. Add Students
1. Navigate to "Students"
2. Click "Add Student"
3. Fill in student details and select the class
4. Repeat for 3-5 test students

### 4. Create an Assessment
1. Navigate to "Assessments"
2. Select "Grade 5A" from dropdown
3. Click "Create Assessment"
4. Enter:
   - Title: "Mid-Term Exam"
   - Subject: "Mathematics"
   - Semester: "First"
   - Max Score: 100
   - Weight: 0.5
5. Click "Create"

### 5. Enter Marks
1. Find the assessment card
2. Click "Enter Marks"
3. Enter scores for each student
4. Click "Save All Marks"

**⚡ The system automatically calculates:**
- Percentages
- Weighted scores
- Semester averages
- Grades

### 6. View Analytics
1. Navigate to "Analytics"
2. Select "Grade 5A"
3. Select "First Semester"
4. Click "Generate Analytics"
5. View:
   - Class average
   - Grade distribution charts
   - Top performers
   - Students needing support
6. Click "Download Report" for PDF

---

## 🛠️ Development Commands

```bash
# Start development server
npm start

# Build for production
npm run package

# Create installers
npm run make

# Deploy Firebase Functions
cd functions && npm run deploy

# Deploy Firestore rules
firebase deploy --only firestore:rules

# View function logs
firebase functions:log
```

---

## 📱 Application Structure

```
ASAS/
├── src/
│   ├── components/     # UI Components
│   ├── pages/          # Main Pages
│   ├── services/       # Firebase Services
│   ├── contexts/       # React Contexts
│   ├── utils/          # Utilities
│   ├── types/          # TypeScript Types
│   └── config/         # Configuration
├── functions/          # Cloud Functions
├── firestore.rules     # Security Rules
└── firebase.json       # Firebase Config
```

---

## 🔍 Troubleshooting

### "Permission Denied" Error
```bash
firebase deploy --only firestore:rules
```

### Functions Not Working
```bash
cd functions
npm install
npm run build
firebase deploy --only functions
```

### Build Errors
```bash
rm -rf node_modules
npm cache clean --force
npm install
```

### Can't Login
- Check Firebase Console > Authentication
- Verify user exists
- Check Firestore users collection
- Ensure passwords match

---

## 📚 Key Concepts

### Roles
- **Admin**: Full system access
- **Tutor**: Assigned to classes
- **Viewer**: Read-only

### Calculations
All done server-side via Cloud Functions:
1. Mark entered → Function triggered
2. Fetch all related data
3. Calculate weighted scores
4. Update results collection
5. UI updates automatically

### Security
- All data isolated by `schoolId`
- Role-based access control
- Server-side validation
- Audit logging enabled

---

## 🎓 Next Steps

1. ✅ Complete the workflow above
2. ✅ Create more subjects
3. ✅ Add more students
4. ✅ Create multiple assessments
5. ✅ Explore analytics features
6. ✅ Test message broadcasting
7. ✅ Generate reports
8. ✅ Review audit logs

---

## 📖 Full Documentation

- [README.md](./README.md) - Complete overview
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [USER_GUIDE.md](./USER_GUIDE.md) - Detailed user guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Production deployment

---

## ⚡ Pro Tips

1. **Use Tab key** to navigate quickly in mark entry
2. **Weight must sum to 1.0** across all assessments
3. **Both semesters needed** for yearly average
4. **Analytics generate on-demand**, not real-time
5. **PDF reports** include all visualizations
6. **Audit logs** track all changes automatically

---

## 🐛 Known Issues

None at this time. Report issues to: am.yusif530@gmail.com

---

## ✨ Features Checklist

- [x] User Authentication
- [x] Student Management
- [x] Class Management
- [x] Subject Management
- [x] Assessment Creation
- [x] Mark Entry
- [x] Auto-Calculations
- [x] Analytics Dashboard
- [x] Grade Distribution Charts
- [x] PDF Report Generation
- [x] Guardian Messaging
- [x] Audit Logging
- [x] Role-Based Access
- [x] Firestore Security Rules
- [x] Cloud Functions

---

**You're all set! 🎉**

Start the app with `npm start` and begin managing your school assessments!
