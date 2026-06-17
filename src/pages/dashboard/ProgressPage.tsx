import React, { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import {
  BookOpen,
  Clock,
  Target,
  Flame,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  ChevronRight,
  Trophy,
  Star,
  Zap,
  Award,
  Hash,
  Calendar,
  BarChart2,
  Brain,
  ListChecks,
  Shield,
  Lock,
} from 'lucide-react';

import type { ProgressData, ExamResult, TrainingType } from '../../types';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { StatCard } from '../../components/ui/StatCard';
import {
  formatDate,
  formatDuration,
  getScoreColor,
  getScoreLabel,
  getTrainingTypeLabel,
  getRelativeTime,
} from '../../utils/helpers';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ProgressPageProps {
  progress: ProgressData;
  examResults: ExamResult[];
  onNavigate: (path: string) => void;
}

// ---------------------------------------------------------------------------
// Local helpers
// ---------------------------------------------------------------------------

function getPassThreshold(): number {
  return 75;
}

function isPassing(score: number): boolean {
  return score >= getPassThreshold();
}

function getSeverity(index: number, total: number): 'high' | 'medium' | 'low' {
  const ratio = index / Math.max(total - 1, 1);
  if (ratio < 0.34) return 'high';
  if (ratio < 0.67) return 'medium';
  return 'low';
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

function getProgressBarColor(pct: number): 'green' | 'yellow' | 'red' | 'brand' {
  if (pct >= 85) return 'green';
  if (pct >= 60) return 'yellow';
  if (pct >= 40) return 'brand';
  return 'red';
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

interface RadarTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
}

function RadarTooltip({ active, payload }: RadarTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="text-white font-semibold">
        Score: <span className="text-red-400">{payload[0].value}%</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Achievement definitions
// ---------------------------------------------------------------------------

interface Achievement {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  earned: boolean;
  color: string;
  bgColor: string;
  borderColor: string;
}

function buildAchievements(progress: ProgressData, examResults: ExamResult[]): Achievement[] {
  const hasPerfect = examResults.some((r) => r.score === 100);
  const totalQuestions = examResults.reduce((acc, r) => acc + r.totalQuestions, 0);

  return [
    {
      id: 'first-exam',
      label: 'First Exam',
      description: 'Completed your first exam',
      icon: <Trophy className="w-5 h-5" />,
      earned: examResults.length >= 1,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-700/40',
    },
    {
      id: 'streak-5',
      label: '5-Day Streak',
      description: 'Studied 5 days in a row',
      icon: <Flame className="w-5 h-5" />,
      earned: progress.streakDays >= 5,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-700/40',
    },
    {
      id: 'perfect-score',
      label: 'Perfect Score',
      description: 'Scored 100% on an exam',
      icon: <Star className="w-5 h-5" />,
      earned: hasPerfect,
      color: 'text-yellow-300',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-600/40',
    },
    {
      id: '100-questions',
      label: '100 Questions',
      description: 'Answered 100 questions total',
      icon: <Hash className="w-5 h-5" />,
      earned: totalQuestions >= 100,
      color: 'text-sky-400',
      bgColor: 'bg-sky-500/10',
      borderColor: 'border-sky-700/40',
    },
    {
      id: 'streak-10',
      label: '10-Day Streak',
      description: 'Studied 10 days in a row',
      icon: <Zap className="w-5 h-5" />,
      earned: progress.streakDays >= 10,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-700/40',
    },
    {
      id: 'high-scorer',
      label: 'High Scorer',
      description: 'Averaged 85%+ overall',
      icon: <Award className="w-5 h-5" />,
      earned: progress.averageScore >= 85,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-700/40',
    },
    {
      id: '25-sessions',
      label: '25 Sessions',
      description: 'Completed 25 training sessions',
      icon: <Calendar className="w-5 h-5" />,
      earned: progress.totalSessions >= 25,
      color: 'text-red-400',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-700/40',
    },
    {
      id: 'all-categories',
      label: 'All Categories',
      description: 'Practiced every certification type',
      icon: <Shield className="w-5 h-5" />,
      earned: Object.keys(progress.categoryProgress).length >= 5,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10',
      borderColor: 'border-indigo-700/40',
    },
  ];
}

// ---------------------------------------------------------------------------
// Study recommendations (mock)
// ---------------------------------------------------------------------------

interface Recommendation {
  topic: string;
  description: string;
  estimatedMinutes: number;
  priority: 'high' | 'medium' | 'low';
  type: TrainingType;
}

function buildRecommendations(progress: ProgressData): Recommendation[] {
  const recs: Recommendation[] = [];

  if (progress.weakAreas.includes('Cardiology') || progress.weakAreas.includes('12-Lead Interpretation')) {
    recs.push({
      topic: 'Advanced Cardiac Life Support',
      description: 'Review ACLS algorithms, 12-lead interpretation, and cardiac arrest management.',
      estimatedMinutes: 45,
      priority: 'high',
      type: 'paramedic',
    });
  }

  if (progress.weakAreas.includes('Airway Management')) {
    recs.push({
      topic: 'Airway Management Mastery',
      description: 'Practice OPA/NPA sizing, BVM technique, and RSI indications.',
      estimatedMinutes: 30,
      priority: 'high',
      type: 'emt',
    });
  }

  if (progress.weakAreas.includes('Hazmat Operations')) {
    recs.push({
      topic: 'HazMat Operations & ERG',
      description: 'Study NFPA 704, DOT placards, and ERG guide usage for UN numbers.',
      estimatedMinutes: 40,
      priority: 'medium',
      type: 'firefighter-2',
    });
  }

  if (progress.categoryProgress['Paramedic'] !== undefined && progress.categoryProgress['Paramedic'] < 75) {
    recs.push({
      topic: 'Paramedic Pharmacology',
      description: 'Focus on drug doses, contraindications, and antidotes covered on the NREMT.',
      estimatedMinutes: 60,
      priority: 'high',
      type: 'paramedic',
    });
  }

  recs.push({
    topic: 'Oral Board Scenario Drills',
    description: 'Practice structured responses using the STAR method for command scenarios.',
    estimatedMinutes: 35,
    priority: 'medium',
    type: 'oral-board',
  });

  recs.push({
    topic: 'Fire Behavior & Ventilation',
    description: 'Review fire development stages, flashover indicators, and PPV placement.',
    estimatedMinutes: 25,
    priority: 'low',
    type: 'firefighter-1',
  });

  return recs;
}

// ---------------------------------------------------------------------------
// Section: Overview Stats
// ---------------------------------------------------------------------------

interface OverviewStatsProps {
  progress: ProgressData;
}

function OverviewStats({ progress }: OverviewStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      <StatCard
        icon={<BookOpen className="w-5 h-5" />}
        title="Total Sessions"
        value={progress.totalSessions}
        change={{ value: 12, positive: true }}
      />
      <StatCard
        icon={<Clock className="w-5 h-5" />}
        title="Study Hours"
        value={`${progress.totalHours}h`}
        change={{ value: 8, positive: true }}
      />
      <StatCard
        icon={<Target className="w-5 h-5" />}
        title="Average Score"
        value={`${progress.averageScore}%`}
        change={{ value: 5, positive: true }}
      />
      <StatCard
        icon={<Flame className="w-5 h-5" />}
        title="Streak Days"
        value={progress.streakDays}
        change={{ value: 3, positive: true }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section: Score Trend Chart
// ---------------------------------------------------------------------------

interface ScoreTrendChartProps {
  recentScores: ProgressData['recentScores'];
}

function ScoreTrendChart({ recentScores }: ScoreTrendChartProps) {
  const chartData = useMemo(
    () =>
      recentScores.map((s) => ({
        date: s.date,
        score: s.score,
        type: s.type,
        label: formatDate(s.date).replace(/,\s*\d{4}$/, ''),
      })),
    [recentScores],
  );

  const avg = useMemo(() => {
    if (!chartData.length) return 0;
    return Math.round(chartData.reduce((acc, d) => acc + d.score, 0) / chartData.length);
  }, [chartData]);

  const trend = useMemo(() => {
    if (chartData.length < 2) return 0;
    return chartData[chartData.length - 1].score - chartData[0].score;
  }, [chartData]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Score Trend</h2>
              <p className="text-xs text-gray-500">Last {recentScores.length} sessions</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-gray-500">Avg</p>
              <p className="text-sm font-bold text-white">{avg}%</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Trend</p>
              <p className={`text-sm font-bold ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {trend >= 0 ? '+' : ''}{trend}%
              </p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-2 pb-4">
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-600 text-sm">
            No session data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreTrendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3} />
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
                domain={[40, 100]}
                tick={{ fill: '#9ca3af', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip content={<ScoreTooltip />} />
              {/* Pass threshold reference line via a second area at 75 */}
              <Area
                type="monotone"
                dataKey="score"
                stroke="#dc2626"
                strokeWidth={2.5}
                fill="url(#scoreTrendGradient)"
                dot={{ fill: '#dc2626', r: 3.5, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#ef4444', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
        <div className="mt-3 flex items-center gap-3 px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded bg-red-600 inline-block" />
            <span className="text-xs text-gray-500">Score history</span>
          </div>
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs text-gray-500">Pass threshold:</span>
            <span className="text-xs font-semibold text-emerald-400">75%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Category Performance (Radar)
// ---------------------------------------------------------------------------

interface CategoryPerformanceProps {
  categoryProgress: Record<string, number>;
}

function CategoryPerformance({ categoryProgress }: CategoryPerformanceProps) {
  const radarData = useMemo(
    () =>
      Object.entries(categoryProgress).map(([subject, value]) => ({
        subject,
        value,
        fullMark: 100,
      })),
    [categoryProgress],
  );

  const barEntries = useMemo(
    () => Object.entries(categoryProgress).sort(([, a], [, b]) => b - a),
    [categoryProgress],
  );

  return (
    <Card>
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
          <BarChart2 className="w-4 h-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Category Performance</h2>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Radar chart */}
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData} margin={{ top: 8, right: 24, bottom: 8, left: 24 }}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#9ca3af', fontSize: 10 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: '#6b7280', fontSize: 9 }}
                  tickCount={4}
                />
                <Radar
                  name="Score"
                  dataKey="value"
                  stroke="#dc2626"
                  fill="#dc2626"
                  fillOpacity={0.18}
                  strokeWidth={2}
                  dot={{ fill: '#dc2626', r: 3, strokeWidth: 0 }}
                />
                <Tooltip content={<RadarTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Bar breakdown */}
          <div className="space-y-3 flex flex-col justify-center">
            {barEntries.map(([category, pct]) => (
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
        </div>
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
  const severityConfig = {
    high: {
      label: 'High Priority',
      dot: 'bg-red-500',
      bg: 'bg-red-950/20 border-red-900/30',
      text: 'text-red-400',
      badgeCls: 'bg-red-950/60 text-red-400 border border-red-800/60',
    },
    medium: {
      label: 'Medium Priority',
      dot: 'bg-amber-500',
      bg: 'bg-amber-950/15 border-amber-900/25',
      text: 'text-amber-400',
      badgeCls: 'bg-amber-950/60 text-amber-400 border border-amber-800/60',
    },
    low: {
      label: 'Low Priority',
      dot: 'bg-sky-500',
      bg: 'bg-sky-950/10 border-sky-900/20',
      text: 'text-sky-400',
      badgeCls: 'bg-sky-950/60 text-sky-400 border border-sky-800/60',
    },
  };

  return (
    <Card>
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-800/40 flex items-center justify-center text-amber-500 shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Weak Areas</h2>
        <span className="ml-auto text-xs text-gray-500">{weakAreas.length} identified</span>
      </CardHeader>
      <CardContent>
        {weakAreas.length === 0 ? (
          <div className="flex items-center gap-2.5 py-3 text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="text-sm">No weak areas identified — excellent work!</span>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {weakAreas.map((area, i) => {
              const sev = getSeverity(i, weakAreas.length);
              const cfg = severityConfig[sev];
              return (
                <li
                  key={area}
                  className={`flex items-center justify-between gap-3 p-3 rounded-lg border ${cfg.bg}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="text-sm text-gray-200 font-medium">{area}</span>
                      <span className={`ml-2 text-xs ${cfg.text} hidden sm:inline`}>{cfg.label}</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate('/training/practice')}
                    className="shrink-0 !text-red-400 !border-red-700 hover:!bg-red-500/10 whitespace-nowrap"
                  >
                    Practice Now
                    <ChevronRight className="w-3 h-3 ml-0.5" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Strong Areas
// ---------------------------------------------------------------------------

interface StrongAreasCardProps {
  strongAreas: string[];
}

function StrongAreasCard({ strongAreas }: StrongAreasCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-800/40 flex items-center justify-center text-emerald-500 shrink-0">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Strong Areas</h2>
        <span className="ml-auto text-xs text-gray-500">{strongAreas.length} mastered</span>
      </CardHeader>
      <CardContent>
        {strongAreas.length === 0 ? (
          <p className="text-sm text-gray-500">Keep studying — your strengths will appear here.</p>
        ) : (
          <ul className="space-y-2">
            {strongAreas.map((area) => (
              <li
                key={area}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-950/15 border border-emerald-900/25"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-sm text-gray-200">{area}</span>
                <span className="ml-auto text-xs font-semibold text-emerald-400">Proficient</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Recent Exam History
// ---------------------------------------------------------------------------

interface ExamHistoryProps {
  examResults: ExamResult[];
}

function ExamHistory({ examResults }: ExamHistoryProps) {
  const displayed = examResults.slice(0, 8);

  return (
    <Card>
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
          <ListChecks className="w-4 h-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Recent Exam History</h2>
        <span className="ml-auto text-xs text-gray-500">{examResults.length} total</span>
      </CardHeader>
      <CardContent className="p-0">
        {displayed.length === 0 ? (
          <p className="px-5 py-4 text-sm text-gray-600">No exams completed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800/80">
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Questions</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Time</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Date</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {displayed.map((result) => (
                  <tr
                    key={result.id}
                    className="hover:bg-gray-800/20 transition-colors duration-100"
                  >
                    <td className="px-5 py-3">
                      <Badge variant={getTypeBadgeVariant(result.type)} size="sm">
                        {getTrainingTypeLabel(result.type)}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`font-bold tabular-nums ${getScoreColor(result.score)}`}>
                        {result.score}%
                      </span>
                    </td>
                    <td className="px-3 py-3 text-gray-400 tabular-nums hidden sm:table-cell">
                      {result.correctAnswers}/{result.totalQuestions}
                    </td>
                    <td className="px-3 py-3 text-gray-400 hidden md:table-cell">
                      {formatDuration(result.timeSpent)}
                    </td>
                    <td className="px-3 py-3 text-gray-500 text-xs hidden lg:table-cell">
                      {getRelativeTime(result.completedAt)}
                    </td>
                    <td className="px-3 py-3">
                      {isPassing(result.score) ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                          Pass
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-950/60 text-red-400 border border-red-800/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400" aria-hidden="true" />
                          Fail
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Study Recommendations
// ---------------------------------------------------------------------------

interface StudyRecommendationsProps {
  progress: ProgressData;
  onNavigate: (path: string) => void;
}

function StudyRecommendations({ progress, onNavigate }: StudyRecommendationsProps) {
  const recommendations = useMemo(() => buildRecommendations(progress), [progress]);

  const priorityConfig = {
    high: {
      label: 'High',
      badgeCls: 'bg-red-950/60 text-red-400 border border-red-800/60',
      dot: 'bg-red-500',
      ring: 'border-red-900/30',
      bg: 'bg-red-950/10',
    },
    medium: {
      label: 'Medium',
      badgeCls: 'bg-amber-950/60 text-amber-400 border border-amber-800/60',
      dot: 'bg-amber-500',
      ring: 'border-amber-900/25',
      bg: 'bg-amber-950/8',
    },
    low: {
      label: 'Low',
      badgeCls: 'bg-gray-800 text-gray-400 border border-gray-700',
      dot: 'bg-gray-500',
      ring: 'border-gray-800/60',
      bg: 'bg-gray-800/20',
    },
  };

  return (
    <Card>
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
          <Brain className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-white">Study Recommendations</h2>
          <p className="text-xs text-gray-500">Personalized based on your performance</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recommendations.map((rec, i) => {
            const cfg = priorityConfig[rec.priority];
            return (
              <div
                key={i}
                className={`flex items-start gap-4 p-4 rounded-xl border ${cfg.ring} ${cfg.bg} group`}
              >
                {/* Priority dot */}
                <div className="flex flex-col items-center gap-1.5 pt-0.5 shrink-0">
                  <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
                  <span className="text-gray-700 text-xs tabular-nums">#{i + 1}</span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-white">{rec.topic}</p>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${cfg.badgeCls}`}>
                        {cfg.label}
                      </span>
                      <Badge variant={getTypeBadgeVariant(rec.type)} size="sm">
                        {getTrainingTypeLabel(rec.type)}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">{rec.description}</p>
                  <div className="flex items-center gap-4 mt-2.5">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      ~{rec.estimatedMinutes} min
                    </div>
                    <button
                      onClick={() => onNavigate(`/training/${rec.type}`)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors duration-150 flex items-center gap-0.5 font-medium"
                    >
                      Start studying
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section: Achievement Badges
// ---------------------------------------------------------------------------

interface AchievementsGridProps {
  progress: ProgressData;
  examResults: ExamResult[];
}

function AchievementsGrid({ progress, examResults }: AchievementsGridProps) {
  const achievements = useMemo(
    () => buildAchievements(progress, examResults),
    [progress, examResults],
  );

  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <Card>
      <CardHeader>
        <div className="w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-800/40 flex items-center justify-center text-yellow-500 shrink-0">
          <Trophy className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-white">Achievement Badges</h2>
          <p className="text-xs text-gray-500">{earnedCount} of {achievements.length} unlocked</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={[
                'relative flex flex-col items-center gap-2.5 p-4 rounded-xl border text-center',
                'transition-all duration-200',
                achievement.earned
                  ? `${achievement.bgColor} ${achievement.borderColor} hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30`
                  : 'bg-gray-900/30 border-gray-800/50 opacity-50 grayscale',
              ].join(' ')}
            >
              {/* Icon */}
              <div
                className={[
                  'w-12 h-12 rounded-full flex items-center justify-center',
                  achievement.earned
                    ? `${achievement.bgColor} ${achievement.color}`
                    : 'bg-gray-800 text-gray-600',
                ].join(' ')}
              >
                {achievement.earned ? achievement.icon : <Lock className="w-5 h-5" />}
              </div>

              {/* Label */}
              <div>
                <p className={`text-xs font-semibold ${achievement.earned ? 'text-gray-200' : 'text-gray-600'}`}>
                  {achievement.label}
                </p>
                <p className={`text-xs mt-0.5 leading-tight ${achievement.earned ? 'text-gray-400' : 'text-gray-700'}`}>
                  {achievement.description}
                </p>
              </div>

              {/* Earned badge */}
              {achievement.earned && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-gray-900 flex items-center justify-center">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-5">
          <ProgressBar
            value={Math.round((earnedCount / achievements.length) * 100)}
            label="Overall Achievement Progress"
            showPercentage
            color="green"
            size="md"
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main ProgressPage
// ---------------------------------------------------------------------------

export function ProgressPage({ progress, examResults, onNavigate }: ProgressPageProps) {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Progress Analytics</h1>
            <p className="text-sm text-gray-400 mt-1">Track your performance and identify areas for improvement</p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => onNavigate('/training')}
            icon={<Zap className="w-4 h-4" />}
          >
            Start Training
          </Button>
        </div>

        {/* Overview stats */}
        <OverviewStats progress={progress} />

        {/* Score trend (full width) */}
        <ScoreTrendChart recentScores={progress.recentScores} />

        {/* Category Performance (full width) */}
        <CategoryPerformance categoryProgress={progress.categoryProgress} />

        {/* Weak / Strong areas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
          <WeakAreasCard weakAreas={progress.weakAreas} onNavigate={onNavigate} />
          <StrongAreasCard strongAreas={progress.strongAreas} />
        </div>

        {/* Exam history (full width) */}
        <ExamHistory examResults={examResults} />

        {/* Study recommendations */}
        <StudyRecommendations progress={progress} onNavigate={onNavigate} />

        {/* Achievement badges */}
        <AchievementsGrid progress={progress} examResults={examResults} />

      </div>
    </div>
  );
}

export default ProgressPage;
