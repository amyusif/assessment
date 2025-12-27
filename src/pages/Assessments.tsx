import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Assessment, Class, Subject, Student, Mark } from '../types';
import { getAssessments, createAssessment } from '../services/assessmentService';
import { getClasses, getClassesByTutor } from '../services/classService';
import { getSubjects } from '../services/subjectService';
import { getStudentsByClass } from '../services/studentService';
import { getMarksByAssessment, saveMark } from '../services/markService';
import { Plus, ClipboardList } from 'lucide-react';

const Assessments: React.FC = () => {
  const { currentUser } = useAuth();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showMarkEntry, setShowMarkEntry] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [marks, setMarks] = useState<{ [studentId: string]: number }>({});
  const [formData, setFormData] = useState({
    title: '',
    subjectId: '',
    semester: 'first' as 'first' | 'second',
    maxScore: 100,
    weight: 1,
    classId: '',
  });

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  const fetchData = async () => {
    if (!currentUser) return;
    try {
      const [classesData, subjectsData] = await Promise.all([
        currentUser.role === 'admin'
          ? getClasses(currentUser.schoolId)
          : getClassesByTutor(currentUser.schoolId, currentUser.uid),
        getSubjects(currentUser.schoolId),
      ]);
      setClasses(classesData);
      setSubjects(subjectsData);

      if (classesData.length > 0) {
        const assessmentsData = await getAssessments(currentUser.schoolId, classesData[0].id);
        setAssessments(assessmentsData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      await createAssessment(currentUser.schoolId, formData.classId, {
        title: formData.title,
        subjectId: formData.subjectId,
        semester: formData.semester,
        maxScore: formData.maxScore,
        weight: formData.weight,
      });
      await fetchData();
      handleCloseModal();
    } catch (error) {
      console.error('Error creating assessment:', error);
    }
  };

  const handleOpenMarkEntry = async (assessment: Assessment) => {
    setSelectedAssessment(assessment);
    try {
      const studentsData = await getStudentsByClass(currentUser!.schoolId, assessment.classId);
      const marksData = await getMarksByAssessment(currentUser!.schoolId, assessment.id);
      
      setStudents(studentsData);
      
      const marksMap: { [studentId: string]: number } = {};
      marksData.forEach((mark) => {
        marksMap[mark.studentId] = mark.score;
      });
      setMarks(marksMap);
      
      setShowMarkEntry(true);
    } catch (error) {
      console.error('Error loading marks:', error);
    }
  };

  const handleMarkChange = (studentId: string, score: number) => {
    setMarks({ ...marks, [studentId]: score });
  };

  const handleSaveMarks = async () => {
    if (!selectedAssessment || !currentUser) return;

    try {
      for (const [studentId, score] of Object.entries(marks)) {
        if (score !== undefined && score >= 0) {
          await saveMark(
            currentUser.schoolId,
            selectedAssessment.id,
            studentId,
            score,
            currentUser.uid
          );
        }
      }
      alert('Marks saved successfully!');
      setShowMarkEntry(false);
    } catch (error) {
      console.error('Error saving marks:', error);
      alert('Failed to save marks');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      title: '',
      subjectId: '',
      semester: 'first',
      maxScore: 100,
      weight: 1,
      classId: '',
    });
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>;
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus className="w-5 h-5 mr-2" />
          Create Assessment
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Class</th>
                <th>Semester</th>
                <th>Max Score</th>
                <th>Weight</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => {
                const subject = subjects.find((s) => s.id === assessment.subjectId);
                const classInfo = classes.find((c) => c.id === assessment.classId);
                return (
                  <tr key={assessment.id}>
                    <td>{assessment.title}</td>
                    <td>{subject?.name || 'N/A'}</td>
                    <td>{classInfo?.name || 'N/A'}</td>
                    <td className="capitalize">{assessment.semester}</td>
                    <td>{assessment.maxScore}</td>
                    <td>{assessment.weight}</td>
                    <td>
                      <button
                        onClick={() => handleOpenMarkEntry(assessment)}
                        className="btn btn-secondary btn-sm"
                      >
                        <ClipboardList className="w-4 h-4 mr-1" />
                        Enter Marks
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Create New Assessment</h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                  <select
                    value={formData.classId}
                    onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="">Select a class</option>
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>{cls.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assessment Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input"
                    placeholder="e.g., Mid-term Exam"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <select
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="">Select a subject</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>{subject.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value as any })}
                    className="input"
                    required
                  >
                    <option value="first">First Semester</option>
                    <option value="second">Second Semester</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
                  <input
                    type="number"
                    value={formData.maxScore}
                    onChange={(e) => setFormData({ ...formData, maxScore: Number(e.target.value) })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                    className="input"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMarkEntry && selectedAssessment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-4">
              Enter Marks: {selectedAssessment.title} (Max: {selectedAssessment.maxScore})
            </h3>
            <div className="table-container mb-4">
              <table className="table">
                <thead>
                  <tr>
                    <th>Admission No</th>
                    <th>Student Name</th>
                    <th>Score</th>
                    <th>Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => {
                    const score = marks[student.id] || 0;
                    const percentage = ((score / selectedAssessment.maxScore) * 100).toFixed(1);
                    return (
                      <tr key={student.id}>
                        <td>{student.admissionNo}</td>
                        <td>{`${student.firstName} ${student.lastName}`}</td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max={selectedAssessment.maxScore}
                            value={marks[student.id] || ''}
                            onChange={(e) => handleMarkChange(student.id, Number(e.target.value))}
                            className="input w-24"
                          />
                        </td>
                        <td>{percentage}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end space-x-3">
              <button onClick={() => setShowMarkEntry(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSaveMarks} className="btn btn-primary">
                Save All Marks
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assessments;
