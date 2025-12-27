# ASAS System Architecture

## Overview

ASAS (Automated School Assessment System) follows a modern client-server architecture using Electron for the desktop shell and Firebase as the backend infrastructure.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   Electron Desktop App                   │
│  ┌───────────────────────────────────────────────────┐  │
│  │              React Frontend (UI)                   │  │
│  │  ┌────────┐  ┌────────┐  ┌──────────┐  ┌───────┐ │  │
│  │  │ Login  │  │Students│  │Assessments│  │Reports│ │  │
│  │  └────────┘  └────────┘  └──────────┘  └───────┘ │  │
│  │  ┌────────┐  ┌────────┐  ┌──────────┐  ┌───────┐ │  │
│  │  │Classes │  │Subjects│  │Analytics  │  │Messages│ │  │
│  │  └────────┘  └────────┘  └──────────┘  └───────┘ │  │
│  └─────────────────┬─────────────────────────────────┘  │
│                    │                                     │
│  ┌─────────────────▼─────────────────────────────────┐  │
│  │         Service Layer (Firebase SDK)              │  │
│  │  ┌──────────┐ ┌────────┐ ┌──────────┐ ┌────────┐ │  │
│  │  │  Auth    │ │Students│ │Assessments│ │Messages│ │  │
│  │  │ Service  │ │Service │ │  Service  │ │Service │ │  │
│  │  └──────────┘ └────────┘ └──────────┘ └────────┘ │  │
│  └─────────────────┬─────────────────────────────────┘  │
│                    │                                     │
│  ┌─────────────────▼─────────────────────────────────┐  │
│  │            Electron Main Process                   │  │
│  │           (IPC, Window Management)                 │  │
│  └─────────────────┬─────────────────────────────────┘  │
└────────────────────┼─────────────────────────────────────┘
                     │ HTTPS
         ┌───────────▼──────────────┐
         │    Firebase Platform     │
         ├──────────────────────────┤
         │  ┌────────────────────┐  │
         │  │   Authentication   │  │
         │  └────────────────────┘  │
         │  ┌────────────────────┐  │
         │  │  Cloud Firestore   │  │
         │  │   (Database)       │  │
         │  └────────────────────┘  │
         │  ┌────────────────────┐  │
         │  │  Cloud Functions   │  │
         │  │  - Calculate Results│ │
         │  │  - Audit Logging   │  │
         │  └────────────────────┘  │
         │  ┌────────────────────┐  │
         │  │    Analytics       │  │
         │  └────────────────────┘  │
         └──────────────────────────┘
```

## Layer Breakdown

### 1. Presentation Layer (React + TypeScript)

**Responsibilities:**
- User interface rendering
- Form validation
- Local state management
- User interaction handling

**Technologies:**
- React 18
- TypeScript
- Tailwind CSS
- Recharts (data visualization)
- React Router (navigation)

**Key Components:**
- `Layout.tsx`: Main application shell with navigation
- Page components: Dashboard, Students, Classes, etc.
- Form components: Modal dialogs, input forms
- Chart components: Bar charts, pie charts

### 2. Service Layer

**Responsibilities:**
- Firebase SDK integration
- API calls to Firestore
- Data transformation
- Error handling

**Services:**
- `authService.ts`: Authentication operations
- `studentService.ts`: Student CRUD
- `classService.ts`: Class management
- `subjectService.ts`: Subject management
- `assessmentService.ts`: Assessment operations
- `markService.ts`: Mark entry and retrieval
- `analyticsService.ts`: Analytics generation
- `messageService.ts`: Guardian communication

### 3. Electron Main Process

**Responsibilities:**
- Window management
- Native OS integration
- IPC (Inter-Process Communication)
- Application lifecycle

**Files:**
- `main.ts`: Main process entry point
- `preload.ts`: Preload scripts for security

### 4. Firebase Backend

#### Cloud Firestore (Database)
- NoSQL document database
- Real-time synchronization
- Offline support
- Security rules enforcement

**Collections Structure:**
```
schools/
users/
classes/
subjects/
students/
guardians/
assessments/
marks/
results/
analytics/
messages/
settings/
audit_logs/
```

#### Cloud Functions (Serverless)
- **recalculateResults**: Triggered on mark changes
  - Fetches assessment and student data
  - Calculates weighted scores
  - Computes semester/yearly averages
  - Updates results collection
  
- **createAuditLog**: Triggered on document changes
  - Logs all CRUD operations
  - Tracks user actions
  - Maintains audit trail

#### Authentication
- Email/password authentication
- Session management
- Role-based access tokens

## Data Flow

### Mark Entry Flow

```
1. Tutor enters marks in UI
   ↓
2. markService.saveMark() called
   ↓
3. Firestore marks collection updated
   ↓
4. Cloud Function 'recalculateResults' triggered
   ↓
5. Function fetches all marks for student
   ↓
6. Calculates weighted scores per subject
   ↓
7. Computes semester average
   ↓
8. Updates results collection
   ↓
9. UI receives real-time update
   ↓
10. Dashboard reflects new averages
```

### Analytics Generation Flow

```
1. User selects class and semester
   ↓
2. analyticsService.generateClassAnalytics()
   ↓
3. Fetch all students in class
   ↓
4. Generate result for each student
   ↓
5. Calculate class statistics:
   - Class average
   - Grade distribution
   - Top performers
   - Bottom performers
   ↓
6. Return analytics object
   ↓
7. UI renders charts and tables
```

## Security Architecture

### Authentication Flow

```
1. User submits credentials
   ↓
2. Firebase Auth validates
   ↓
3. Auth token generated
   ↓
4. User document fetched from Firestore
   ↓
5. Role-based routing applied
   ↓
6. AuthContext provides user globally
```

### Authorization Model

```
Request → Auth Check → Role Check → School Check → Operation
   ↓           ↓           ↓            ↓            ↓
 User    Is Logged?   Has Role?   Same School?   Allow/Deny
```

**Security Rules Hierarchy:**
1. Must be authenticated
2. Must have appropriate role
3. Must belong to same school
4. Must meet collection-specific rules

## Calculation Engine

### Server-Side Processing

All calculations are performed server-side via Cloud Functions to ensure:
- **Consistency**: Same calculation logic everywhere
- **Security**: Clients cannot manipulate results
- **Auditability**: All calculations are logged
- **Reliability**: No client-side errors affect data

### Calculation Pipeline

```javascript
// Triggered on mark create/update
onWrite(marks/{markId}) {
  1. Get affected student and assessment
  2. Fetch all related assessments
  3. Fetch all student marks
  4. Group by subject
  5. For each subject:
     - Calculate weighted score
     - Determine grade
  6. Calculate semester average
  7. Check for other semester
  8. Calculate yearly average (if applicable)
  9. Save to results collection
  10. Update audit log
}
```

## Performance Considerations

### Optimization Strategies

1. **Indexed Queries**
   - All common queries are indexed
   - Composite indexes for complex queries

2. **Data Denormalization**
   - Student names cached in results
   - Subject names stored with assessments
   - Reduces join operations

3. **Batch Operations**
   - Multiple marks saved in single batch
   - Reduces function invocations

4. **Caching**
   - React Query for client-side caching
   - Firestore offline persistence

5. **Lazy Loading**
   - Load data only when needed
   - Paginated tables for large datasets

## Scalability

### Horizontal Scaling

- **Firebase Auto-Scaling**: Handles increased load automatically
- **Function Parallelization**: Multiple calculations run concurrently
- **Database Sharding**: Collections partitioned by schoolId

### Limits and Quotas

**Firestore:**
- Writes: 10,000/day (free tier)
- Reads: 50,000/day (free tier)
- Document size: 1 MB max

**Cloud Functions:**
- Invocations: 2M/month (free tier)
- Execution time: 540s max

### Multi-School Support

The system is designed for multi-tenancy:
- Each school has unique `schoolId`
- All data is isolated by `schoolId`
- Security rules enforce isolation
- Shared infrastructure, isolated data

## Deployment Architecture

### Development Environment
```
Local Machine
├── Electron Dev Server (Port 5173)
├── Firebase Emulators
│   ├── Firestore (Port 8080)
│   ├── Functions (Port 5001)
│   └── Auth (Port 9099)
└── Hot Reload
```

### Production Environment
```
Desktop App (Installed)
├── Electron Runtime
├── Bundled React App
└── Firebase SDK
    ↓ HTTPS
Firebase Cloud
├── Production Firestore
├── Deployed Functions
└── Production Auth
```

## Error Handling Strategy

### Client-Side
- Try-catch blocks in all async operations
- User-friendly error messages
- Fallback UI for errors
- Retry logic for network failures

### Server-Side
- Function error logging
- Transaction rollbacks
- Idempotent operations
- Dead letter queues for failed operations

## Monitoring and Logging

### Application Logs
- Console logs in development
- Firebase Analytics in production
- Custom event tracking

### Cloud Function Logs
- Execution logs in Firebase Console
- Error alerts via email
- Performance monitoring

### Audit Logs
- All CRUD operations logged
- User actions tracked
- Timestamped entries
- Immutable log records

## Future Enhancements

1. **Offline Mode**
   - Full offline functionality
   - Sync when connection restored

2. **Mobile App**
   - React Native version
   - Push notifications

3. **Advanced Analytics**
   - Predictive analytics
   - Trend analysis
   - Performance forecasting

4. **Integrations**
   - SMS gateway for messages
   - Email notifications
   - Third-party APIs

5. **Multi-Language Support**
   - i18n implementation
   - RTL support

---

This architecture ensures scalability, security, maintainability, and performance for the ASAS system.
