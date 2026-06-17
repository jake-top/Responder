import React, { useState } from 'react';
import { Shield, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface LoginPageProps {
  onLogin: (email: string, password: string) => void;
  onNavigate: (path: string) => void;
}

export default function LoginPage({ onLogin, onNavigate }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = (): boolean => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await onLogin(email.trim(), password);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-950">
      {/* ── Left decorative panel ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-center">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-gray-950 to-gray-950" />

        {/* Diagonal stripe overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'repeating-linear-gradient(135deg, transparent, transparent 40px, rgba(220,38,38,0.4) 40px, rgba(220,38,38,0.4) 42px)',
          }}
        />

        {/* Large glow orb – center */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(220,38,38,0.8) 0%, rgba(127,29,29,0.4) 40%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />

        {/* Glow orb – top-right accent */}
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, rgba(239,68,68,0.9) 0%, transparent 65%)',
            filter: 'blur(50px)',
          }}
        />

        {/* Glow orb – bottom-left accent */}
        <div
          className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(153,27,27,1) 0%, transparent 65%)',
            filter: 'blur(45px)',
          }}
        />

        {/* Geometric ring – large */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full border opacity-10"
          style={{ borderColor: 'rgba(220,38,38,0.6)', borderWidth: '1px' }}
        />
        {/* Geometric ring – medium */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full border opacity-15"
          style={{ borderColor: 'rgba(220,38,38,0.7)', borderWidth: '1px' }}
        />

        {/* Corner bracket top-left */}
        <div className="absolute top-10 left-10 w-12 h-12 border-t-2 border-l-2 border-red-700 opacity-40" />
        {/* Corner bracket bottom-right */}
        <div className="absolute bottom-10 right-10 w-12 h-12 border-b-2 border-r-2 border-red-700 opacity-40" />

        {/* Horizontal rule accent */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-800 to-transparent opacity-20" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center text-center px-12 select-none">
          {/* Shield icon with pulsing glow */}
          <div
            className="mb-8 w-24 h-24 rounded-2xl flex items-center justify-center animate-pulse-glow"
            style={{
              background: 'linear-gradient(135deg, rgba(220,38,38,0.2) 0%, rgba(127,29,29,0.3) 100%)',
              border: '1px solid rgba(220,38,38,0.3)',
            }}
          >
            <Shield className="w-12 h-12 text-red-500" strokeWidth={1.5} />
          </div>

          <h1 className="text-3xl font-bold text-white mb-3 tracking-tight">
            First Responder Academy
          </h1>

          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-red-600 to-transparent mb-6" />

          <p className="text-xl font-semibold text-red-400 mb-4 uppercase tracking-widest text-sm">
            Train Like Your Life
          </p>
          <p className="text-2xl font-bold text-white mb-6">
            Depends On It
          </p>

          <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
            Professional-grade training for the men and women who run toward danger. Certify. Advance. Protect.
          </p>

          {/* Stats row */}
          <div className="mt-10 flex gap-8">
            {[
              { value: '2,400+', label: 'Courses' },
              { value: '18K+', label: 'Graduates' },
              { value: '99%', label: 'Pass Rate' },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center">
                <span className="text-red-400 font-bold text-lg">{stat.value}</span>
                <span className="text-gray-500 text-xs mt-0.5">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-12">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo (hidden on lg) */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, rgba(220,38,38,0.2) 0%, rgba(127,29,29,0.3) 100%)',
                border: '1px solid rgba(220,38,38,0.3)',
              }}
            >
              <Shield className="w-5 h-5 text-red-500" />
            </div>
            <span className="text-white font-semibold text-lg">First Responder Academy</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
            <p className="text-gray-400 text-sm">Sign in to continue your training.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="animate-fade-in stagger-1 opacity-0">
              <Input
                label="Email address"
                type="email"
                placeholder="you@agency.gov"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                icon={<Mail className="w-4 h-4" />}
                error={errors.email}
                autoComplete="email"
              />
            </div>

            <div className="animate-fade-in stagger-2 opacity-0">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-300 select-none">Password</label>
                  <button
                    type="button"
                    onClick={() => onNavigate('/forgot-password')}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors duration-150 focus:outline-none focus-visible:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3 flex items-center justify-center text-gray-500 pointer-events-none w-4 h-4">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    className={[
                      'w-full rounded-lg bg-gray-800 border text-gray-100 placeholder-gray-500',
                      'text-sm py-2.5 pl-10 pr-10 transition-all duration-150 ease-in-out',
                      'focus:outline-none focus:ring-2 focus:ring-offset-0',
                      errors.password
                        ? 'border-red-700 focus:border-red-500 focus:ring-red-500/30'
                        : 'border-gray-700 hover:border-gray-600 focus:border-red-500 focus:ring-red-500/25',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 flex items-center justify-center text-gray-500 hover:text-gray-300 transition-colors duration-150 focus:outline-none w-4 h-4"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-400 flex items-center gap-1.5" role="alert">
                    <svg className="w-3.5 h-3.5 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                    {errors.password}
                  </p>
                )}
              </div>
            </div>

            {/* Remember me */}
            <div className="animate-fade-in stagger-3 opacity-0 flex items-center gap-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={rememberMe}
                onClick={() => setRememberMe((v) => !v)}
                className={[
                  'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500',
                  rememberMe
                    ? 'bg-red-600 border-red-600'
                    : 'bg-gray-800 border-gray-600 hover:border-gray-500',
                ].join(' ')}
              >
                {rememberMe && (
                  <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <span
                className="text-sm text-gray-400 select-none cursor-pointer"
                onClick={() => setRememberMe((v) => !v)}
              >
                Remember me for 30 days
              </span>
            </div>

            {/* Submit */}
            <div className="animate-fade-in stagger-4 opacity-0 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full"
              >
                Sign In
              </Button>
            </div>
          </form>

          {/* Divider */}
          <div className="animate-fade-in stagger-5 opacity-0 flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-800" />
            <span className="text-xs text-gray-600 uppercase tracking-wider">New here?</span>
            <div className="flex-1 h-px bg-gray-800" />
          </div>

          {/* Sign up link */}
          <div className="animate-fade-in stagger-6 opacity-0 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="text-red-400 hover:text-red-300 font-medium transition-colors duration-150 focus:outline-none focus-visible:underline"
              >
                Create one free
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
