// Developed by Lead Full-Stack AI Engineer
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const res = await axios.post('/api/v1/auth/login', {
        username: email.trim().toLowerCase(), // Backend expects username
        password: password
      });

      if (res.data.token) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('aether_user', res.data.username);
        setUser({ username: res.data.username });
        navigate('/dashboard');
      }
    } catch (error) {
      console.error("Login API Error Payload:", error.response);
      const errorMessage = error.response?.data?.detail || "An unexpected error occurred.";
      setErrorMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 shadow-2xl max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Aether Engine</h1>
          <p className="text-gray-400">Sign in to access your dashboard</p>
        </div>

        {errorMessage && (
          <div className="bg-red-900/50 text-red-400 p-3 rounded mb-4 border border-red-800 text-sm text-center">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Enter your password"
            />
            <div className="flex justify-end mt-2">
              <Link to="/forgot-password" className="text-sm text-blue-500 hover:text-blue-400 hover:underline font-medium">
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
          >
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Don't have an account? 
          <Link to="/signup" className="text-blue-500 hover:text-blue-400 hover:underline font-medium ml-1">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;