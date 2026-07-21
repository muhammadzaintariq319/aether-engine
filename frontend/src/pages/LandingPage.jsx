import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, LayoutDashboard, FolderGit2, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 flex flex-col font-sans">
      {/* Navigation */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-white font-bold text-xl">
            <Terminal className="text-blue-500" />
            Aether Engine
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">Log In</Link>
            <Link to="/signup" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Sign Up</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 mt-10">
        <h1 className="text-5xl md:text-6xl font-extrabold text-white max-w-4xl leading-tight mb-6 tracking-tight">
          Streamline Your Debugging & <br className="hidden md:block" />
          <span className="text-blue-500">Bug Management Pipeline.</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-3xl mb-12 leading-relaxed">
          Aether Engine provides intelligent Root Cause Analysis (RCA) for crash logs and a centralized command center to manage your entire software quality workflow.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link 
            to={isAuthenticated ? "/dashboard" : "/login"} 
            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center"
          >
            {isAuthenticated ? "Go to Dashboard" : "Sign In to Dashboard"}
          </Link>
          <Link 
            to={isAuthenticated ? "/rca" : "/login"} 
            className="bg-transparent border-2 border-gray-700 hover:border-gray-500 hover:bg-gray-800 text-gray-300 px-8 py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center"
          >
            Run Diagnostics
          </Link>
        </div>
      </main>

      {/* Key Features Section */}
      <section className="bg-gray-900/30 py-24 border-y border-gray-800/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl hover:border-gray-700 transition-colors">
              <div className="w-14 h-14 bg-blue-900/30 rounded-xl flex items-center justify-center mb-6 border border-blue-800/50">
                <Activity className="text-blue-400" size={28} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">AI-Powered RCA Diagnostic</h3>
              <p className="text-gray-400 leading-relaxed">
                Paste your crash logs or stack traces to instantly identify root causes and get actionable remediation steps.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl hover:border-gray-700 transition-colors">
              <div className="w-14 h-14 bg-indigo-900/30 rounded-xl flex items-center justify-center mb-6 border border-indigo-800/50">
                <LayoutDashboard className="text-indigo-400" size={28} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Active Pipeline Command Center</h3>
              <p className="text-gray-400 leading-relaxed">
                Manage your bug lifecycle with our interactive drag-and-drop Kanban board, tracking tickets from Triage to Resolution.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl hover:border-gray-700 transition-colors">
              <div className="w-14 h-14 bg-emerald-900/30 rounded-xl flex items-center justify-center mb-6 border border-emerald-800/50">
                <FolderGit2 className="text-emerald-400" size={28} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Repository Management</h3>
              <p className="text-gray-400 leading-relaxed">
                Easily connect and organize your active repositories in one unified workspace.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center mt-auto bg-gray-950">
        <p className="text-sm text-gray-500 font-medium">
          © 2026 Aether Engine. Designed by Muhammad Zain Tariq.
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
