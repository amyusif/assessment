import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Class, Analytics, Semester } from '../types';
import { getClasses, getClassesByTutor } from '../services/classService';
import { generateClassAnalytics } from '../services/analyticsService';
import { defaultGradingScale } from '../utils/calculations';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download } from 'lucide-react';
import { generateClassAnalyticsPDF } from '../utils/reportGenerator';

const AnalyticsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSemester, setSelectedSemester] = useState<Semester>('first');
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, [currentUser]);

  const fetchClasses = async () => {
    if (!currentUser) return;
    try {
      const data = currentUser.role === 'admin'
        ? await getClasses(currentUser.schoolId)
        : await getClassesByTutor(currentUser.schoolId, currentUser.uid);
      setClasses(data);
      if (data.length > 0) {
        setSelectedClassId(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleGenerateAnalytics = async () => {
    if (!currentUser || !selectedClassId) return;
    setLoading(true);
    try {
      const data = await generateClassAnalytics(
        currentUser.schoolId,
        selectedClassId,
        selectedSemester,
        defaultGradingScale
      );
      setAnalytics(data);
    } catch (error) {
      console.error('Error generating analytics:', error);
      alert('Failed to generate analytics');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!analytics) return;
    const classInfo = classes.find((c) => c.id === selectedClassId);
    if (classInfo) {
      generateClassAnalyticsPDF(classInfo, analytics);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div>
      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4">Generate Analytics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="input"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>{cls.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value as Semester)}
              className="input"
            >
              <option value="first">First Semester</option>
              <option value="second">Second Semester</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerateAnalytics}
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? 'Generating...' : 'Generate Analytics'}
            </button>
          </div>
        </div>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="card">
              <h4 className="text-sm font-medium text-gray-600 mb-2">Class Average</h4>
              <p className="text-3xl font-bold text-primary-600">
                {analytics.classAverage.toFixed(2)}%
              </p>
            </div>
            <div className="card">
              <h4 className="text-sm font-medium text-gray-600 mb-2">Total Students</h4>
              <p className="text-3xl font-bold text-gray-900">
                {analytics.topPerformers.length + analytics.bottomPerformers.length}
              </p>
            </div>
            <div className="card">
              <button onClick={handleDownloadReport} className="btn btn-primary w-full">
                <Download className="w-5 h-5 mr-2" />
                Download Report
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Grade Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.gradeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="grade" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#3b82f6" name="Number of Students" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Grade Distribution (%)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.gradeDistribution}
                    dataKey="count"
                    nameKey="grade"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => `${entry.grade}: ${entry.count}`}
                  >
                    {analytics.gradeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 text-green-600">Top Performers</h3>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Student Name</th>
                      <th>Average (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.topPerformers.map((student, index) => (
                      <tr key={student.studentId}>
                        <td>{index + 1}</td>
                        <td>{student.studentName}</td>
                        <td className="font-semibold text-green-600">
                          {student.average.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4 text-red-600">Students Needing Support</h3>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Average (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.bottomPerformers.map((student) => (
                      <tr key={student.studentId}>
                        <td>{student.studentName}</td>
                        <td className="font-semibold text-red-600">
                          {student.average.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;
