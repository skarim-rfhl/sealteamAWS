import React, { useState, useEffect } from 'react';
import {
  CodeBracketIcon,
  ClockIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlusIcon,
  TrashIcon,
  EyeIcon
} from "@heroicons/react/24/outline";

export default function VersionControl() {
  const [gitInfo, setGitInfo] = useState(null);
  const [branches, setBranches] = useState([]);
  const [commitHistory, setCommitHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [diff, setDiff] = useState('');
  const [showDiff, setShowDiff] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchGitInfo(),
          fetchBranches(),
          fetchCommitHistory()
        ]);
      } catch (error) {
        console.error('Failed to load git data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const fetchGitInfo = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/git/info');
      const result = await response.json();
      if (result.success) {
        setGitInfo(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch git info:', error);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/git/branches');
      const result = await response.json();
      if (result.success) {
        setBranches(result.data.branches);
      }
    } catch (error) {
      console.error('Failed to fetch branches:', error);
    }
  };

  const fetchCommitHistory = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/git/history?limit=10');
      const result = await response.json();
      if (result.success) {
        // Convert date strings to Date objects
        const commits = result.data.commits.map(commit => ({
          ...commit,
          date: new Date(commit.date)
        }));
        setCommitHistory(commits);
      }
    } catch (error) {
      console.error('Failed to fetch commit history:', error);
    }
  };

  const handleStageFile = async (file) => {
    try {
      const response = await fetch('http://localhost:3001/api/git/stage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files: [file] })
      });
      
      if (response.ok) {
        fetchGitInfo(); // Refresh status
      }
    } catch (error) {
      console.error('Failed to stage file:', error);
    }
  };

  const handleCommit = async () => {
    if (!commitMessage.trim()) return;

    try {
      const response = await fetch('http://localhost:3001/api/git/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: commitMessage,
          files: selectedFiles 
        })
      });
      
      const result = await response.json();
      if (result.success) {
        setCommitMessage('');
        setSelectedFiles([]);
        fetchGitInfo();
        fetchCommitHistory();
      }
    } catch (error) {
      console.error('Failed to commit:', error);
    }
  };

  const handleCreateBackup = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/git/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          backupName: `backup-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`
        })
      });
      
      const result = await response.json();
      if (result.success) {
        fetchBranches();
        alert(result.message);
      }
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  };

  const handleViewDiff = async (file) => {
    try {
      const response = await fetch(`http://localhost:3001/api/git/diff/${encodeURIComponent(file)}`);
      const result = await response.json();
      if (result.success) {
        setSelectedFile(file);
        setDiff(result.data.diff);
        setShowDiff(true);
      }
    } catch (error) {
      console.error('Failed to fetch diff:', error);
    }
  };

  const handleResetFile = async (file) => {
    if (!confirm(`Are you sure you want to reset changes to ${file}?`)) return;

    try {
      const response = await fetch('http://localhost:3001/api/git/discard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files: [file] })
      });
      
      if (response.ok) {
        fetchGitInfo();
      }
    } catch (error) {
      console.error('Failed to reset file:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'M': return <CheckCircleIcon className="w-4 h-4 text-yellow-500" />;
      case 'A': return <PlusIcon className="w-4 h-4 text-green-500" />;
      case 'D': return <TrashIcon className="w-4 h-4 text-red-500" />;
      case '?': return <ExclamationTriangleIcon className="w-4 h-4 text-blue-500" />;
      default: return <DocumentTextIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'M': return 'bg-yellow-100 text-yellow-800';
      case 'A': return 'bg-green-100 text-green-800';
      case 'D': return 'bg-red-100 text-red-800';
      case '?': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <ArrowPathIcon className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Loading Git information...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Version Control</h1>
          <p className="text-gray-600">Git integration and change tracking</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleCreateBackup}
            className="cms-button-primary flex items-center"
          >
            <CodeBracketIcon className="w-4 h-4 mr-2" />
            Create Backup
          </button>
          <button
            onClick={() => {
              fetchGitInfo();
              fetchBranches();
              fetchCommitHistory();
            }}
            className="cms-button-secondary flex items-center"
          >
            <ArrowPathIcon className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Repository Status */}
      {gitInfo && (
        <div className="cms-card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <CheckCircleIcon className="w-5 h-5 mr-2 text-green-500" />
            Repository Status
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{gitInfo.currentBranch}</div>
              <div className="text-sm text-gray-600">Current Branch</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{gitInfo.totalChanges}</div>
              <div className="text-sm text-gray-600">Uncommitted Changes</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {gitInfo.lastCommit ? gitInfo.lastCommit.hash.slice(0, 7) : 'N/A'}
              </div>
              <div className="text-sm text-gray-600">Latest Commit</div>
            </div>
          </div>

          {/* Changes List */}
          {gitInfo.changes && gitInfo.changes.length > 0 && (
            <div>
              <h3 className="text-md font-semibold mb-3">Uncommitted Changes</h3>
              <div className="space-y-2">
                {gitInfo.changes.map((change, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(change.status)}
                      <span className="font-mono text-sm">{change.file}</span>
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(change.status)}`}>
                        {change.type}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewDiff(change.file)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleStageFile(change.file)}
                        className="text-green-600 hover:text-green-800 text-sm"
                      >
                        Stage
                      </button>
                      <button
                        onClick={() => handleResetFile(change.file)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Commit Section */}
      <div className="cms-card p-6">
        <h2 className="text-lg font-semibold mb-4">Commit Changes</h2>
        
        <div className="space-y-4">
          <div>
            <label className="cms-label">Commit Message</label>
            <textarea
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Enter commit message..."
              className="cms-input h-20 resize-none"
            />
          </div>
          
          <div className="flex justify-end">
            <button
              onClick={handleCommit}
              disabled={!commitMessage.trim()}
              className="cms-button-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Commit Changes
            </button>
          </div>
        </div>
      </div>

      {/* Recent Commits */}
      <div className="cms-card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <ClockIcon className="w-5 h-5 mr-2 text-blue-500" />
          Recent Commits
        </h2>
        
        <div className="space-y-3">
          {commitHistory.map((commit, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-xs font-mono text-blue-600">
                    {commit.hash.slice(0, 4)}
                  </span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900">{commit.message}</div>
                <div className="text-xs text-gray-500">
                  {commit.author} • {commit.date.toLocaleDateString()} {commit.date.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Branches */}
      <div className="cms-card p-6">
        <h2 className="text-lg font-semibold mb-4">Branches</h2>
        
        <div className="space-y-2">
          {branches.map((branch, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                {branch.current && <CheckCircleIcon className="w-4 h-4 text-green-500" />}
                <span className="font-mono text-sm">{branch.name}</span>
                {branch.remote && <span className="text-xs text-gray-500">(remote)</span>}
              </div>
              {!branch.current && (
                <button className="text-blue-600 hover:text-blue-800 text-sm">
                  Switch
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Diff Modal */}
      {showDiff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl max-h-96 w-full m-4 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">Diff: {selectedFile}</h3>
              <button
                onClick={() => setShowDiff(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4 overflow-auto max-h-80">
              <pre className="text-sm bg-gray-100 p-4 rounded whitespace-pre-wrap font-mono">
                {diff || 'No changes to display'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
