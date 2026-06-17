import React, { useState } from 'react';
import { Shield, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface RegisterPageProps {
  onRegister: (name: string, email: string, password: string) => void;
  onNavigate: (path: string) => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

export default function RegisterPage({ onRegister, onNavigate }: RegisterPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const clearError = (field: keyof FormErrors) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }));

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Full name is required.';
    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!termsAccepted) {
      next.terms = 'You must accept the Terms of Service to continue.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await onRegister(name.trim(), email.trim(), password);
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = (() => {
    if (password.length === 0) return 0;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  })();

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][passwordStrength];
  const strengthColor = ['', 'bg-red-600', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'][passwordStrength];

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

        {/* Accent orbs */}
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, rgba(239,68,68,0.9) 0%, transparent 65%)',
            filter: 'blur(50px)',
          }}
        />
        <div
          className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(153,27,27,1) 0%, transparent 65%)',
            filter: 'blur(45px)',
          }}
        />

        {/* Geometric rings */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full border opacity-10"
          style={{ borderColor: 'rgba(220,38,38,0.6)', borderWidth: '1px' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full border opacity-15"
          style={{ borderColor: 'rgba(220,38,38,0.7)', borderWidth: '1px' }}
        />

        {/* Corner brackets */}
        <div className="absolute top-10 left-10 w-12 h-12 border-t-2 border-l-2 border-red-700 opacity-40" />
        <div className="absolute bottom-10 right-10 w-12 h-12 border-b-2 border-r-2 border-red-700 opacity-40" />

        {/* Horizontal rule accent */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-800 to-transparent opacity-20" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center text-center px-12 select-none">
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

          <p className="text-sm font-semibold text-red-400 uppercase tracking-widest mb-2">
            Join the Mission
          </p>
          <p className="text-2xl font-bold text-white mb-6">
            Start Your Journey Today
          </p>

          <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
            Create your free account and get instant access to hundreds of first-responder training modules.
          </p>

          {/* Feature bullets */}
          <div className="mt-8 flex flex-col gap-3 text-left w-full max-w-xs">
            {[
              'Access 2,400+ certified courses',
              'Earn nationally recognized credentials',
              'Track your progress in real time',
              'Train with expert instructors',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-red-900/50 border border-red-700/50 flex items-center justify-center shrink-0">
                  <svg className="w-2.5 h-2.5 text-red-400" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-gray-400 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-12 overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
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
            <h2 className="text-2xl font-bold text-white mb-1">Create your account</h2>
            <p className="text-gray-400 text-sm">Join thousands of first responders in training.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="animate-fade-in stagger-1 opacity-0">
              <Input
                label="Full Name"
                type="text"
                placeholder="Jane Smith"
                value={name}
                onChange={(e) => { setName(e.target.value); clearError('name'); }}
                icon={<User className="w-4 h-4" />}
                error={errors.name}
                autoComplete="name"
              />
            </div>

            <div className="animate-fade-in stagger-2 opacity-0">
              <Input
                label="Email address"
                type="email"
                placeholder="you@agency.gov"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                icon={<Mail className="w-4 h-4" />}
                error={errors.email}
                autoComplete="email"
              />
            </div>

            {/* Password with strength meter */}
            <div className="animate-fade-in stagger-3 opacity-0 flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300 select-none">Password</label>
              <div className="relative flex items-center">
                <span className="absolute left-3 flex items-center justify-center text-gray-500 pointer-events-none w-4 h-4">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearError('password'); }}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                  className={[
                    'w-full rounded-lg bg-gray-800 border text-gray-100 placeholder-gray-500',
                    'text-sm py-2.5 pl-10 pr-10 transition-all duration-150 ease-in-out',
                    'focus:outline-none focus:ring-2 focus:ring-offset-0',
                    errors.password
                      ? 'border-red-700 focus:border-red-500 focus:ring-red-500/30'
                      : 'border-gray-700 hover:border-gray-600 focus:border-red-500 focus:ring-red-500/25',
                  ].join(' ')}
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
              {/* Strength bar */}
              {password.length > 0 && (
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={[
                          'h-1 flex-1 rounded-full transition-all duration-300',
                          i <= passwordStrength ? strengthColor : 'bg-gray-700',
                        ].join(' ')}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400 w-10 text-right">{strengthLabel}</span>
                </div>
              )}
              {errors.password && (
                <p className="text-xs text-red-400 flex items-center gap-1.5" role="alert">
                  <svg className="w-3.5 h-3.5 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div className="animate-fade-in stagger-4 opacity-0 flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300 select-none">Confirm Password</label>
              <div className="relative flex items-center">
                <span className="absolute left-3 flex items-center justify-center text-gray-500 pointer-events-none w-4 h-4">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); clearError('confirmPassword'); }}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={[
                    'w-full rounded-lg bg-gray-800 border text-gray-100 placeholder-gray-500',
                    'text-sm py-2.5 pl-10 pr-10 transition-all duration-150 ease-in-out',
                    'focus:outline-none focus:ring-2 focus:ring-offset-0',
                    errors.confirmPassword
                      ? 'border-red-700 focus:border-red-500 focus:ring-red-500/30'
                      : confirmPassword && password === confirmPassword
                      ? 'border-green-700 focus:border-green-500 focus:ring-green-500/25'
                      : 'border-gray-700 hover:border-gray-600 focus:border-red-500 focus:ring-red-500/25',
                  ].join(' ')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 flex items-center justify-center text-gray-500 hover:text-gray-300 transition-colors duration-150 focus:outline-none w-4 h-4"
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-400 flex items-center gap-1.5" role="alert">
                  <svg className="w-3.5 h-3.5 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Terms checkbox */}
            <div className="animate-fade-in stagger-5 opacity-0 flex flex-col gap-1.5">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={termsAccepted}
                  onClick={() => { setTermsAccepted((v) => !v); clearError('terms'); }}
                  className={[
                    'w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500',
                    termsAccepted
                      ? 'bg-red-600 border-red-600'
                      : errors.terms
                      ? 'bg-gray-800 border-red-700'
                      : 'bg-gray-800 border-gray-600 hover:border-gray-500',
                  ].join(' ')}
                >
                  {termsAccepted && (
                    <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
                <span
                  className="text-sm text-gray-400 select-none cursor-pointer leading-relaxed"
                  onClick={() => { setTermsAccepted((v) => !v); clearError('terms'); }}
                >
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onNavigate('/terms'); }}
                    className="text-red-400 hover:text-red-300 transition-colors duration-150 focus:outline-none focus-visible:underline"
                  >
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onNavigate('/privacy'); }}
                    className="text-red-400 hover:text-red-300 transition-colors duration-150 focus:outline-none focus-visible:underline"
                  >
                    Privacy Policy
                  </button>
                </span>
              </div>
              {errors.terms && (
                <p className="text-xs text-red-400 flex items-center gap-1.5 ml-7" role="alert">
                  <svg className="w-3.5 h-3.5 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  {errors.terms}
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="animate-fade-in stagger-6 opacity-0 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full"
              >
                Create Account
              </Button>
            </div>
          </form>

          {/* Sign in link */}
          <div className="animate-fade-in stagger-6 opacity-0 mt-6 text-center">
            <p className="text-sm text-gray-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="text-red-400 hover:text-red-300 font-medium transition-colors duration-150 focus:outline-none focus-visible:underline"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
