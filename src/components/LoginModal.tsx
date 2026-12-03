import React, { useState } from 'react';
import { api } from '../services/api';
import { User } from '../types';
import { BrandLogo } from './BrandLogo';
import { APP_NAME, ORG_NAME } from '../config/brand';

export type AuthMode = 'login' | 'register';

interface AuthFormProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onLoginSuccess: (user: User) => void;
  /** Role preselected when the form opens in register mode. */
  initialRole?: 'student' | 'organizer';
}

// Sign-in / registration form shared by the login modal and the landing page hero
export const AuthForm: React.FC<AuthFormProps> = ({ mode, onModeChange, onLoginSuccess, initialRole = 'student' }) => {
  const isRegister = mode === 'register';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [role, setRole] = useState<'student' | 'organizer'>(initialRole);
  React.useEffect(() => setRole(initialRole), [initialRole]);
  const [department, setDepartment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (password.length < 6) throw new Error('Password must be at least 6 characters long');
        const res = await api.register({
          username,
          passwordPlain: password,
          full_name: fullName,
          email,
          role,
          student_id: studentId,
          college_department: department,
        });
        onLoginSuccess(res.user);
      } else {
        const res = await api.login(username, password);
        onLoginSuccess(res.user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            Username
          </label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Your username"
            autoComplete="username"
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00491E] focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00491E] focus:border-transparent"
          />
        </div>

        {isRegister && (
          <>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Alex Reyes"
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00491E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00491E]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'student' | 'organizer')}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00491E]"
                >
                  <option value="student">Student / Participant</option>
                  <option value="organizer">Event Organizer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  ID Number (optional)
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="School or employee ID"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00491E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Department / Group (optional)
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Grade 10, Marketing, Sales Team"
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00491E]"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[#00491E] text-white font-medium text-sm rounded-md hover:bg-[#02681E] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00491E] disabled:opacity-50"
        >
          {loading ? 'Processing...' : isRegister ? 'Register Account' : 'Sign In'}
        </button>
      </form>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => {
            onModeChange(isRegister ? 'login' : 'register');
            setError(null);
          }}
          className="text-xs text-[#00491E] hover:underline font-medium"
        >
          {isRegister
            ? 'Already registered? Sign in with existing account'
            : 'Need a new account? Register here'}
        </button>
      </div>
    </>
  );
};

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const isRegister = mode === 'register';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="relative bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[calc(100vh-2rem)] overflow-hidden border border-stone-200 flex flex-col md:flex-row">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 text-white md:text-stone-400 md:hover:text-stone-700 hover:text-stone-200 text-lg p-1"
        >
          ✕
        </button>

        {/* Branding side panel */}
        <div className="bg-app-pattern text-white md:w-5/12 shrink-0 px-6 py-5 md:p-8 flex md:flex-col items-center md:justify-center gap-4 md:gap-5 md:text-center border-b-4 md:border-b-0 md:border-r-4 border-[#FFC600]">
          <BrandLogo className="w-12 h-12 md:w-28 md:h-28 md:rounded-3xl" iconSize={56} />
          <div className="min-w-0">
            <h2 className="text-xl md:text-2xl font-bold font-serif-app text-amber-300">
              {isRegister ? 'Create Your Account' : `${APP_NAME} Sign In`}
            </h2>
            <p className="text-xs text-stone-200 mt-1">
              {ORG_NAME ? `${ORG_NAME} · ` : ''}Event Registration &amp; Feedback System
            </p>
            <p className="hidden md:block text-xs text-white/70 mt-4 leading-relaxed">
              {isRegister
                ? 'Register as a participant or organizer to join events, track your attendance, and share feedback.'
                : 'Sign in to register for events, manage your attendance, and submit event evaluations.'}
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          <AuthForm
            mode={mode}
            onModeChange={setMode}
            onLoginSuccess={(u) => {
              onLoginSuccess(u);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
