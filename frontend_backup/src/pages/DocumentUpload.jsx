import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, Check, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from 'axios';

const DocumentUpload = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [documentData, setDocumentData] = useState({
    title: '',
    description: '',
    document_type: 'OTHER',
    priority: 'MEDIUM',
  });

  const onDrop = useCallback((acceptedFiles) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'pending',
      progress: 0,
      id: Date.now() + Math.random()
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.jpeg', '.jpg', '.png', '.tiff'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 10485760 // 10MB
  });

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select files to upload');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const totalFiles = files.length;
    let completed = 0;

    for (const fileData of files) {
      const formData = new FormData();
      formData.append('file', fileData.file);
      formData.append('title', documentData.title || fileData.name);
      formData.append('description', documentData.description);
      formData.append('document_type', documentData.document_type);
      formData.append('priority', documentData.priority);

      try {
        const response = await axios.post('http://localhost:8000/api/upload/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setFiles(prev => prev.map(f =>
              f.id === fileData.id ? { ...f, progress } : f
            ));
          }
        });

        completed++;
        setUploadProgress(Math.round((completed / totalFiles) * 100));
        toast.success(`Uploaded: ${fileData.name}`);
        
        setFiles(prev => prev.map(f =>
          f.id === fileData.id ? { ...f, status: 'success' } : f
        ));
      } catch (error) {
        setFiles(prev => prev.map(f =>
          f.id === fileData.id ? { ...f, status: 'error' } : f
        ));
        toast.error(`Failed: ${fileData.name}`);
      }
    }

    setUploading(false);
    setTimeout(() => {
      setFiles([]);
      setUploadProgress(0);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Upload Documents</h1>
        <p className="text-gray-500 dark:text-gray-400">Upload single or multiple documents</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Area */}
        <div className="lg:col-span-2">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className={`w-16 h-16 mx-auto mb-4 ${
              isDragActive ? 'text-blue-500' : 'text-gray-400'
            }`} />
            <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">or click to browse files</p>
            <div className="flex justify-center gap-2 mt-4">
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs">PDF</span>
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs">JPG</span>
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs">PNG</span>
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs">DOC</span>
            </div>
            <p className="text-xs text-gray-400 mt-2">Maximum file size: 10MB</p>
          </div>
        </div>

        {/* Document Details */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Document Details</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title
              </label>
              <input
                type="text"
                value={documentData.title}
                onChange={(e) => setDocumentData({...documentData, title: e.target.value})}
                placeholder="Enter document title"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description
              </label>
              <textarea
                value={documentData.description}
                onChange={(e) => setDocumentData({...documentData, description: e.target.value})}
                placeholder="Enter description"
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Document Type
              </label>
              <select
                value={documentData.document_type}
                onChange={(e) => setDocumentData({...documentData, document_type: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="INVOICE">Invoice</option>
                <option value="CONTRACT">Contract</option>
                <option value="REPORT">Report</option>
                <option value="LETTER">Letter</option>
                <option value="FORM">Form</option>
                <option value="PRESENTATION">Presentation</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Priority
              </label>
              <select
                value={documentData.priority}
                onChange={(e) => setDocumentData({...documentData, priority: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Selected Files ({files.length})
          </h3>
          
          <div className="space-y-3">
            {files.map((fileData) => (
              <motion.div
                key={fileData.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3 flex-1">
                  <File className="w-5 h-5 text-blue-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {fileData.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {(fileData.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  {fileData.status === 'pending' && (
                    <div className="w-24 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full">
                      <div className="h-full bg-blue-500 rounded-full transition-all" 
                           style={{ width: `${fileData.progress || 0}%` }} />
                    </div>
                  )}
                  
                  {fileData.status === 'success' && (
                    <Check className="w-5 h-5 text-green-500" />
                  )}
                  
                  {fileData.status === 'error' && (
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  )}
                  
                  {!uploading && fileData.status === 'pending' && (
                    <button
                      onClick={() => removeFile(fileData.id)}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="mt-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-2.5 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Uploading... {uploadProgress}% complete
              </p>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-4 w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center justify-center"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 mr-2" />
                Upload {files.length} File{files.length > 1 ? 's' : ''}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default DocumentUpload;
