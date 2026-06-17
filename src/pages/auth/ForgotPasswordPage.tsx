import React, { useState } from 'react';
import { Shield, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface ForgotPasswordPageProps {
  onNavigate: (path: string) => void;
}

export default function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    if (!email.trim()) {
      setError('Email is required.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    // Simulate async reset request
    await new Promise((res) => setTimeout(res, 1000));
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-950 relative overflow-hidden"
    >
      {/* Background decorative glows */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at top, rgba(220,38,38,0.7) 0%, transparent 65%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute bottom-0 right-0 w-80 h-80 opacity-8 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(127,29,29,0.6) 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />

      {/* Diagonal stripe overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, transparent, transparent 40px, rgba(220,38,38,0.5) 40px, rgba(220,38,38,0.5) 41px)',
        }}
      />

      {/* Card */}
      <div
        className="relative w-full max-w-md animate-fade-in"
        style={{
          background: 'linear-gradient(145deg, rgba(17,24,39,0.95) 0%, rgba(9,9,11,0.98) 100%)',
          border: '1px solid rgba(55,65,81,0.6)',
          borderRadius: '1.25rem',
          boxShadow: '0 25px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(220,38,38,0.05)',
          padding: '2.5rem',
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 animate-pulse-glow"
            style={{
              background: 'linear-gradient(135deg, rgba(220,38,38,0.2) 0%, rgba(127,29,29,0.3) 100%)',
              border: '1px solid rgba(220,38,38,0.3)',
            }}
          >
            <Shield className="w-8 h-8 text-red-500" strokeWidth={1.5} />
          </div>
          <span className="text-sm font-medium text-gray-500 tracking-wide">First Responder Academy</span>
        </div>

        {submitted ? (
          /* ── Success state ── */
          <div className="flex flex-col items-center text-center animate-fade-in">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
              style={{
                background: 'rgba(22,163,74,0.15)',
                border: '1px solid rgba(22,163,74,0.3)',
              }}
            >
              <CheckCircle className="w-8 h-8 text-green-400" strokeWidth={1.5} />
            </div>

            <h2 className="text-xl font-bold text-white mb-2">Check your inbox</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-1">
              We sent a password reset link to
            </p>
            <p className="text-red-400 font-medium text-sm mb-6 break-all">{email}</p>
            <p className="text-gray-500 text-xs leading-relaxed mb-8 max-w-xs">
              Didn't receive the email? Check your spam folder or wait a few minutes and try again.
            </p>

            <Button
              variant="secondary"
              size="md"
              onClick={() => { setSubmitted(false); setEmail(''); }}
              className="w-full mb-3"
            >
              Try a different email
            </Button>

            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="flex items-center justify-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-150 focus:outline-none focus-visible:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </button>
          </div>
        ) : (
          /* ── Form state ── */
          <>
            <div className="mb-7 text-center">
              <h2 className="text-xl font-bold text-white mb-2">Forgot your password?</h2>
              <p className="text-gray-400 text-sm leading-relaxed">
                No problem. Enter your email address and we'll send you a secure reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <div className="animate-fade-in stagger-1 opacity-0">
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@agency.gov"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(undefined);
                  }}
                  icon={<Mail className="w-4 h-4" />}
                  error={error}
                  autoComplete="email"
                />
              </div>

              <div className="animate-fade-in stagger-2 opacity-0">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={loading}
                  className="w-full"
                >
                  Send Reset Link
                </Button>
              </div>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-gray-800" />
              <span className="text-xs text-gray-600">or</span>
              <div className="flex-1 h-px bg-gray-800" />
            </div>

            {/* Back to login */}
            <div className="animate-fade-in stagger-3 opacity-0 text-center">
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="flex items-center justify-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-150 focus:outline-none focus-visible:underline mx-auto"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
