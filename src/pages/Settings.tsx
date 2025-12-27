import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { GradeScale } from '../types';
import { defaultGradingScale } from '../utils/calculations';
import { Save } from 'lucide-react';

const Settings: React.FC = () => {
  const { currentUser } = useAuth();
  const [gradingScale, setGradingScale] = useState<GradeScale[]>(defaultGradingScale);
  const [academicYear, setAcademicYear] = useState(new Date().getFullYear().toString());

  const handleSave = async () => {
    // In production, this would save to Firestore
    alert('Settings saved successfully!');
  };

  const handleGradeChange = (index: number, field: keyof GradeScale, value: string | number) => {
    const newScale = [...gradingScale];
    newScale[index] = { ...newScale[index], [field]: value };
    setGradingScale(newScale);
  };

  return (
    <div className="max-w-4xl">
      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4">Academic Settings</h3>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Academic Year
          </label>
          <input
            type="text"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="input max-w-xs"
            placeholder="e.g., 2024"
          />
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4">Grading Scale Configuration</h3>
        <p className="text-sm text-gray-600 mb-4">
          Define the grading scale used for evaluating student performance.
        </p>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Grade</th>
                <th>Min %</th>
                <th>Max %</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {gradingScale.map((scale, index) => (
                <tr key={index}>
                  <td>
                    <input
                      type="text"
                      value={scale.grade}
                      onChange={(e) => handleGradeChange(index, 'grade', e.target.value)}
                      className="input w-16"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={scale.minPercentage}
                      onChange={(e) => handleGradeChange(index, 'minPercentage', Number(e.target.value))}
                      className="input w-20"
                      min="0"
                      max="100"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={scale.maxPercentage}
                      onChange={(e) => handleGradeChange(index, 'maxPercentage', Number(e.target.value))}
                      className="input w-20"
                      min="0"
                      max="100"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      value={scale.description}
                      onChange={(e) => handleGradeChange(index, 'description', e.target.value)}
                      className="input"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              value={currentUser?.fullName || ''}
              className="input"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={currentUser?.email || ''}
              className="input"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <input
              type="text"
              value={currentUser?.role || ''}
              className="input capitalize"
              disabled
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={handleSave} className="btn btn-primary">
          <Save className="w-5 h-5 mr-2" />
          Save Settings
        </button>
      </div>
    </div>
  );
};

export default Settings;
