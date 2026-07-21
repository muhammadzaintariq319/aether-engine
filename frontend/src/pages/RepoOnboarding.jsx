// Developed by Lead Full-Stack AI Engineer

import React, { useState, useEffect } from 'react';
import { GitBranch, Link as LinkIcon, CheckCircle, Loader, Trash2, Folder, File, ChevronDown, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const RepoOnboarding = () => {
  const [repos, setRepos] = useState([]);
  const [newRepoUrl, setNewRepoUrl] = useState('');
  const [newRepoName, setNewRepoName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // State for file explorers
  const [expandedRepoId, setExpandedRepoId] = useState(null);
  const [fileTrees, setFileTrees] = useState({});
  const [loadingTrees, setLoadingTrees] = useState({});

  useEffect(() => {
    fetchRepos();
  }, []);

  const fetchRepos = async () => {
    try {
      const res = await axios.get('/api/v1/repos');
      if (res.status === 200) {
        setRepos(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch repos", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError('');
    
    try {
      const res = await axios.post('/api/v1/repos/connect', { url: newRepoUrl, name: newRepoName });
      if (res.status === 200 || res.status === 201) {
        setRepos(prev => [...prev, res.data]);
        setNewRepoUrl('');
        setNewRepoName('');
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.detail) {
        setError(typeof err.response.data.detail === 'string' ? err.response.data.detail : JSON.stringify(err.response.data.detail));
      } else if (err.message === 'Network Error') {
        setError('Network Error: Please ensure the backend server is running on port 8000.');
      } else {
        setError('An error occurred while connecting repository: ' + (err.message || 'Unknown error'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async (repoId) => {
    if (!window.confirm("Are you sure you want to disconnect this repository?")) return;
    try {
      await axios.delete(`/api/v1/repos/${repoId}`);
      setRepos(prev => prev.filter(r => r.id !== repoId));
      if (expandedRepoId === repoId) setExpandedRepoId(null);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        // Repository already deleted on the backend, just clear it from the UI
        setRepos(prev => prev.filter(r => r.id !== repoId));
        if (expandedRepoId === repoId) setExpandedRepoId(null);
      } else {
        console.error("Failed to disconnect repo", err);
        alert("Failed to disconnect repository");
      }
    }
  };

  const toggleFileExplorer = async (repoId) => {
    if (expandedRepoId === repoId) {
      setExpandedRepoId(null);
      return;
    }
    
    setExpandedRepoId(repoId);
    
    if (!fileTrees[repoId]) {
      setLoadingTrees(prev => ({ ...prev, [repoId]: true }));
      try {
        const res = await axios.get(`/api/v1/repos/${repoId}/tree`);
        if (res.status === 200) {
          setFileTrees(prev => ({ ...prev, [repoId]: res.data.tree }));
        }
      } catch (err) {
        console.error("Failed to fetch repo tree", err);
      } finally {
        setLoadingTrees(prev => ({ ...prev, [repoId]: false }));
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <GitBranch className="text-primary" />
          Repository Onboarding
        </h2>
        <p className="text-gray-400 mt-1">Connect GitHub or GitLab repositories to allow Aether Engine to monitor and fix bugs automatically.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Connect New Repo Form */}
        <div className="bg-surface p-6 rounded-xl border border-gray-800 h-fit">
          <h3 className="text-lg font-semibold text-white mb-4">Connect New Repository</h3>
          {error && <div className="bg-error/10 text-error p-3 rounded-md mb-4 text-sm border border-error/20">{error}</div>}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Repository Name</label>
              <input
                type="text"
                value={newRepoName}
                onChange={(e) => setNewRepoName(e.target.value)}
                placeholder="e.g. acme-corp/frontend"
                className="w-full bg-background border border-gray-700 rounded-md px-4 py-2 text-gray-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Repository URL</label>
              <input
                type="url"
                value={newRepoUrl}
                onChange={(e) => setNewRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full bg-background border border-gray-700 rounded-md px-4 py-2 text-gray-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex justify-center items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-md transition-colors mt-2 ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
            >
              {isLoading ? <Loader className="w-4 h-4 animate-spin" /> : <LinkIcon className="w-4 h-4" />}
              {isLoading ? 'Connecting...' : 'Connect Repository'}
            </button>
          </form>
        </div>

        {/* Connected Repos List */}
        <div className="bg-surface p-6 rounded-xl border border-gray-800 flex flex-col h-[calc(100vh-12rem)]">
          <h3 className="text-lg font-semibold text-white mb-4">Connected Repositories</h3>
          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {repos.length === 0 ? (
              <p className="text-gray-500 italic text-sm">No repositories connected yet.</p>
            ) : (
              repos.map(repo => (
                <div key={repo.id} className="bg-background border border-gray-800 rounded-lg overflow-hidden transition-colors hover:border-gray-700">
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium text-gray-200">{repo.name}</h4>
                        <a href={repo.url} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline block mb-2">{repo.url}</a>
                        <div className="flex flex-wrap gap-2">
                          {repo.folder_count !== undefined && (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gray-800 text-gray-300 border border-gray-700">
                              <span>📁</span>
                              {repo.folder_count} Folders Scanned
                            </div>
                          )}
                          <div className="inline-flex items-center gap-1.5 text-success bg-success/10 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-success/20">
                            <CheckCircle className="w-3 h-3" />
                            Active
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={() => handleDisconnect(repo.id)}
                          className="flex items-center gap-1.5 bg-error/10 hover:bg-error hover:text-white text-error px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-error/20 hover:border-error"
                          title="Disconnect Repository"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Disconnect
                        </button>
                      </div>
                    </div>

                    <button 
                      onClick={() => toggleFileExplorer(repo.id)}
                      className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 mt-2 transition-colors w-full bg-gray-800/50 py-2 px-3 rounded border border-gray-800 hover:border-gray-700"
                    >
                      {expandedRepoId === repo.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      {expandedRepoId === repo.id ? "Hide Files" : "View Files"}
                    </button>
                  </div>

                  {/* File Explorer */}
                  {expandedRepoId === repo.id && (
                    <div className="bg-gray-900 border-t border-gray-800 p-3">
                      {loadingTrees[repo.id] ? (
                        <div className="flex items-center justify-center py-8 text-gray-500">
                          <Loader className="w-5 h-5 animate-spin mr-2" />
                          Loading file tree...
                        </div>
                      ) : (
                        <div className="max-h-64 overflow-y-auto custom-scrollbar pr-2">
                          {fileTrees[repo.id] && fileTrees[repo.id].length > 0 ? (
                            <ul className="space-y-1.5">
                              {fileTrees[repo.id].map((item, idx) => {
                                const depth = item.path.split('/').length - 1;
                                return (
                                  <li 
                                    key={item.sha || idx} 
                                    className="flex items-center text-sm py-1 hover:bg-gray-800 rounded px-2"
                                    style={{ paddingLeft: `${(depth * 1.5) + 0.5}rem` }}
                                  >
                                    {item.type === 'tree' ? (
                                      <Folder className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                                    ) : (
                                      <File className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                                    )}
                                    <span className={`truncate ${item.type === 'tree' ? 'text-gray-200 font-medium' : 'text-gray-400'}`}>
                                      {item.path.split('/').pop()}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          ) : (
                            <div className="text-center py-4 text-gray-500 text-sm">
                              No files found or unable to fetch tree.
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepoOnboarding;
