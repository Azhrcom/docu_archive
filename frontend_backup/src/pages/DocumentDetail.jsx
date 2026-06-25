import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Download, Edit, Trash2, Share2, 
  QrCode, Tag, Calendar, User, FileText, 
  Clock, AlertCircle, CheckCircle, XCircle,
  MessageCircle, GitBranch, Lock, Eye
} from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const DocumentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const fetchDocument = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/documents/${id}/`);
      setDocument(response.data);
    } catch (error) {
      toast.error('Failed to load document');
      navigate('/documents');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await axios.delete(`http://localhost:8000/api/documents/${id}/`);
        toast.success('Document deleted');
        navigate('/documents');
      } catch (error) {
        toast.error('Failed to delete document');
      }
    }
  };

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

  if (!document) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Document not found</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/documents')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{document.title}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-sm text-gray-500 dark:text-gray-400">{document.document_number}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(document.status)}`}>
                {document.status || 'DRAFT'}
              </span>
              <span className={`text-xs font-medium ${
                document.priority === 'URGENT' ? 'text-red-500' :
                document.priority === 'HIGH' ? 'text-orange-500' :
                document.priority === 'MEDIUM' ? 'text-blue-500' :
                'text-gray-500'
              }`}>
                {document.priority || 'MEDIUM'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <Download className="w-5 h-5 text-gray-500" />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <Share2 className="w-5 h-5 text-gray-500" />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <QrCode className="w-5 h-5 text-gray-500" />
          </button>
          <button 
            onClick={() => navigate(`/documents/${id}/edit`)}
            className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
          >
            <Edit className="w-5 h-5 text-blue-500" />
          </button>
          <button 
            onClick={handleDelete}
            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
          >
            <Trash2 className="w-5 h-5 text-red-500" />
          </button>
        </div>
      </div>

      {/* Document Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Document Date</p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {new Date(document.document_date).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-purple-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Uploaded By</p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {document.uploaded_by_username || 'Admin'}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Last Modified</p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {new Date(document.updated_at).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {['details', 'comments', 'versions', 'activity'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Description</h4>
                <p className="text-gray-700 dark:text-gray-300">
                  {document.description || 'No description provided'}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Document Type</h4>
                  <p className="text-gray-700 dark:text-gray-300">{document.document_type || 'OTHER'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">File Size</h4>
                  <p className="text-gray-700 dark:text-gray-300">{document.file_size_display || '0 KB'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">File Extension</h4>
                  <p className="text-gray-700 dark:text-gray-300">{document.file_extension || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">QR Code</h4>
                  <p className="text-gray-700 dark:text-gray-300">{document.qr_code || 'N/A'}</p>
                </div>
              </div>

              {document.extracted_text && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Extracted Text</h4>
                  <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg max-h-40 overflow-y-auto">
                    <p className="text-sm text-gray-600 dark:text-gray-300">{document.extracted_text}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Comments will appear here</p>
              <button className="mt-3 text-sm text-blue-600 hover:text-blue-700">
                Add Comment
              </button>
            </div>
          )}

          {activeTab === 'versions' && (
            <div className="text-center py-8">
              <GitBranch className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Version history will appear here</p>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Activity log will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentDetail;
