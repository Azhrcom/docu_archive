import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { TrendingUp, Download, Filter, Calendar } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Analytics = () => {
  const [stats, setStats] = useState({
    total_documents: 0,
    by_type: {},
    by_status: {}
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/documents/statistics/');
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const typeData = {
    labels: Object.keys(stats.by_type),
    datasets: [
      {
        data: Object.values(stats.by_type),
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(251, 146, 60, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(251, 191, 36, 0.8)',
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const statusData = {
    labels: Object.keys(stats.by_status),
    datasets: [
      {
        label: 'Documents by Status',
        data: Object.values(stats.by_status),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(251, 146, 60, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(168, 85, 247, 0.8)',
        ],
        borderColor: '#fff',
        borderWidth: 2,
      },
    ],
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400">Document statistics and insights</p>
        </div>
        <div className="flex gap-3">
          <select className="px-4 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Documents</h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stats.total_documents || 0}</p>
          <div className="mt-2 flex items-center text-sm text-green-500">
            <TrendingUp className="w-4 h-4 mr-1" />
            <span>+12% from last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Document Types</h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
            {Object.keys(stats.by_type).length || 0}
          </p>
          <div className="mt-2 flex items-center text-sm text-blue-500">
            <span>Unique types</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Status Distribution</h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
            {Object.keys(stats.by_status).length || 0}
          </p>
          <div className="mt-2 flex items-center text-sm text-purple-500">
            <span>Active statuses</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Documents by Type</h3>
          <div className="h-80 flex items-center justify-center">
            {Object.keys(stats.by_type).length > 0 ? (
              <Pie data={typeData} options={{ responsive: true, maintainAspectRatio: false }} />
            ) : (
              <p className="text-gray-500 dark:text-gray-400">No data available</p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Documents by Status</h3>
          <div className="h-80 flex items-center justify-center">
            {Object.keys(stats.by_status).length > 0 ? (
              <Bar data={statusData} options={{ responsive: true, maintainAspectRatio: false }} />
            ) : (
              <p className="text-gray-500 dark:text-gray-400">No data available</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Insights</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400">Most Common Type</p>
            <p className="text-lg font-bold text-blue-700 dark:text-blue-300 mt-1">
              {Object.entries(stats.by_type).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
            <p className="text-sm text-green-600 dark:text-green-400">Most Common Status</p>
            <p className="text-lg font-bold text-green-700 dark:text-green-300 mt-1">
              {Object.entries(stats.by_status).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}
            </p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg">
            <p className="text-sm text-purple-600 dark:text-purple-400">Total Size</p>
            <p className="text-lg font-bold text-purple-700 dark:text-purple-300 mt-1">
              {stats.total_size ? (stats.total_size / (1024 * 1024)).toFixed(1) : '0'} MB
            </p>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900/30 p-4 rounded-lg">
            <p className="text-sm text-orange-600 dark:text-orange-400">Growth Rate</p>
            <p className="text-lg font-bold text-orange-700 dark:text-orange-300 mt-1">+12%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
