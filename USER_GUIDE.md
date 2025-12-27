# ASAS User Guide

## Table of Contents

1. [Getting Started](#getting-started)
2. [Login](#login)
3. [Dashboard](#dashboard)
4. [Student Management](#student-management)
5. [Class Management](#class-management)
6. [Subject Management](#subject-management)
7. [Assessment & Mark Entry](#assessment--mark-entry)
8. [Analytics & Reports](#analytics--reports)
9. [Guardian Communication](#guardian-communication)
10. [Settings](#settings)

---

## Getting Started

### Installation

1. Download the ASAS installer for your operating system
2. Run the installer and follow the prompts
3. Launch ASAS from your applications menu

### First Login

Contact your school administrator to receive your login credentials:
- Email address
- Password
- Your assigned role (Admin/Tutor/Viewer)

---

## Login

1. Launch the ASAS application
2. Enter your email address
3. Enter your password
4. Click "Sign In"

**Troubleshooting:**
- If you forget your password, contact your administrator
- Ensure you have an internet connection
- Check that your account is active

---

## Dashboard

The dashboard is your home screen after logging in.

### Overview Statistics

**Admin View:**
- Total Students: Number of active students in the school
- Total Classes: Number of classes created
- Assessments: Total assessments across all classes
- Avg Performance: School-wide average

**Tutor View:**
- Total Students: Students in your assigned classes
- Total Classes: Number of classes assigned to you
- Assessments: Assessments in your classes
- Avg Performance: Average across your classes

### Quick Actions

Shortcuts to common tasks based on your role:
- Add New Student
- Create Class
- Enter Marks
- View Analytics
- Send Message

---

## Student Management

*Available to: Admin, Tutor*

### Viewing Students

1. Click "Students" in the sidebar
2. View the list of all students
3. Use the search bar to find specific students

### Adding a Student

1. Click "Add Student" button
2. Fill in the form:
   - **Admission Number**: Unique student ID
   - **First Name**: Student's first name
   - **Last Name**: Student's last name
   - **Gender**: Select male/female/other
   - **Date of Birth**: Optional
   - **Class**: Select from dropdown
3. Click "Create"

### Editing a Student

1. Click the edit icon (✏️) next to a student
2. Modify the information
3. Click "Update"

### Deleting a Student

1. Click the delete icon (🗑️) next to a student
2. Confirm the deletion
3. Student status will be set to "inactive"

**Note:** Deleting a student is a soft delete. The student data remains in the database but is marked as inactive.

---

## Class Management

*Available to: Admin*

### Viewing Classes

1. Click "Classes" in the sidebar
2. View all classes as cards

### Creating a Class

1. Click "Add Class" button
2. Fill in the form:
   - **Class Name**: e.g., "Grade 5A"
   - **Level**: e.g., "Primary 5"
   - **Tutor ID**: The user ID of the assigned tutor
   - **Academic Year**: e.g., "2024"
3. Click "Create"

### Editing a Class

1. Click the edit icon on a class card
2. Modify the information
3. Click "Update"

### Deleting a Class

1. Click the delete icon on a class card
2. Confirm the deletion

**Warning:** Deleting a class will not delete associated students or assessments, but may affect reports.

---

## Subject Management

*Available to: Admin*

### Viewing Subjects

1. Click "Subjects" in the sidebar
2. View all subjects in a table

### Adding a Subject

1. Click "Add Subject" button
2. Fill in the form:
   - **Subject Name**: e.g., "Mathematics"
   - **Subject Code**: e.g., "MATH101"
3. Click "Create"

### Editing a Subject

1. Click the edit icon next to a subject
2. Modify the information
3. Click "Update"

### Deleting a Subject

1. Click the delete icon next to a subject
2. Confirm the deletion

---

## Assessment & Mark Entry

*Available to: Admin, Tutor*

### Creating an Assessment

1. Click "Assessments" in the sidebar
2. Click "Create Assessment" button
3. Fill in the form:
   - **Class**: Select the class
   - **Assessment Title**: e.g., "Mid-Term Exam"
   - **Subject**: Select the subject
   - **Semester**: First or Second
   - **Max Score**: Maximum possible score (e.g., 100)
   - **Weight**: Assessment weight for calculating final grade (e.g., 0.4 for 40%)
4. Click "Create"

### Understanding Weight

The weight determines how much an assessment contributes to the final subject grade.

**Example:**
- Quiz: Weight = 0.2 (20%)
- Mid-term: Weight = 0.3 (30%)
- Final Exam: Weight = 0.5 (50%)
- Total Weight: 1.0 (100%)

### Entering Marks

1. Find the assessment in the list
2. Click "Enter Marks" button
3. A table appears with all students in the class
4. For each student:
   - Enter the score in the input field
   - View the auto-calculated percentage
5. Click "Save All Marks"

**Tips:**
- You can tab between fields for faster entry
- Percentages update in real-time
- Scores cannot exceed the max score
- Leave blank if a student was absent

### Auto-Calculation

After saving marks, the system automatically:
1. Calculates each assessment percentage
2. Computes weighted subject scores
3. Determines semester average
4. Assigns grades based on grading scale
5. Updates yearly average (if both semesters complete)

**This happens in the background via Cloud Functions.**

---

## Analytics & Reports

*Available to: Admin, Tutor, Viewer*

### Generating Analytics

1. Click "Analytics" in the sidebar
2. Select a class from the dropdown
3. Select a semester (First or Second)
4. Click "Generate Analytics"

### Understanding Analytics

**Class Average:** The mean of all student semester averages

**Grade Distribution:** 
- Bar chart showing number of students per grade
- Pie chart showing percentage distribution

**Top Performers:**
- List of top 5 students
- Ranked by semester average

**Students Needing Support:**
- Bottom 5 performers
- Students who may need additional help

### Downloading Reports

1. After generating analytics, click "Download Report"
2. A PDF file will be saved to your computer
3. The report includes:
   - Class information
   - Grade distribution table
   - Top performers
   - Students needing support

### Student Report Cards

1. Go to Analytics page
2. Generate analytics for a class and semester
3. Individual student reports can be generated (future feature)

**PDF Report Contents:**
- Student information
- Subject-wise performance
- Assessment breakdown
- Semester and yearly averages
- Grade assignments

---

## Guardian Communication

*Available to: Admin, Tutor*

### Adding Guardian Information

Guardians must be added before messages can be sent:

1. (Feature currently implemented via database)
2. Add guardian records with:
   - Guardian name
   - Phone number
   - Email (optional)
   - Relationship to student
   - Associated student ID

### Sending Broadcast Messages

1. Click "Messages" in the sidebar
2. Select a class from the dropdown
3. Type your message in the text area
4. Click "Send Message"

**The message will be sent to all guardians of students in the selected class.**

### Message Content Tips

✅ **Good Message Examples:**

```
"Dear Parents,

The mid-term exams will be held from March 15-20.
Please ensure your child is well-prepared.

Best regards,
[Teacher Name]"
```

```
"Congratulations! Your child performed excellently
in the recent mathematics assessment, scoring 95%.

Keep up the good work!"
```

❌ **Avoid:**
- Very long messages
- Unprofessional language
- Sharing other students' information

### Viewing Message History

1. Select a class
2. Scroll down to "Message History"
3. View all previously sent messages with timestamps

---

## Settings

*Available to: Admin*

### Configuring Grading Scale

1. Click "Settings" in the sidebar
2. View the grading scale table
3. Modify values:
   - **Grade**: Letter grade (A, B, C, etc.)
   - **Min %**: Minimum percentage for this grade
   - **Max %**: Maximum percentage for this grade
   - **Description**: Text description (Excellent, Good, etc.)
4. Click "Save Settings"

**Default Grading Scale:**
| Grade | Min % | Max % | Description |
|-------|-------|-------|-------------|
| A     | 90    | 100   | Excellent   |
| B     | 80    | 89    | Very Good   |
| C     | 70    | 79    | Good        |
| D     | 60    | 69    | Satisfactory|
| E     | 50    | 59    | Pass        |
| F     | 0     | 49    | Fail        |

**Important:** Changing the grading scale will affect all future grade assignments. Existing results will not be retroactively updated.

### Academic Year

Set the current academic year (e.g., "2024" or "2024-2025")

### Profile Information

View your account details:
- Full name
- Email address
- Role

**Note:** To change profile information, contact your administrator.

---

## Keyboard Shortcuts

- **Ctrl/Cmd + L**: Logout
- **Tab**: Navigate between form fields
- **Enter**: Submit forms
- **Escape**: Close modals

---

## Best Practices

### For Administrators

1. **Set up data in this order:**
   - Create subjects first
   - Create classes
   - Add students to classes
   - Assign tutors to classes

2. **Regular backups:**
   - Export data periodically
   - Keep offline copies

3. **User management:**
   - Create users with strong passwords
   - Review access regularly
   - Deactivate accounts when not needed

### For Tutors

1. **Mark entry:**
   - Enter marks promptly after assessments
   - Double-check scores before saving
   - Note absent students

2. **Communication:**
   - Send regular updates to guardians
   - Be professional and clear
   - Keep records of important messages

3. **Analytics:**
   - Review analytics regularly
   - Identify struggling students early
   - Track class progress over time

---

## Troubleshooting

### Common Issues

**Problem:** Cannot see all students
**Solution:** Check that you're viewing the correct class and that students are assigned properly

**Problem:** Marks not saving
**Solution:** Check your internet connection and try again

**Problem:** Analytics not generating
**Solution:** Ensure marks have been entered for assessments in that semester

**Problem:** Cannot send messages
**Solution:** Verify that guardian information has been added for students

### Getting Help

- Check this user guide
- Contact your school administrator
- Report bugs to the system administrator
- Email: am.yusif530@gmail.com

---

## Glossary

**Admin**: User with full system access
**Assessment**: A test, exam, or evaluation
**Class**: A group of students
**Guardian**: Parent or guardian of a student
**Mark**: Score received on an assessment
**Semester**: Half of an academic year
**Subject**: Academic discipline (Math, English, etc.)
**Tutor**: Teacher assigned to classes
**Weight**: Importance of assessment in final grade
**Weighted Score**: Grade calculated using assessment weights

---

## Privacy & Data Security

- All data is encrypted in transit and at rest
- Access is role-based and controlled
- Audit logs track all operations
- Only authorized users can view student data
- Regular backups are performed

**Important:** Never share your login credentials with anyone.

---

For additional support or feature requests, contact your school administrator.
