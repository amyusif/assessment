import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Users, BookOpen, ClipboardList, TrendingUp } from 'lucide-react';
import { getStudents } from '../services/studentService';
import { getClasses, getClassesByTutor } from '../services/classService';
import { getAssessments } from '../services/assessmentService';

interface DashboardStats {
  totalStudents: number;
  totalClasses: number;
  totalAssessments: number;
  averagePerformance: number;
}

const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalClasses: 0,
    totalAssessments: 0,
    averagePerformance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!currentUser) return;

      try {
        const students = await getStudents(currentUser.schoolId);
        
        let classes;
        if (currentUser.role === 'admin') {
          classes = await getClasses(currentUser.schoolId);
        } else if (currentUser.role === 'tutor') {
          classes = await getClassesByTutor(currentUser.schoolId, currentUser.uid);
        } else {
          classes = [];
        }

        let totalAssessments = 0;
        for (const cls of classes) {
          const assessments = await getAssessments(currentUser.schoolId, cls.id);
          totalAssessments += assessments.length;
        }

        setStats({
          totalStudents: students.filter((s) => s.status === 'active').length,
          totalClasses: classes.length,
          totalAssessments,
          averagePerformance: 0, // This would be calculated from analytics
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [currentUser]);

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Classes',
      value: stats.totalClasses,
      icon: BookOpen,
      color: 'bg-green-500',
    },
    {
      title: 'Assessments',
      value: stats.totalAssessments,
      icon: ClipboardList,
      color: 'bg-purple-500',
    },
    {
      title: 'Avg Performance',
      value: `${stats.averagePerformance.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Welcome back, {currentUser?.fullName}!
        </h2>
        <p className="text-gray-600 mt-1">Here's what's happening in your school today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {currentUser?.role === 'admin' && (
              <>
                <button className="btn btn-primary w-full">Add New Student</button>
                <button className="btn btn-secondary w-full">Create Class</button>
                <button className="btn btn-secondary w-full">Add Subject</button>
              </>
            )}
            {currentUser?.role === 'tutor' && (
              <>
                <button className="btn btn-primary w-full">Enter Marks</button>
                <button className="btn btn-secondary w-full">View Analytics</button>
                <button className="btn btn-secondary w-full">Send Message</button>
              </>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <p className="text-gray-600 text-sm">No recent activity to display.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
