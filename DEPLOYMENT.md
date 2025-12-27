# ASAS Deployment Guide

## Prerequisites

Before deploying ASAS, ensure you have:

- [x] Node.js 18+ installed
- [x] Firebase CLI installed (`npm install -g firebase-tools`)
- [x] Firebase project created
- [x] Git repository (optional)
- [x] Windows/macOS/Linux for builds

## Part 1: Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: "asas-production"
4. Enable Google Analytics (optional)
5. Create project

### Step 2: Enable Firebase Services

#### Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get Started"
3. Enable "Email/Password" sign-in method
4. Click "Save"

#### Enable Cloud Firestore

1. Go to "Firestore Database"
2. Click "Create Database"
3. Select "Start in production mode"
4. Choose a location (nearest to your users)
5. Click "Enable"

#### Enable Cloud Functions

1. Upgrade to Blaze (Pay-as-you-go) plan
2. Set up billing account
3. Go to "Functions" section

### Step 3: Configure Firebase Project

1. In project root, run:
   ```bash
   firebase login
   firebase init
   ```

2. Select these features:
   - Firestore
   - Functions
   - Hosting (optional)

3. Configuration choices:
   - Use existing project: Yes (select your project)
   - Firestore rules: `firestore.rules`
   - Firestore indexes: `firestore.indexes.json`
   - Functions language: TypeScript
   - Functions directory: `functions`
   - Install dependencies: Yes

### Step 4: Deploy Firebase Configuration

```bash
# Deploy Firestore rules and indexes
firebase deploy --only firestore

# Deploy Cloud Functions
cd functions
npm install
npm run build
firebase deploy --only functions
cd ..
```

## Part 2: Application Configuration

### Step 1: Get Firebase Configuration

1. In Firebase Console, go to Project Settings (⚙️ icon)
2. Scroll to "Your apps"
3. Click "Web" app (or add one)
4. Copy the configuration object

### Step 2: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your Firebase config:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
   VITE_FIREBASE_PROJECT_ID=your_project_id_here
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
   VITE_FIREBASE_APP_ID=your_app_id_here
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id_here
   ```

## Part 3: Initial Data Setup

### Step 1: Create School Document

In Firebase Console > Firestore:

1. Create collection: `schools`
2. Add document with ID: `school_001`
3. Add fields:
   ```json
   {
     "name": "Your School Name",
     "code": "SCH001",
     "address": "School Address",
     "plan": "premium",
     "isActive": true,
     "createdAt": [timestamp]
   }
   ```

### Step 2: Create Admin User

1. Go to Authentication > Users
2. Add user with email/password
3. Copy the User UID

4. Go to Firestore > `users` collection
5. Create document with UID as document ID:
   ```json
   {
     "uid": "copied_uid_here",
     "schoolId": "school_001",
     "role": "admin",
     "email": "admin@yourschool.com",
     "fullName": "Admin Name",
     "assignedClassIds": [],
     "isActive": true,
     "createdAt": [timestamp]
   }
   ```

### Step 3: Create Initial Settings

1. Go to Firestore > Create `settings` collection
2. Add document with ID: `school_001_settings`
3. Add fields:
   ```json
   {
     "schoolId": "school_001",
     "academicYear": "2024",
     "gradingScale": [
       {
         "grade": "A",
         "minPercentage": 90,
         "maxPercentage": 100,
         "description": "Excellent"
       },
       {
         "grade": "B",
         "minPercentage": 80,
         "maxPercentage": 89,
         "description": "Very Good"
       },
       {
         "grade": "C",
         "minPercentage": 70,
         "maxPercentage": 79,
         "description": "Good"
       },
       {
         "grade": "D",
         "minPercentage": 60,
         "maxPercentage": 69,
         "description": "Satisfactory"
       },
       {
         "grade": "E",
         "minPercentage": 50,
         "maxPercentage": 59,
         "description": "Pass"
       },
       {
         "grade": "F",
         "minPercentage": 0,
         "maxPercentage": 49,
         "description": "Fail"
       }
     ],
     "updatedAt": [timestamp]
   }
   ```

## Part 4: Build Desktop Application

### For Windows

1. Install dependencies:
   ```bash
   npm install
   ```

2. Package the application:
   ```bash
   npm run package
   ```

3. Create installer:
   ```bash
   npm run make
   ```

4. Find installer in `out/make/` directory

### For macOS

1. Install dependencies:
   ```bash
   npm install
   ```

2. Package:
   ```bash
   npm run package
   ```

3. Create DMG:
   ```bash
   npm run make
   ```

4. Find DMG in `out/make/` directory

### For Linux

1. Install dependencies:
   ```bash
   npm install
   ```

2. Package:
   ```bash
   npm run package
   ```

3. Create DEB/RPM:
   ```bash
   npm run make
   ```

4. Find packages in `out/make/` directory

## Part 5: Distribution

### Option 1: Direct Distribution

1. Upload installers to file hosting service
2. Share download links with users
3. Provide installation instructions

### Option 2: GitHub Releases

1. Create release on GitHub
2. Upload built installers as assets
3. Users download from releases page

### Option 3: Auto-Update (Advanced)

1. Configure Electron Forge auto-updater
2. Host update files on server
3. App checks for updates automatically

## Part 6: Post-Deployment

### Test the Application

1. Install the built application
2. Test login with admin credentials
3. Create a test class
4. Add a test student
5. Create an assessment
6. Enter marks
7. Generate analytics
8. Download report

### Monitor Firebase

1. Check Firebase Console > Functions logs
2. Monitor Firestore usage
3. Check Authentication logs
4. Review Analytics (if enabled)

### Set Up Backups

1. Enable Firestore automatic backups:
   ```bash
   gcloud firestore backups schedules create \
     --database='(default)' \
     --recurrence=weekly \
     --retention=4w
   ```

2. Or use manual exports:
   ```bash
   gcloud firestore export gs://your-bucket-name
   ```

## Part 7: User Onboarding

### Create User Accounts

For each tutor/user:

1. Go to Firebase Console > Authentication
2. Add user with email/password
3. Send credentials securely

4. Go to Firestore > `users` collection
5. Add user document:
   ```json
   {
     "uid": "user_uid",
     "schoolId": "school_001",
     "role": "tutor",
     "email": "tutor@school.com",
     "fullName": "Tutor Name",
     "assignedClassIds": ["class_id_1", "class_id_2"],
     "isActive": true,
     "createdAt": [timestamp]
   }
   ```

### Provide Training

1. Share USER_GUIDE.md with users
2. Conduct training sessions
3. Create video tutorials
4. Set up support channel

## Part 8: Maintenance

### Regular Tasks

**Daily:**
- Monitor error logs
- Check for user issues

**Weekly:**
- Review system usage
- Update content as needed

**Monthly:**
- Review Firebase costs
- Update dependencies
- Security audits

**Quarterly:**
- Full system backup
- Performance review
- Feature updates

### Updating the Application

1. Make code changes
2. Test thoroughly
3. Update version in `package.json`
4. Build new installers
5. Distribute to users

### Updating Cloud Functions

```bash
cd functions
npm run build
firebase deploy --only functions
cd ..
```

### Updating Firestore Rules

```bash
firebase deploy --only firestore:rules
```

## Troubleshooting Deployment

### Issue: Firebase CLI not authenticated

```bash
firebase logout
firebase login
```

### Issue: Function deployment fails

```bash
cd functions
rm -rf node_modules
npm install
npm run build
firebase deploy --only functions
```

### Issue: Build fails

```bash
rm -rf node_modules
npm cache clean --force
npm install
```

### Issue: Electron build error

```bash
# Clear Electron cache
rm -rf ~/.electron
npm run make
```

## Security Checklist

- [ ] Firestore rules deployed
- [ ] Authentication enabled
- [ ] Environment variables not committed
- [ ] Strong admin password set
- [ ] HTTPS enforced
- [ ] Audit logging enabled
- [ ] Regular backups configured
- [ ] Access controls tested
- [ ] Security rules tested

## Performance Optimization

### Firestore Indexes

Monitor slow queries in Firebase Console and add indexes:

```bash
firebase deploy --only firestore:indexes
```

### Function Optimization

- Use batched writes
- Implement caching
- Optimize query patterns
- Monitor function execution time

### Application Optimization

- Enable code splitting
- Optimize bundle size
- Implement lazy loading
- Use production builds

## Cost Management

### Firebase Free Tier Limits

**Firestore:**
- 50,000 reads/day
- 20,000 writes/day
- 20,000 deletes/day
- 1 GB storage

**Functions:**
- 2M invocations/month
- 400,000 GB-seconds/month
- 200,000 CPU-seconds/month

### Monitoring Costs

1. Check Firebase Console > Usage and billing
2. Set up budget alerts
3. Optimize queries to reduce reads
4. Use caching where possible

### Scaling Strategy

**Under 100 students:**
- Free tier sufficient

**100-500 students:**
- Blaze plan, estimate $10-50/month

**500+ students:**
- Blaze plan, estimate $50-200/month
- Consider optimization strategies

## Support and Documentation

Provide users with:
- [ ] Installation guide
- [ ] USER_GUIDE.md
- [ ] Video tutorials
- [ ] FAQ document
- [ ] Support email/channel
- [ ] Bug reporting process

## Rollback Plan

If issues occur:

1. Revert to previous version:
   ```bash
   git checkout previous-tag
   npm install
   npm run make
   ```

2. Restore Firestore backup:
   ```bash
   gcloud firestore import gs://backup-bucket/backup-file
   ```

3. Rollback Functions:
   ```bash
   firebase functions:delete function-name
   firebase deploy --only functions
   ```

## Compliance and Legal

- [ ] Privacy policy created
- [ ] Data protection measures
- [ ] User consent obtained
- [ ] Terms of service
- [ ] Data retention policy
- [ ] Access control policy

---

## Quick Deployment Checklist

- [ ] Firebase project created
- [ ] Authentication enabled
- [ ] Firestore enabled
- [ ] Functions deployed
- [ ] Rules deployed
- [ ] Initial data created
- [ ] Admin user created
- [ ] Environment variables configured
- [ ] Application built
- [ ] Application tested
- [ ] Users created
- [ ] Training provided
- [ ] Documentation shared
- [ ] Monitoring enabled
- [ ] Backups configured

---

**Deployment Complete!** 🎉

For support: am.yusif530@gmail.com
