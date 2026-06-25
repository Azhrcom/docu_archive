import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, Scan, Clock, TrendingUp, Upload, Search, 
  PenTool, GitBranch, Users, CheckCircle, AlertCircle,
  ArrowUp, ArrowDown, Calendar, Tag, FolderOpen
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_documents: 0,
    by_type: {},
    by_status: {},
    total_size: 0
  });
  const [recentDocuments, setRecentDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, docsRes] = await Promise.all([
        axios.get('http://localhost:8000/api/documents/statistics/'),
        axios.get('http://localhost:8000/api/documents/')
      ]);
      
      setStats(statsRes.data);
      setRecentDocuments(docsRes.data.documents?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { 
      title: 'Total Documents', 
      value: stats.total_documents || 0, 
      icon: FileText, 
      color: 'blue',
      change: '+12%',
      changeType: 'up'
    },
    { 
      title: 'Scans Today', 
      value: stats.by_status?.INDEXED || 0, 
      icon: Scan, 
      color: 'purple',
      change: '+8%',
      changeType: 'up'
    },
    { 
      title: 'Pending Review', 
      value: stats.by_status?.PENDING || 0, 
      icon: Clock, 
      color: 'orange',
      change: '-3%',
      changeType: 'down'
    },
    { 
      title: 'Signed Documents', 
      value: stats.by_status?.SIGNED || 0, 
      icon: CheckCircle, 
      color: 'green',
      change: '+5%',
      changeType: 'up'
    },
  ];

  const quickActions = [
    { title: 'Upload Document', icon: Upload, color: 'blue', path: '/upload' },
    { title: 'Scan Document', icon: Scan, color: 'purple', path: '/scanner' },
    { title: 'Smart Search', icon: Search, color: 'green', path: '/search' },
    { title: 'Sign Document', icon: PenTool, color: 'orange', path: '/signatures' },
    { title: 'Workflows', icon: GitBranch, color: 'indigo', path: '/workflows' },
    { title: 'Manage Tags', icon: Tag, color: 'pink', path: '/documents' },
  ];

  const getStatusColor = (status) => {
    const colors = {
      DRAFT: 'bg-gray-100 text-gray-700',
      PENDING: 'bg-yellow-100 text-yellow-700',
      PROCESSING: 'bg-blue-100 text-blue-700',
      INDEXED: 'bg-green-100 text-green-700',
      REVIEW: 'bg-purple-100 text-purple-700',
      APPROVED: 'bg-emerald-100 text-emerald-700',
      REJECTED: 'bg-red-100 text-red-700',
      SIGNED: 'bg-indigo-100 text-indigo-700',
      ARCHIVED: 'bg-gray-100 text-gray-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome to DocArchive</h1>
            <p className="text-blue-100">Your professional document management system</p>
            <div className="flex items-center gap-4 mt-4">
              <span className="flex items-center text-sm bg-white/20 px-3 py-1 rounded-full">
                <Users className="w-4 h-4 mr-2" />
                Active Users: 1
              </span>
              <span className="flex items-center text-sm bg-white/20 px-3 py-1 rounded-full">
                <FolderOpen className="w-4 h-4 mr-2" />
                Total Documents: {stats.total_documents || 0}
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => navigate('/upload')}
              className="px-6 py-2 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-all flex items-center"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Now
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-full bg-${stat.color}-50 dark:bg-${stat.color}-900/30 flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
              </div>
            </div>
            <div className="mt-3 flex items-center text-sm">
              {stat.changeType === 'up' ? (
                <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <ArrowDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`font-medium ${stat.changeType === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                {stat.change}
              </span>
              <span className="text-gray-500 dark:text-gray-400 ml-2">from last month</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map((action, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => navigate(action.path)}
              className={`p-4 bg-${action.color}-50 dark:bg-${action.color}-900/30 rounded-xl hover:bg-${action.color}-100 dark:hover:bg-${action.color}-900/50 transition-all group`}
            >
              <action.icon className={`w-8 h-8 mx-auto mb-2 text-${action.color}-600 dark:text-${action.color}-400 group-hover:scale-110 transition-transform`} />
              <span className={`text-sm font-medium text-${action.color}-600 dark:text-${action.color}-400`}>
                {action.title}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recent Documents & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Documents</h3>
            <button 
              onClick={() => navigate('/documents')}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700"
            >
              View All →
            </button>
          </div>
          
          {recentDocuments.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No documents yet</p>
              <button 
                onClick={() => navigate('/upload')}
                className="mt-2 text-sm text-blue-600 hover:text-blue-700"
              >
                Upload your first document
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-all cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{doc.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500 dark:text-gray-400">{doc.document_number}</span>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(doc.status)}`}>
                          {doc.status || 'DRAFT'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(doc.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Document Statistics */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Document Statistics</h3>
          
          <div className="space-y-4">
            {/* Document Types */}
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">By Type</p>
              <div className="space-y-2">
                {Object.entries(stats.by_type || {}).slice(0, 5).map(([type, count]) => (
                  <div key={type} className="flex items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400 w-24">{type}</span>
                    <div className="flex-1 mx-2">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                          style={{ width: `${(count / (stats.total_documents || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Document Status */}
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">By Status</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(stats.by_status || {}).slice(0, 4).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(status)}`}>
                      {status}
                    </span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total Size */}
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Total Storage Used</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {stats.total_size ? (stats.total_size / (1024 * 1024)).toFixed(2) : '0'} MB
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
