// Developed by Lead Full-Stack AI Engineer
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const Profile = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // 1. Update User Details Layout
  const [userData, setUserData] = useState({
    fullName: user?.username || "Tabraiz Ali Khan",
    email: "tabraiz.khan@example.com",
    organization: "Air University Multan Campus",
    role: "Software Quality Assurance Engineer"
  });

  const [isEditing, setIsEditing] = useState(false);

  // 2. Add Change Password State
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({ newPassword: '', confirmPassword: '' });

  // 3. Make Toggles Functional
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDarkMode(prefersDark);
    if (prefersDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newTheme = !isDarkMode ? 'dark' : 'light';
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleEmailNotifs = () => {
    setEmailNotifs(!emailNotifs);
    alert(`Email notifications ${!emailNotifs ? 'enabled' : 'disabled'}`);
  };

  const handleChange = (e) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    setIsEditing(false);
    alert("Profile updated successfully!");
  };

  const handleSavePassword = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    setIsChangingPassword(false);
    setPasswordData({ newPassword: '', confirmPassword: '' });
    alert("Password updated successfully!");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white">User Profile</h2>
        {!isEditing ? (
          <button 
            onClick={() => setIsEditing(true)} 
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-medium transition-colors">
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button 
              onClick={() => setIsEditing(false)} 
              className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded font-medium transition-colors">
              Cancel
            </button>
            <button 
              onClick={handleSave} 
              className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded font-medium transition-colors">
              Save Changes
            </button>
          </div>
        )}
      </div>
      
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 shadow-lg flex flex-col md:flex-row items-center gap-8">
        <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-5xl font-bold text-white shadow-xl flex-shrink-0">
          {userData.fullName.charAt(0)}
        </div>
        
        <div className="flex-1 w-full space-y-4">
          <div>
            {isEditing ? (
              <div className="space-y-2">
                <input 
                  type="text" 
                  name="fullName"
                  value={userData.fullName} 
                  onChange={handleChange}
                  className="bg-gray-800 text-white border border-gray-600 rounded p-2 w-full text-2xl font-bold" 
                />
                <input 
                  type="text" 
                  name="role"
                  value={userData.role} 
                  onChange={handleChange}
                  className="bg-gray-800 text-white border border-gray-600 rounded p-2 w-full" 
                />
              </div>
            ) : (
              <>
                <h3 className="text-2xl font-bold text-white">{userData.fullName}</h3>
                <p className="text-gray-400">{userData.role}</p>
              </>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
              <p className="text-sm text-gray-500 mb-1">Email Address</p>
              {isEditing ? (
                <input 
                  type="email" 
                  name="email"
                  value={userData.email} 
                  onChange={handleChange}
                  className="bg-gray-800 text-white border border-gray-600 rounded p-2 w-full" 
                />
              ) : (
                <p className="text-white font-medium">{userData.email}</p>
              )}
            </div>
            <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
              <p className="text-sm text-gray-500 mb-1">Organization</p>
              {isEditing ? (
                <input 
                  type="text" 
                  name="organization"
                  value={userData.organization} 
                  onChange={handleChange}
                  className="bg-gray-800 text-white border border-gray-600 rounded p-2 w-full" 
                />
              ) : (
                <p className="text-white font-medium">{userData.organization}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4">Security</h3>
        {!isChangingPassword ? (
          <button 
            onClick={() => setIsChangingPassword(true)}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded font-medium transition-colors"
          >
            Change Password
          </button>
        ) : (
          <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 space-y-4 max-w-sm">
            <div>
              <p className="text-sm text-gray-400 mb-1">New Password</p>
              <input 
                type="password" 
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                className="bg-gray-800 text-white border border-gray-600 rounded p-2 w-full"
              />
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-1">Confirm Password</p>
              <input 
                type="password" 
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                className="bg-gray-800 text-white border border-gray-600 rounded p-2 w-full"
              />
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleSavePassword}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-medium transition-colors"
              >
                Save Password
              </button>
              <button 
                onClick={() => setIsChangingPassword(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4">Settings & Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg border border-gray-700">
            <div>
              <p className="text-white font-medium">Dark Mode</p>
              <p className="text-sm text-gray-400">Toggle dark theme across the application.</p>
            </div>
            <div 
              onClick={toggleDarkMode}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${isDarkMode ? 'bg-blue-500' : 'bg-gray-600'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${isDarkMode ? 'right-1' : 'left-1'}`}></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg border border-gray-700">
            <div>
              <p className="text-white font-medium">Email Notifications</p>
              <p className="text-sm text-gray-400">Receive alerts for new tickets and reviews.</p>
            </div>
            <div 
              onClick={toggleEmailNotifs}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${emailNotifs ? 'bg-blue-500' : 'bg-gray-600'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${emailNotifs ? 'right-1' : 'left-1'}`}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
