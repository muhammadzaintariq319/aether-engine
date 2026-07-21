// Developed by Lead Full-Stack AI Engineer
import React, { useState, useEffect, useRef } from 'react';
import { Terminal, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TicketArena = () => {
  const [logs, setLogs] = useState([]);
  const [isComplete, setIsComplete] = useState(false);
  const endOfLogsRef = useRef(null);
  const navigate = useNavigate();

  const mockLogs = [
    { text: "[System] Initializing Aether Engine...", delay: 500 },
    { text: "[TriageNode] Analyzing ticket AET-1...", delay: 1500 },
    { text: "[ZeroTrustNode] Scrubbing PII data (Passwords, API Keys masked)...", delay: 3500 },
    { text: "[ASTAnalyzerNode] Scanning repository syntax tree...", delay: 5000 },
    { text: "[ExecutorNode] Generating code fix...", delay: 7500 },
    { text: "[System] Process Complete. Ready for HITL Review.", delay: 9000 },
  ];

  useEffect(() => {
    // Reset state on mount
    setLogs([]);
    setIsComplete(false);

    // Simulate WebSocket sequence
    const timers = mockLogs.map((log, index) => {
      return setTimeout(() => {
        setLogs(prev => [...prev, log.text]);
        if (index === mockLogs.length - 1) {
          setIsComplete(true);
        }
      }, log.delay);
    });

    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom
    if (endOfLogsRef.current) {
      endOfLogsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Terminal className="text-primary" />
          AI Orchestration Pipeline
        </h2>
        <p className="text-gray-400 mt-1">Live execution logs from the Aether Engine terminal.</p>
      </div>

      <div className="flex-1 flex flex-col bg-gray-900 border border-gray-700 rounded-lg overflow-hidden shadow-2xl relative">
        {/* Terminal Header */}
        <div className="bg-gray-800 px-4 py-2 flex items-center gap-2 border-b border-gray-700">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <span className="text-xs text-gray-400 font-mono ml-2">ticket-arena-tty</span>
        </div>

        {/* Terminal Body */}
        <div className="flex-1 p-4 overflow-y-auto font-mono text-sm custom-scrollbar bg-[#0D1117]">
          {logs.length === 0 ? (
            <p className="text-gray-500 italic">Waiting for connection...</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log, index) => (
                <div key={index} className="flex gap-3">
                  <span className="text-gray-500 select-none">
                    {new Date().toISOString().substring(11, 19)}
                  </span>
                  <span className={`${
                    log.includes('[System]') ? 'text-blue-400 font-semibold' :
                    log.includes('Complete') ? 'text-green-400 font-bold' :
                    'text-green-400'
                  }`}>
                    {log}
                  </span>
                </div>
              ))}
              <div ref={endOfLogsRef} className="h-4" />
              {!isComplete && (
                <div className="flex gap-3 animate-pulse">
                  <span className="text-gray-500 select-none">
                    {new Date().toISOString().substring(11, 19)}
                  </span>
                  <span className="text-gray-400">_</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        {isComplete ? (
          <button
            onClick={() => navigate('/review', { 
              state: { 
                ticketData: { 
                  target_file: "src/components/Header.jsx",
                  base_code: [
                    "import React from 'react';",
                    "",
                    "const Header = ({ user }) => {",
                    "  return (",
                    "    <header className='bg-gray-800 p-4'>",
                    "      {/* Vulnerability: Rendering raw unescaped input */}",
                    "      <div dangerouslySetInnerHTML={{ __html: user.bio }} />",
                    "    </header>",
                    "  );",
                    "};",
                    "",
                    "export default Header;"
                  ],
                  fixed_code: [
                    "import React from 'react';",
                    "import DOMPurify from 'dompurify';",
                    "",
                    "const Header = ({ user }) => {",
                    "  return (",
                    "    <header className='bg-gray-800 p-4'>",
                    "      {/* Fix: Sanitized user bio before rendering */}",
                    "      <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(user.bio) }} />",
                    "    </header>",
                    "  );",
                    "};",
                    "",
                    "export default Header;"
                  ],
                  bug_line: 6,
                  fix_line: 7
                } 
              } 
            })}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-md font-medium transition-colors shadow-lg animate-fade-in-up"
          >
            <CheckCircle className="w-5 h-5" />
            Proceed to HITL Review
          </button>
        ) : (
          <button
            disabled
            className="flex items-center gap-2 bg-gray-800 text-gray-500 px-6 py-2.5 rounded-md font-medium cursor-not-allowed border border-gray-700"
          >
            Pipeline Running...
          </button>
        )}
      </div>
    </div>
  );
};

export default TicketArena;