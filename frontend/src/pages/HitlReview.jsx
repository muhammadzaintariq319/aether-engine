// Developed by Lead Full-Stack AI Engineer
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FileCode, GitMerge, XCircle, CheckCircle, BrainCircuit, Loader } from 'lucide-react';

const HitlReview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showModal, setShowModal] = useState(false);
  const [ticketData, setTicketData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching or use passed routing state
    const timer = setTimeout(() => {
      if (location.state?.ticketData) {
        setTicketData(location.state.ticketData);
      } else {
        // Fallback mock data if accessed directly
        setTicketData({
          target_file: "src/middleware/authMiddleware.js",
          base_code: [
            "function authenticate(req, res, next) {",
            "  const token = req.headers.authorization;",
            "  const user = verifyToken(token);",
            "  req.user = user;",
            "  ",
            "  // Vulnerable to null reference exception",
            "  const userId = req.user.id;",
            "  ",
            "  next();",
            "}"
          ],
          fixed_code: [
            "function authenticate(req, res, next) {",
            "  const token = req.headers.authorization;",
            "  const user = verifyToken(token);",
            "  req.user = user;",
            "  ",
            "  // Fix: Check if user exists before accessing id",
            "  const userId = req.user?.id || null;",
            "  ",
            "  next();",
            "}"
          ],
          bug_line: 6,
          fix_line: 6
        });
      }
      setIsLoading(false);
    }, 1500); // Simulate network delay

    return () => clearTimeout(timer);
  }, [location]);

  const targetFile = ticketData?.target_file || "Loading...";

  const handleApprove = () => {
    setShowModal(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 2500);
  };

  const handleReject = () => {
    alert("Fix rejected. Logging request for RCA...");
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-800">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <GitMerge className="text-primary" />
            Ticket AET-1: Review AI Fix
          </h2>
          <p className="text-gray-400 mt-1">Review the generated code changes before merging to production.</p>
        </div>
      </div>

      {/* AI Reasoning Panel */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-5">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-3">
          <BrainCircuit className="text-purple-400 w-5 h-5" />
          ExecutorNode Reasoning
        </h3>
        <div className="bg-gray-900/50 border border-gray-700/50 rounded-md p-4">
          <p className="text-gray-300 text-sm leading-relaxed">
            {isLoading ? (
               <span className="animate-pulse bg-gray-700/50 h-4 w-3/4 rounded block"></span>
            ) : (
              <>
                <span className="text-purple-400 font-medium">Analysis:</span> Identified vulnerability in <code>{targetFile.split('/').pop()}</code>. <br/><br/>
                <span className="text-green-400 font-medium">Action:</span> Applied robust safeguards to prevent runtime errors and security flaws. PII scrubbing confirmed no sensitive data leak.
              </>
            )}
          </p>
        </div>
      </div>

      {/* Side-by-Side Code Diff Viewer */}
      <div className="flex-1 flex flex-col bg-gray-900 border border-gray-700 rounded-lg overflow-hidden">
        <div className="bg-gray-800 px-4 py-3 flex items-center gap-2 border-b border-gray-700">
          <FileCode className="text-gray-400 w-4 h-4" />
          <span className="text-sm font-medium text-gray-300">{targetFile}</span>
        </div>
        
        <div className="grid grid-cols-2 flex-1 overflow-hidden relative">
          {isLoading && (
            <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
              <Loader className="w-8 h-8 text-primary animate-spin mb-4" />
              <p className="text-gray-400 font-medium">Fetching diff from repository...</p>
            </div>
          )}

          {/* Left Column (Base) */}
          <div className="border-r border-gray-800 flex flex-col overflow-y-auto custom-scrollbar relative">
            <div className="sticky top-0 bg-gray-800/80 backdrop-blur text-xs font-semibold text-gray-400 px-4 py-2 border-b border-gray-800 z-10">
              BASE (Original)
            </div>
            <div className="font-mono text-[13px] py-4 w-full">
              {ticketData?.base_code?.map((line, idx) => {
                const isBuggy = idx === ticketData.bug_line;
                return (
                  <div key={idx} className={`flex px-2 hover:bg-gray-800/50 ${isBuggy ? 'bg-red-900/20' : ''}`}>
                    <span className="w-8 text-right text-gray-600 select-none pr-3 flex-shrink-0">{idx + 1}</span>
                    <pre className={`whitespace-pre-wrap ${isBuggy ? 'text-red-300' : 'text-gray-300'}`}>
                      {line}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (Generated PR) */}
          <div className="flex flex-col overflow-y-auto custom-scrollbar relative">
            <div className="sticky top-0 bg-gray-800/80 backdrop-blur text-xs font-semibold text-gray-400 px-4 py-2 border-b border-gray-800 z-10">
              PR (AI Generated)
            </div>
            <div className="font-mono text-[13px] py-4 w-full">
              {ticketData?.fixed_code?.map((line, idx) => {
                const isFixed = idx === ticketData.fix_line;
                return (
                  <div key={idx} className={`flex px-2 hover:bg-gray-800/50 ${isFixed ? 'bg-green-900/20' : ''}`}>
                    <span className="w-8 text-right text-gray-600 select-none pr-3 flex-shrink-0">{idx + 1}</span>
                    <pre className={`whitespace-pre-wrap ${isFixed ? 'text-green-400' : 'text-gray-300'}`}>
                      {line}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4 pt-2">
        <button
          onClick={handleReject}
          className="flex items-center gap-2 px-5 py-2.5 rounded-md font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 hover:text-white border border-gray-700 transition-colors"
        >
          <XCircle className="w-4 h-4" />
          Reject / Request RCA
        </button>
        
        <button
          onClick={handleApprove}
          disabled={isLoading}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-md font-medium transition-colors shadow-lg shadow-primary/20 ${isLoading ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-primary text-white hover:bg-primary/90'}`}
        >
          <CheckCircle className="w-4 h-4" />
          Approve & Merge
        </button>
      </div>

      {/* Success Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl shadow-2xl max-w-md w-full flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Success!</h3>
            <p className="text-gray-300 mb-6">
              The fix for <code className="text-green-400 bg-gray-900 px-1.5 py-0.5 rounded text-sm">{targetFile}</code> has been successfully merged into the repository.
            </p>
            <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
              <div className="bg-green-500 h-full animate-[progress_2.5s_linear_forwards]"></div>
            </div>
            <p className="text-xs text-gray-500 mt-3">Redirecting to Dashboard...</p>
          </div>
        </div>
      )}
      
      {/* Add custom CSS for progress animation if needed */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}} />
    </div>
  );
};

export default HitlReview;