import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Home,
  Users,
  BookOpen,
  ClipboardList,
  BarChart3,
  MessageSquare,
  Settings,
  LogOut,
  GraduationCap,
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navigation = [
    { name: 'Dashboard', path: '/dashboard', icon: Home, roles: ['admin', 'tutor', 'viewer'] },
    { name: 'Students', path: '/students', icon: Users, roles: ['admin', 'tutor'] },
    { name: 'Classes', path: '/classes', icon: BookOpen, roles: ['admin'] },
    { name: 'Subjects', path: '/subjects', icon: GraduationCap, roles: ['admin'] },
    { name: 'Assessments', path: '/assessments', icon: ClipboardList, roles: ['admin', 'tutor'] },
    { name: 'Analytics', path: '/analytics', icon: BarChart3, roles: ['admin', 'tutor', 'viewer'] },
    { name: 'Messages', path: '/messages', icon: MessageSquare, roles: ['admin', 'tutor'] },
    { name: 'Settings', path: '/settings', icon: Settings, roles: ['admin'] },
  ];

  const filteredNavigation = navigation.filter((item) =>
    item.roles.includes(currentUser?.role || '')
  );

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="flex items-center justify-center h-16 bg-primary-600 text-white">
          <GraduationCap className="w-8 h-8 mr-2" />
          <span className="text-xl font-bold">ASAS</span>
        </div>

        <nav className="mt-6">
          {filteredNavigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-6 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-600 border-r-4 border-primary-600' : ''
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t border-gray-200">
          <div className="mb-3">
            <p className="text-sm font-medium text-gray-900">{currentUser?.fullName}</p>
            <p className="text-xs text-gray-500 capitalize">{currentUser?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-semibold text-gray-900">
              {navigation.find((item) => item.path === location.pathname)?.name || 'ASAS'}
            </h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
