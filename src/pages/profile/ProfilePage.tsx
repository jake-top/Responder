import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  Lock,
  Bell,
  BookOpen,
  Trash2,
  Save,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertTriangle,
  Shield,
  ChevronDown,
  Target,
  Calendar,
  Flame,
} from 'lucide-react';
import type { User } from '../../types';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ProfilePageProps {
  user: User;
  onNavigate: (path: string) => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatJoinDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function getPlanVariant(plan: User['plan']): 'default' | 'info' | 'success' | 'warning' {
  switch (plan) {
    case 'enterprise': return 'warning';
    case 'pro': return 'success';
    case 'basic': return 'info';
    default: return 'default';
  }
}

function getPlanLabel(plan: User['plan']): string {
  return plan.charAt(0).toUpperCase() + plan.slice(1) + ' Plan';
}

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

const inputCls =
  'w-full rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 text-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 hover:border-gray-600 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed';

const selectCls =
  'w-full appearance-none rounded-lg bg-gray-800 border border-gray-700 text-gray-100 text-sm py-2.5 pl-3 pr-10 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 hover:border-gray-600 transition-all duration-150';

const labelCls = 'text-sm font-medium text-gray-300 mb-1.5 block';

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  iconBg?: string;
  iconColor?: string;
}

function SectionHeader({ icon, title, description, iconBg = 'bg-red-600/15 border-red-900/40', iconColor = 'text-red-500' }: SectionHeaderProps) {
  return (
    <CardHeader>
      <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}>
        {icon}
      </div>
      <div>
        <h2 className="text-base font-semibold text-white leading-tight">{title}</h2>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
    </CardHeader>
  );
}

interface SaveToastProps {
  visible: boolean;
  message?: string;
}

function SaveToast({ visible, message = 'Changes saved successfully' }: SaveToastProps) {
  return (
    <div
      className={[
        'flex items-center gap-2 text-xs text-emerald-400 transition-all duration-300',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1 pointer-events-none',
      ].join(' ')}
      aria-live="polite"
    >
      <CheckCircle2 className="w-3.5 h-3.5" />
      {message}
    </div>
  );
}

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}

function ToggleSwitch({ checked, onChange, label, description }: ToggleSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-200">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex w-11 h-6 items-center rounded-full shrink-0 transition-colors duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950',
          checked ? 'bg-red-600' : 'bg-gray-700',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block w-4 h-4 bg-white rounded-full shadow transition-transform duration-200',
            checked ? 'translate-x-6' : 'translate-x-1',
          ].join(' ')}
        />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section: Profile Header
// ---------------------------------------------------------------------------

function ProfileHeader({ user }: { user: User }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-red-950/20 p-6 md:p-8">
      {/* Background accents */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-red-600/8 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-48 h-32 rounded-full bg-red-800/5 blur-2xl" />
      </div>

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-700 to-red-900 border-2 border-red-800/60 flex items-center justify-center shadow-lg shadow-red-950/40">
            <span className="text-2xl font-bold text-white select-none">{getInitials(user.name)}</span>
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-gray-900" title="Online" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-white tracking-tight">{user.name}</h1>
            <Badge variant={getPlanVariant(user.plan)} size="md">
              {getPlanLabel(user.plan)}
            </Badge>
            {user.role === 'admin' && (
              <Badge variant="danger" size="md">Admin</Badge>
            )}
          </div>
          <p className="text-gray-400 text-sm mt-1">{user.email}</p>
          <p className="text-gray-600 text-xs mt-1.5 flex items-center gap-1.5">
            <Calendar className="w-3 h-3" />
            Member since {formatJoinDate(user.joinedAt)}
          </p>
        </div>

        {/* Quick stats */}
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          <div className="text-center">
            <p className="text-xl font-bold text-white tabular-nums">32</p>
            <p className="text-xs text-gray-500 mt-0.5">Sessions</p>
          </div>
          <div className="w-px h-8 bg-gray-800" />
          <div className="text-center">
            <p className="text-xl font-bold text-red-400 tabular-nums flex items-center gap-1 justify-center">
              <Flame className="w-4 h-4" /> 7
            </p>
            <p className="text-xs text-gray-500 mt-0.5">Day streak</p>
          </div>
          <div className="w-px h-8 bg-gray-800" />
          <div className="text-center">
            <p className="text-xl font-bold text-emerald-400 tabular-nums">78%</p>
            <p className="text-xs text-gray-500 mt-0.5">Avg Score</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section: Personal Information
// ---------------------------------------------------------------------------

function PersonalInfoSection({ user }: { user: User }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState('(213) 555-0192');
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <Card>
      <SectionHeader
        icon={<UserIcon className="w-4 h-4" />}
        title="Personal Information"
        description="Update your name, email, and contact details"
      />
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full Name</label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`${inputCls} pl-10`}
                placeholder="Your full name"
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputCls} pl-10`}
                placeholder="you@example.com"
              />
            </div>
          </div>
        </div>
        <div className="sm:max-w-xs">
          <label className={labelCls}>Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`${inputCls} pl-10`}
              placeholder="(555) 000-0000"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <SaveToast visible={saved} />
          <div className={saved ? '' : 'ml-auto'}>
            <Button
              variant="primary"
              size="sm"
              icon={<Save className="w-4 h-4" />}
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Password Change
// ---------------------------------------------------------------------------

function PasswordSection() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  function getStrength(pw: string): { label: string; color: string; width: string } {
    if (pw.length === 0) return { label: '', color: '', width: 'w-0' };
    if (pw.length < 6) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
    if (pw.length < 10) return { label: 'Fair', color: 'bg-amber-500', width: 'w-2/4' };
    if (pw.length < 14) return { label: 'Good', color: 'bg-sky-500', width: 'w-3/4' };
    return { label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
  }

  const strength = getStrength(next);

  function handleSave() {
    setError('');
    if (!current) { setError('Current password is required.'); return; }
    if (next.length < 8) { setError('New password must be at least 8 characters.'); return; }
    if (next !== confirm) { setError('Passwords do not match.'); return; }
    setSaved(true);
    setCurrent('');
    setNext('');
    setConfirm('');
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <Card>
      <SectionHeader
        icon={<Lock className="w-4 h-4" />}
        title="Change Password"
        description="Use a strong, unique password to keep your account secure"
        iconBg="bg-amber-500/10 border-amber-800/40"
        iconColor="text-amber-500"
      />
      <CardContent className="space-y-4">
        {/* Current password */}
        <div>
          <label className={labelCls}>Current Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            <input
              type={showCurrent ? 'text' : 'password'}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className={`${inputCls} pl-10 pr-10`}
              placeholder="••••••••"
            />
            <button
              onClick={() => setShowCurrent((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
              aria-label="Toggle current password visibility"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* New password */}
          <div>
            <label className={labelCls}>New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input
                type={showNext ? 'text' : 'password'}
                value={next}
                onChange={(e) => setNext(e.target.value)}
                className={`${inputCls} pl-10 pr-10`}
                placeholder="Min. 8 characters"
              />
              <button
                onClick={() => setShowNext((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                aria-label="Toggle new password visibility"
              >
                {showNext ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {/* Strength bar */}
            {next.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.width}`} />
                </div>
                <p className="text-xs text-gray-500">
                  Strength: <span className="font-medium text-gray-300">{strength.label}</span>
                </p>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label className={labelCls}>Confirm New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={`${inputCls} pl-10 pr-10 ${confirm && next && confirm !== next ? 'border-red-700 focus:border-red-500' : ''}`}
                placeholder="Repeat new password"
              />
              <button
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirm && next && confirm !== next && (
              <p className="text-xs text-red-400 mt-1.5">Passwords do not match</p>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/30 border border-red-900/40 rounded-lg px-3 py-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <SaveToast visible={saved} message="Password updated successfully" />
          <div className={saved ? '' : 'ml-auto'}>
            <Button
              variant="primary"
              size="sm"
              icon={<Save className="w-4 h-4" />}
              onClick={handleSave}
            >
              Update Password
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Notification Preferences
// ---------------------------------------------------------------------------

function NotificationSection() {
  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    studyReminders: true,
    weeklyReports: false,
    promotionalEmails: false,
  });
  const [saved, setSaved] = useState(false);

  function toggle(key: keyof typeof prefs) {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <Card>
      <SectionHeader
        icon={<Bell className="w-4 h-4" />}
        title="Notification Preferences"
        description="Control how and when we contact you"
        iconBg="bg-sky-500/10 border-sky-800/40"
        iconColor="text-sky-400"
      />
      <CardContent className="divide-y divide-gray-800/60">
        <ToggleSwitch
          checked={prefs.emailNotifications}
          onChange={() => toggle('emailNotifications')}
          label="Email Notifications"
          description="Receive important account and training updates via email"
        />
        <ToggleSwitch
          checked={prefs.studyReminders}
          onChange={() => toggle('studyReminders')}
          label="Daily Study Reminders"
          description="Get a reminder at your preferred time to keep your streak going"
        />
        <ToggleSwitch
          checked={prefs.weeklyReports}
          onChange={() => toggle('weeklyReports')}
          label="Weekly Progress Reports"
          description="Email summary of your scores and activity every Sunday"
        />
        <ToggleSwitch
          checked={prefs.promotionalEmails}
          onChange={() => toggle('promotionalEmails')}
          label="Promotional Emails"
          description="Offers, new features, and product announcements"
        />
        <div className="flex items-center justify-between pt-3">
          <SaveToast visible={saved} message="Notification preferences saved" />
          <div className={saved ? '' : 'ml-auto'}>
            <Button
              variant="primary"
              size="sm"
              icon={<Save className="w-4 h-4" />}
              onClick={handleSave}
            >
              Save Preferences
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Training Preferences
// ---------------------------------------------------------------------------

function TrainingPreferencesSection() {
  const [mode, setMode] = useState('practice');
  const [difficulty, setDifficulty] = useState('medium');
  const [dailyGoal, setDailyGoal] = useState('20');
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <Card>
      <SectionHeader
        icon={<Target className="w-4 h-4" />}
        title="Training Preferences"
        description="Customize your default training experience"
        iconBg="bg-violet-500/10 border-violet-800/40"
        iconColor="text-violet-400"
      />
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Default training mode */}
          <div>
            <label className={labelCls}>Default Training Mode</label>
            <div className="relative">
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className={selectCls}
              >
                <option value="practice">Practice</option>
                <option value="exam">Exam Simulation</option>
                <option value="scenario">Scenario-Based</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className={labelCls}>Difficulty Preference</label>
            <div className="relative">
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className={selectCls}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
                <option value="adaptive">Adaptive (AI)</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            </div>
          </div>

          {/* Daily goal */}
          <div>
            <label className={labelCls}>Daily Question Goal</label>
            <div className="relative">
              <select
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
                className={selectCls}
              >
                <option value="10">10 questions / day</option>
                <option value="20">20 questions / day</option>
                <option value="30">30 questions / day</option>
                <option value="50">50 questions / day</option>
                <option value="custom">Custom</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Goal indicator */}
        <div className="flex items-center gap-3 bg-gray-800/30 border border-gray-800 rounded-lg p-3">
          <Flame className="w-4 h-4 text-orange-400 shrink-0" />
          <p className="text-sm text-gray-400">
            At your current goal of <span className="font-semibold text-white">{dailyGoal} questions/day</span>,
            you will complete the full EMT bank in approximately{' '}
            <span className="font-semibold text-white">{Math.ceil(250 / Number(dailyGoal))} days</span>.
          </p>
        </div>

        <div className="flex items-center justify-between pt-1">
          <SaveToast visible={saved} message="Training preferences saved" />
          <div className={saved ? '' : 'ml-auto'}>
            <Button
              variant="primary"
              size="sm"
              icon={<Save className="w-4 h-4" />}
              onClick={handleSave}
            >
              Save Preferences
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Danger Zone
// ---------------------------------------------------------------------------

function DangerZoneSection({ user }: { user: User }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const CONFIRM_PHRASE = 'DELETE MY ACCOUNT';
  const isConfirmed = confirmText === CONFIRM_PHRASE;

  function handleDelete() {
    if (!isConfirmed) return;
    setDeleting(true);
    // Simulate async operation — in production this would call an API
    setTimeout(() => {
      setDeleting(false);
      setModalOpen(false);
    }, 1500);
  }

  return (
    <>
      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setConfirmText(''); }} title="Delete Account" size="sm">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-red-950/30 border border-red-900/40">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-300">This action cannot be undone.</p>
              <p className="text-xs text-gray-400 mt-1">
                Deleting your account will permanently remove all your training history, scores, and settings.
                Your subscription will be cancelled immediately with no refund.
              </p>
            </div>
          </div>

          <div>
            <label className={labelCls}>
              Type <span className="font-mono text-red-400">{CONFIRM_PHRASE}</span> to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className={inputCls}
              placeholder={CONFIRM_PHRASE}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => { setModalOpen(false); setConfirmText(''); }}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleting}
              disabled={!isConfirmed || deleting}
              icon={<Trash2 className="w-4 h-4" />}
              onClick={handleDelete}
            >
              Delete Account
            </Button>
          </div>
        </div>
      </Modal>

      <Card className="border-red-900/40">
        <SectionHeader
          icon={<Shield className="w-4 h-4" />}
          title="Danger Zone"
          description="Irreversible actions — proceed with caution"
          iconBg="bg-red-950/40 border-red-800/40"
          iconColor="text-red-400"
        />
        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-red-950/20 border border-red-900/30">
            <div>
              <p className="text-sm font-semibold text-red-300">Delete Account</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Permanently delete {user.name.split(' ')[0]}'s account and all associated data. This cannot be reversed.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={() => setModalOpen(true)}
              className="shrink-0"
            >
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------------
// Main ProfilePage
// ---------------------------------------------------------------------------

export function ProfilePage({ user, onNavigate }: ProfilePageProps) {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Profile</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your account settings and training preferences.</p>
        </div>

        {/* Profile header card */}
        <ProfileHeader user={user} />

        {/* Personal info */}
        <PersonalInfoSection user={user} />

        {/* Password */}
        <PasswordSection />

        {/* Notification prefs */}
        <NotificationSection />

        {/* Training prefs */}
        <TrainingPreferencesSection />

        {/* Danger zone */}
        <DangerZoneSection user={user} />

      </div>
    </div>
  );
}

export default ProfilePage;
