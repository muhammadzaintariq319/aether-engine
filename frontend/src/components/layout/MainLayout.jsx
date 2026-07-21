// Developed by Lead Full-Stack AI Engineer
import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Home, GitBranch, Terminal, CheckSquare, Activity, User, LogOut } from 'lucide-react';

const MainLayout = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setUser(null);
    navigate('/');
  };

  return (
    <div className='flex h-screen bg-gray-900 text-white'>
      <aside className='w-64 bg-gray-800 p-4 border-r border-gray-700 flex flex-col relative'>
        <h1 className='text-xl font-bold mb-8'>Aether Engine</h1>
        <nav className='space-y-4 flex-1'>
          <Link to='/dashboard' className='flex items-center gap-2 text-gray-300 hover:text-white'><Home size={18}/> Dashboard</Link>
          <Link to='/onboarding' className='flex items-center gap-2 text-gray-300 hover:text-white'><GitBranch size={18}/> Repositories</Link>
          <Link to='/arena' className='flex items-center gap-2 text-gray-300 hover:text-white'><Terminal size={18}/> Arena</Link>
          <Link to='/review' className='flex items-center gap-2 text-gray-300 hover:text-white'><CheckSquare size={18}/> Review</Link>
          <Link to='/rca' className='flex items-center gap-2 text-gray-300 hover:text-white'><Activity size={18}/> RCA Diagnostic</Link>
        </nav>
        <div className='mt-auto pt-4 border-t border-gray-700 space-y-4'>
          <Link to='/profile' className='flex items-center gap-2 text-gray-300 hover:text-white'>
            <User size={18}/> Profile
          </Link>
          <button onClick={handleLogout} className='w-full flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors'>
            <LogOut size={18}/> Logout
          </button>
        </div>
      </aside>
      <main className='flex-1 p-8 overflow-y-auto bg-gray-950'>
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;