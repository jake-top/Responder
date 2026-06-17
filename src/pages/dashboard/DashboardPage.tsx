import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import type { ProgressData, ExamResult, TrainingType } from '../../types';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { StatCard } from '../../components/ui/StatCard';
import {
  formatDate,
  getRelativeTime,
  getScoreColor,
  getScoreLabel,
  getTrainingTypeLabel,
} from '../../utils/helpers';
import { trainingTypes } from '../../data/trainingConfig';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface DashboardPageProps {
  userName: string;
  progress: ProgressData;
  recentResults: ExamResult[];
  onNavigate: (path: string) => void;
}

// ---------------------------------------------------------------------------
// Inline SVG icon primitives (lucide-style, no external dep assumed)
// ---------------------------------------------------------------------------

function IconBookOpen({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function IconClock({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function IconTarget({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function IconFlame({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

function IconWarning({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function IconArrowRight({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function IconPlay({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
      className={className} aria-hidden="true">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

function IconZap({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

// Map training config icon name -> component
function TrainingIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'MessageSquare':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={className} aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case 'Heart':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={className} aria-hidden="true">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case 'Activity':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={className} aria-hidden="true">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case 'Flame':
      return <IconFlame className={className} />;
    case 'Shield':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={className} aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    default:
      return <IconZap className={className} />;
  }
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function getFirstName(fullName: string): string {
  return fullName.split(' ')[0] ?? fullName;
}

function getTypeRoute(type: TrainingType): string {
  return `/training/${type}`;
}

function getProgressBarColor(pct: number): 'green' | 'yellow' | 'red' | 'brand' {
  if (pct >= 85) return 'green';
  if (pct >= 60) return 'yellow';
  if (pct >= 40) return 'brand';
  return 'red';
}

function getTypeBadgeVariant(type: TrainingType): 'default' | 'danger' | 'warning' | 'info' | 'success' {
  switch (type) {
    case 'oral-board': return 'default';
    case 'emt': return 'danger';
    case 'paramedic': return 'warning';
    case 'firefighter-1': return 'warning';
    case 'firefighter-2': return 'info';
    default: return 'default';
  }
}

// ---------------------------------------------------------------------------
// Custom recharts tooltip
// ---------------------------------------------------------------------------

interface TooltipPayloadEntry {
  value: number;
  payload?: { type?: string };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}

function ScoreTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  const type = entry.payload?.type ?? '';
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-white font-semibold">
        Score: <span className="text-red-400">{entry.value}%</span>
      </p>
      {type && (
        <p className="text-gray-500 mt-0.5">{getTrainingTypeLabel(type as TrainingType)}</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section: Welcome Banner
// ---------------------------------------------------------------------------

interface WelcomeBannerProps {
  userName: string;
  streakDays: number;
  onNavigate: (path: string) => void;
}

function WelcomeBanner({ userName, streakDays, onNavigate }: WelcomeBannerProps) {
  const firstName = getFirstName(userName);
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-red-950/20 p-6 md:p-8 animate-fade-in">
      {/* Background accents */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-red-600/8 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-48 h-32 rounded-full bg-red-800/6 blur-2xl" />
      </div>

      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* Greeting block */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              {greeting}, {firstName}!
            </h1>
            {streakDays > 0 && (
              <span className="inline-flex items-center gap-1.5 bg-orange-500/15 border border-orange-500/30 text-orange-400 text-sm font-semibold px-3 py-1 rounded-full">
                <IconFlame className="w-3.5 h-3.5" />
                {streakDays}-day streak
              </span>
            )}
          </div>
          <p className="text-gray-400 text-sm md:text-base max-w-lg">
            Ready to continue your training? Pick up where you left off or start a new session.
          </p>
        </div>

        {/* Quick-start buttons */}
        <div className="flex flex-wrap gap-2 shrink-0">
          {trainingTypes.slice(0, 3).map((cfg) => (
            <button
              key={cfg.type}
              onClick={() => onNavigate(getTypeRoute(cfg.type))}
              className={[
                'inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold',
                'border transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg',
                cfg.bgColor,
                cfg.borderColor,
                cfg.color,
              ].join(' ')}
            >
              <TrainingIcon name={cfg.icon} className="w-3.5 h-3.5" />
              {cfg.shortTitle}
            </button>
          ))}
          {trainingTypes.slice(3).map((cfg) => (
            <button
              key={cfg.type}
              onClick={() => onNavigate(getTypeRoute(cfg.type))}
              className={[
                'inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold',
                'border transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg',
                cfg.bgColor,
                cfg.borderColor,
                cfg.color,
              ].join(' ')}
            >
              <TrainingIcon name={cfg.icon} className="w-3.5 h-3.5" />
              {cfg.shortTitle}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section: Score Trend Chart
// ---------------------------------------------------------------------------

interface ScoreTrendCardProps {
  recentScores: ProgressData['recentScores'];
}

function ScoreTrendCard({ recentScores }: ScoreTrendCardProps) {
  const chartData = useMemo(
    () =>
      recentScores.map((s) => ({
        date: s.date,
        score: s.score,
        type: s.type,
        label: formatDate(s.date).replace(/,\s*\d{4}$/, ''), // "Jun 17"
      })),
    [recentScores],
  );

  return (
    <Card className="animate-fade-in stagger-3">
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500">
              <IconTarget className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-white">Score Trend</h2>
          </div>
          <span className="text-xs text-gray-500">Last {recentScores.length} sessions</span>
        </div>
      </CardHeader>
      <CardContent className="pt-2 pb-4">
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-600 text-sm">
            No session data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#dc2626" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#9ca3af', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#9ca3af', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip content={<ScoreTooltip />} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#dc2626"
                strokeWidth={2.5}
                fill="url(#scoreGradient)"
                dot={{ fill: '#dc2626', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#ef4444', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Category Progress
// ---------------------------------------------------------------------------

interface CategoryProgressCardProps {
  categoryProgress: Record<string, number>;
}

function CategoryProgressCard({ categoryProgress }: CategoryProgressCardProps) {
  const entries = Object.entries(categoryProgress).sort(([, a], [, b]) => b - a);

  return (
    <Card className="animate-fade-in stagger-4">
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
          <IconBookOpen className="w-4 h-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Category Progress</h2>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-gray-600 text-sm">No category data yet.</p>
        ) : (
          <div className="space-y-4">
            {entries.map(([category, pct]) => (
              <ProgressBar
                key={category}
                value={pct}
                label={category}
                showPercentage
                color={getProgressBarColor(pct)}
                size="md"
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Recent Activity
// ---------------------------------------------------------------------------

interface RecentActivityCardProps {
  results: ExamResult[];
  onNavigate: (path: string) => void;
}

function RecentActivityCard({ results, onNavigate }: RecentActivityCardProps) {
  const displayed = results.slice(0, 4);

  return (
    <Card className="animate-fade-in stagger-4">
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
              <IconClock className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-white">Recent Activity</h2>
          </div>
          <button
            onClick={() => onNavigate('/history')}
            className="text-xs text-gray-500 hover:text-red-400 transition-colors duration-150 flex items-center gap-1"
          >
            View all <IconArrowRight className="w-3 h-3" />
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {displayed.length === 0 ? (
          <p className="text-gray-600 text-sm">No sessions completed yet.</p>
        ) : (
          <ul className="space-y-3">
            {displayed.map((result) => (
              <li
                key={result.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30 border border-gray-800/60 hover:border-gray-700/80 transition-colors duration-150"
              >
                {/* Type badge */}
                <Badge variant={getTypeBadgeVariant(result.type)} size="sm">
                  {getTrainingTypeLabel(result.type)}
                </Badge>

                {/* Score */}
                <span className={`ml-auto text-sm font-bold tabular-nums ${getScoreColor(result.score)}`}>
                  {result.score}%
                </span>

                {/* Separator */}
                <span className="text-gray-700">·</span>

                {/* Date */}
                <span
                  className="text-xs text-gray-500 shrink-0"
                  title={formatDate(result.completedAt)}
                >
                  {getRelativeTime(result.completedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Weak Areas
// ---------------------------------------------------------------------------

interface WeakAreasCardProps {
  weakAreas: string[];
  onNavigate: (path: string) => void;
}

function WeakAreasCard({ weakAreas, onNavigate }: WeakAreasCardProps) {
  return (
    <Card className="animate-fade-in stagger-5">
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-800/40 flex items-center justify-center text-amber-500 shrink-0">
          <IconWarning className="w-4 h-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Areas Needing Work</h2>
      </CardHeader>
      <CardContent>
        {weakAreas.length === 0 ? (
          <p className="text-gray-600 text-sm">No weak areas identified yet — keep training!</p>
        ) : (
          <ul className="space-y-2.5">
            {weakAreas.map((area) => (
              <li
                key={area}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-amber-950/20 border border-amber-900/30"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <IconWarning className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="text-sm text-gray-300 truncate">{area}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('/training/practice')}
                  className="shrink-0 !text-amber-400 !border-amber-700 hover:!bg-amber-500/10"
                >
                  Start Practice
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Quick Actions
// ---------------------------------------------------------------------------

interface QuickActionsCardProps {
  onNavigate: (path: string) => void;
}

function QuickActionsCard({ onNavigate }: QuickActionsCardProps) {
  return (
    <Card className="animate-fade-in stagger-6">
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
          <IconZap className="w-4 h-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Quick Actions</h2>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {trainingTypes.map((cfg) => (
            <button
              key={cfg.type}
              onClick={() => onNavigate(getTypeRoute(cfg.type))}
              className={[
                'group relative flex items-start gap-3 p-4 rounded-xl text-left',
                'border transition-all duration-200 ease-in-out',
                'hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40',
                cfg.bgColor,
                cfg.borderColor,
              ].join(' ')}
            >
              {/* Icon */}
              <div
                className={[
                  'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                  'bg-gray-900/60 border border-gray-800/60',
                  cfg.color,
                ].join(' ')}
              >
                <TrainingIcon name={cfg.icon} className="w-4.5 h-4.5" />
              </div>

              {/* Text */}
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${cfg.color}`}>{cfg.shortTitle}</p>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                  {cfg.modes[0]?.description ?? cfg.description}
                </p>
              </div>

              {/* Arrow */}
              <IconArrowRight
                className={[
                  'w-4 h-4 shrink-0 mt-0.5 opacity-0 -translate-x-1',
                  'group-hover:opacity-100 group-hover:translate-x-0',
                  'transition-all duration-200',
                  cfg.color,
                ].join(' ')}
              />
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main DashboardPage
// ---------------------------------------------------------------------------

export function DashboardPage({
  userName,
  progress,
  recentResults,
  onNavigate,
}: DashboardPageProps) {
  const {
    totalSessions,
    totalHours,
    averageScore,
    streakDays,
    weakAreas,
    recentScores,
    categoryProgress,
  } = progress;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* ---- Welcome Banner ---- */}
        <WelcomeBanner
          userName={userName}
          streakDays={streakDays}
          onNavigate={onNavigate}
        />

        {/* ---- Stats Row ---- */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <div className="animate-fade-in stagger-1">
            <StatCard
              icon={<IconBookOpen />}
              title="Total Sessions"
              value={totalSessions}
              change={{ value: 12, positive: true }}
            />
          </div>
          <div className="animate-fade-in stagger-2">
            <StatCard
              icon={<IconClock />}
              title="Study Hours"
              value={`${totalHours}h`}
              change={{ value: 8, positive: true }}
            />
          </div>
          <div className="animate-fade-in stagger-3">
            <StatCard
              icon={<IconTarget />}
              title="Average Score"
              value={`${averageScore}%`}
              change={{ value: 5, positive: true }}
            />
          </div>
          <div className="animate-fade-in stagger-4">
            <StatCard
              icon={<IconFlame />}
              title="Day Streak"
              value={streakDays}
              change={{ value: 3, positive: true }}
            />
          </div>
        </div>

        {/* ---- Main Content Grid ---- */}
        {/* Row 1: Chart (wider) + Category Progress */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 md:gap-5">
          <div className="xl:col-span-3">
            <ScoreTrendCard recentScores={recentScores} />
          </div>
          <div className="xl:col-span-2">
            <CategoryProgressCard categoryProgress={categoryProgress} />
          </div>
        </div>

        {/* Row 2: Recent Activity + Weak Areas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
          <RecentActivityCard results={recentResults} onNavigate={onNavigate} />
          <WeakAreasCard weakAreas={weakAreas} onNavigate={onNavigate} />
        </div>

        {/* Row 3: Quick Actions — full width */}
        <QuickActionsCard onNavigate={onNavigate} />

      </div>
    </div>
  );
}

export default DashboardPage;
