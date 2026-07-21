// Developed by Lead Full-Stack AI Engineer
import React, { useState } from 'react';
import { AlertCircle, FileSearch, ShieldCheck, RefreshCw } from 'lucide-react';

const RcaDiagnostic = () => {
  const [errorLog, setErrorLog] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState(null);

  const handleRunDiagnostics = () => {
    if (!errorLog.trim()) return;
    
    setIsAnalyzing(true);
    setDiagnosticResult(null);

    // Simulate 3 seconds network request
    setTimeout(() => {
      setDiagnosticResult({
        identifiedIssue: "Unhandled Promise Rejection in authMiddleware",
        rootCause: "The application is attempting to access req.user.id before verifying if the user object actually exists in the request context.",
        suggestedRemediation: "Implement optional chaining req.user?.id or add an explicit null check before data access."
      });
      setIsAnalyzing(false);
    }, 3000);
  };

  const handleClear = () => {
    setErrorLog('');
    setDiagnosticResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white pb-12">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <FileSearch className="text-blue-500" size={32} />
            Root Cause Analysis (RCA) Diagnostic
          </h1>
          <p className="text-gray-400">
            Paste your error logs or crash reports below for AI-driven analysis.
          </p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Error Log Input
          </label>
          <textarea
            value={errorLog}
            onChange={(e) => setErrorLog(e.target.value)}
            placeholder="Paste stack trace or error log here..."
            className="bg-gray-800 border border-gray-700 rounded-lg p-4 font-mono w-full h-48 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-200 resize-y transition-all"
          />
          
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleRunDiagnostics}
              disabled={isAnalyzing || !errorLog.trim()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="animate-spin" size={18} />
                  Analyzing logs...
                </>
              ) : (
                'Run Diagnostics'
              )}
            </button>
          </div>
        </div>

        {diagnosticResult && (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 shadow-2xl transition-all duration-500">
            <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                Diagnostic Results
              </h2>
              <button 
                onClick={handleClear}
                className="text-gray-400 hover:text-white transition-colors text-sm underline"
              >
                Clear Analysis
              </button>
            </div>

            <div className="space-y-6">
              <div className="bg-red-950/30 border border-red-900/50 rounded-lg p-5">
                <h3 className="text-red-400 font-semibold flex items-center gap-2 mb-2">
                  <AlertCircle size={18} />
                  Identified Issue
                </h3>
                <p className="text-gray-300 ml-6">{diagnosticResult.identifiedIssue}</p>
              </div>

              <div className="bg-orange-950/30 border border-orange-900/50 rounded-lg p-5">
                <h3 className="text-orange-400 font-semibold flex items-center gap-2 mb-2">
                  <FileSearch size={18} />
                  Root Cause
                </h3>
                <p className="text-gray-300 ml-6">{diagnosticResult.rootCause}</p>
              </div>

              <div className="bg-green-950/30 border border-green-900/50 rounded-lg p-5">
                <h3 className="text-green-400 font-semibold flex items-center gap-2 mb-2">
                  <ShieldCheck size={18} />
                  Suggested Remediation
                </h3>
                <p className="text-gray-300 ml-6">{diagnosticResult.suggestedRemediation}</p>
              </div>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
};

export default RcaDiagnostic;