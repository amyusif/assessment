import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Class, Message } from '../types';
import { getClasses, getClassesByTutor } from '../services/classService';
import { getStudentsByClass } from '../services/studentService';
import { getGuardiansByClass, sendMessage, getMessageHistory } from '../services/messageService';
import { Send, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

const Messages: React.FC = () => {
  const { currentUser } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [message, setMessage] = useState('');
  const [messageHistory, setMessageHistory] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, [currentUser]);

  useEffect(() => {
    if (selectedClassId) {
      fetchMessageHistory();
    }
  }, [selectedClassId]);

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

  const fetchMessageHistory = async () => {
    if (!currentUser || !selectedClassId) return;
    setLoading(true);
    try {
      const history = await getMessageHistory(currentUser.schoolId, selectedClassId);
      setMessageHistory(history);
    } catch (error) {
      console.error('Error fetching message history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedClassId || !message.trim()) return;

    setSending(true);
    try {
      const students = await getStudentsByClass(currentUser.schoolId, selectedClassId);
      const guardians = await getGuardiansByClass(
        currentUser.schoolId,
        students.map((s) => s.id)
      );

      await sendMessage(
        currentUser.schoolId,
        selectedClassId,
        message,
        currentUser.uid,
        guardians.map((g) => g.id)
      );

      setMessage('');
      await fetchMessageHistory();
      alert('Message sent successfully!');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4">Send Broadcast Message</h3>
          <form onSubmit={handleSendMessage}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Class
              </label>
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
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="input"
                rows={5}
                placeholder="Type your message to all guardians of this class..."
                required
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="btn btn-primary"
            >
              <Send className="w-5 h-5 mr-2" />
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Message History</h3>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            </div>
          ) : messageHistory.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No messages sent yet</p>
          ) : (
            <div className="space-y-4">
              {messageHistory.map((msg) => (
                <div key={msg.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center">
                      <MessageSquare className="w-5 h-5 text-primary-600 mr-2" />
                      <span className="font-medium text-gray-900">
                        Sent to {msg.sentTo.length} guardians
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {format(msg.sentAt, 'PPp')}
                    </span>
                  </div>
                  <p className="text-gray-700">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card h-fit">
        <h3 className="text-lg font-semibold mb-4">Quick Tips</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="font-medium text-blue-900 mb-1">Be Professional</p>
            <p>Keep messages clear, concise, and professional.</p>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <p className="font-medium text-green-900 mb-1">Include Details</p>
            <p>Provide specific information about assessments or student progress.</p>
          </div>
          <div className="bg-orange-50 p-3 rounded-lg">
            <p className="font-medium text-orange-900 mb-1">Timely Communication</p>
            <p>Send updates regularly to keep guardians informed.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
