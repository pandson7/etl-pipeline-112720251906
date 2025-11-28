import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'https://qf1p0pl4ji.execute-api.us-east-1.amazonaws.com/prod';

interface Job {
  jobId: string;
  fileName: string;
  fileSize: number;
  uploadTimestamp: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  glueJobId?: string;
  startTime?: string;
  endTime?: string;
  errorMessage?: string;
  recordCount?: number;
}

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs`);
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file.name.endsWith('.parquet')) {
      setSelectedFile(file);
    } else {
      alert('Please select a Parquet file (.parquet)');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const uploadFile = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Get presigned URL
      const uploadResponse = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedFile.name,
          fileSize: selectedFile.size
        })
      });

      const { jobId, uploadUrl } = await uploadResponse.json();

      // Upload file to S3
      await fetch(uploadUrl, {
        method: 'PUT',
        body: selectedFile,
        headers: { 'Content-Type': 'application/octet-stream' }
      });

      // Trigger ETL job
      await fetch(`${API_BASE_URL}/trigger`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      });

      setSelectedFile(null);
      fetchJobs();
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file');
    } finally {
      setUploading(false);
    }
  };

  const downloadResult = async (jobId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/download`);
      const { downloadUrl } = await response.json();
      window.open(downloadUrl, '_blank');
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Error downloading file');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#4CAF50';
      case 'RUNNING': return '#FF9800';
      case 'FAILED': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>ETL Pipeline - Parquet to JSON</h1>
        
        {/* File Upload Section */}
        <div className="upload-section">
          <div 
            className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {selectedFile ? (
              <div className="file-selected">
                <p><strong>Selected:</strong> {selectedFile.name}</p>
                <p><strong>Size:</strong> {formatFileSize(selectedFile.size)}</p>
                <button 
                  onClick={uploadFile} 
                  disabled={uploading}
                  className="upload-btn"
                >
                  {uploading ? 'Uploading...' : 'Upload & Process'}
                </button>
                <button 
                  onClick={() => setSelectedFile(null)}
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="drop-message">
                <p>Drag & drop a Parquet file here, or</p>
                <input
                  type="file"
                  accept=".parquet"
                  onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                  style={{ display: 'none' }}
                  id="file-input"
                />
                <label htmlFor="file-input" className="file-input-label">
                  Choose File
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Jobs List */}
        <div className="jobs-section">
          <h2>Processing Jobs</h2>
          {jobs.length === 0 ? (
            <p>No jobs found. Upload a Parquet file to get started.</p>
          ) : (
            <div className="jobs-list">
              {jobs.map((job) => (
                <div key={job.jobId} className="job-card">
                  <div className="job-header">
                    <h3>{job.fileName}</h3>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(job.status) }}
                    >
                      {job.status}
                    </span>
                  </div>
                  
                  <div className="job-details">
                    <p><strong>Job ID:</strong> {job.jobId}</p>
                    <p><strong>File Size:</strong> {formatFileSize(job.fileSize)}</p>
                    <p><strong>Uploaded:</strong> {formatDate(job.uploadTimestamp)}</p>
                    
                    {job.startTime && (
                      <p><strong>Started:</strong> {formatDate(job.startTime)}</p>
                    )}
                    
                    {job.endTime && (
                      <p><strong>Completed:</strong> {formatDate(job.endTime)}</p>
                    )}
                    
                    {job.recordCount && (
                      <p><strong>Records:</strong> {job.recordCount.toLocaleString()}</p>
                    )}
                    
                    {job.errorMessage && (
                      <p className="error-message"><strong>Error:</strong> {job.errorMessage}</p>
                    )}
                  </div>
                  
                  {job.status === 'COMPLETED' && (
                    <button 
                      onClick={() => downloadResult(job.jobId)}
                      className="download-btn"
                    >
                      Download JSON
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
