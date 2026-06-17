import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  ClipboardList,
  Heart,
  Activity,
  Flame,
  Shield,
  Clock,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  X,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowLeft,
  Trophy,
  AlertCircle,
  Settings,
  Timer,
  Hash,
  BarChart3,
  ChevronDown,
} from 'lucide-react';

import type { ExamQuestion, TrainingType } from '../../types';
import {
  emtQuestions,
  paramedicQuestions,
  firefighter1Questions,
  firefighter2Questions,
} from '../../data/mockData';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ExamPageProps {
  onNavigate: (path: string) => void;
}

type ExamState = 'selection' | 'active' | 'results';
type Difficulty = 'all' | 'easy' | 'medium' | 'hard';

interface ExamConfig {
  type: TrainingType;
  questionCount: 10 | 20 | 30;
  timerEnabled: boolean;
  timeLimitMinutes: number;
  difficulty: Difficulty;
}

interface UserAnswer {
  questionIndex: number;
  selectedOption: number | null;
  flagged: boolean;
  timeSpent: number; // seconds on this question
}

interface ExamSession {
  questions: ExamQuestion[];
  answers: UserAnswer[];
  startTime: number;
  config: ExamConfig;
}

interface CategoryResult {
  name: string;
  correct: number;
  total: number;
}

// ---------------------------------------------------------------------------
// Exam type definitions
// ---------------------------------------------------------------------------

interface ExamTypeConfig {
  type: TrainingType;
  title: string;
  shortTitle: string;
  icon: React.ReactNode;
  color: string;
  borderColor: string;
  bgColor: string;
  iconBg: string;
  questions: ExamQuestion[];
  estimatedMinutes: number;
  difficulty: string;
}

const EXAM_TYPES: ExamTypeConfig[] = [
  {
    type: 'emt',
    title: 'EMT Certification',
    shortTitle: 'EMT',
    icon: <Heart className="w-6 h-6" />,
    color: 'text-red-400',
    borderColor: 'border-red-900/40',
    bgColor: 'bg-red-950/20 hover:bg-red-950/35',
    iconBg: 'bg-red-600/15 border-red-900/40 text-red-400',
    questions: emtQuestions,
    estimatedMinutes: 45,
    difficulty: 'Intermediate',
  },
  {
    type: 'paramedic',
    title: 'Paramedic Certification',
    shortTitle: 'Paramedic',
    icon: <Activity className="w-6 h-6" />,
    color: 'text-amber-400',
    borderColor: 'border-amber-900/40',
    bgColor: 'bg-amber-950/20 hover:bg-amber-950/35',
    iconBg: 'bg-amber-600/15 border-amber-900/40 text-amber-400',
    questions: paramedicQuestions,
    estimatedMinutes: 60,
    difficulty: 'Advanced',
  },
  {
    type: 'firefighter-1',
    title: 'Firefighter I',
    shortTitle: 'FF I',
    icon: <Flame className="w-6 h-6" />,
    color: 'text-orange-400',
    borderColor: 'border-orange-900/40',
    bgColor: 'bg-orange-950/20 hover:bg-orange-950/35',
    iconBg: 'bg-orange-600/15 border-orange-900/40 text-orange-400',
    questions: firefighter1Questions,
    estimatedMinutes: 40,
    difficulty: 'Intermediate',
  },
  {
    type: 'firefighter-2',
    title: 'Firefighter II',
    shortTitle: 'FF II',
    icon: <Shield className="w-6 h-6" />,
    color: 'text-blue-400',
    borderColor: 'border-blue-900/40',
    bgColor: 'bg-blue-950/20 hover:bg-blue-950/35',
    iconBg: 'bg-blue-600/15 border-blue-900/40 text-blue-400',
    questions: firefighter2Questions,
    estimatedMinutes: 50,
    difficulty: 'Advanced',
  },
];

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function getScoreColor(pct: number): string {
  if (pct >= 90) return 'text-emerald-400';
  if (pct >= 70) return 'text-green-400';
  if (pct >= 50) return 'text-amber-400';
  return 'text-red-400';
}

function getScoreRingColor(pct: number): string {
  if (pct >= 90) return '#10b981';
  if (pct >= 70) return '#22c55e';
  if (pct >= 50) return '#f59e0b';
  return '#ef4444';
}

function getProgressBarColor(pct: number): 'green' | 'yellow' | 'red' | 'brand' {
  if (pct >= 70) return 'green';
  if (pct >= 50) return 'yellow';
  return 'red';
}

function getDifficultyBadge(diff: ExamQuestion['difficulty']): { label: string; cls: string } {
  switch (diff) {
    case 'easy':   return { label: 'Easy',   cls: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/50' };
    case 'medium': return { label: 'Medium', cls: 'text-amber-400   bg-amber-950/40   border-amber-800/50' };
    case 'hard':   return { label: 'Hard',   cls: 'text-red-400     bg-red-950/40     border-red-800/50' };
  }
}

// ---------------------------------------------------------------------------
// Score Circle SVG
// ---------------------------------------------------------------------------

function ScoreCircle({ percentage }: { percentage: number }) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const color = getScoreRingColor(percentage);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="144" height="144" className="-rotate-90">
        <circle
          cx="72" cy="72" r={radius}
          fill="none"
          stroke="#1f2937"
          strokeWidth="10"
        />
        <circle
          cx="72" cy="72" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out, stroke 0.5s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-bold tabular-nums ${getScoreColor(percentage)}`}>
          {percentage}%
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// State 1: Exam Selection
// ---------------------------------------------------------------------------

interface SelectionConfig {
  questionCount: 10 | 20 | 30;
  timerEnabled: boolean;
  timeLimitMinutes: number;
  difficulty: Difficulty;
}

interface ExamSelectionProps {
  onStart: (type: TrainingType, config: SelectionConfig) => void;
}

function ExamSelection({ onStart }: ExamSelectionProps) {
  const [selected, setSelected] = useState<TrainingType | null>(null);
  const [questionCount, setQuestionCount] = useState<10 | 20 | 30>(20);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(30);
  const [difficulty, setDifficulty] = useState<Difficulty>('all');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const selectedType = EXAM_TYPES.find((t) => t.type === selected);
  const availableCount = useMemo(() => {
    if (!selected) return 0;
    const qs = EXAM_TYPES.find((t) => t.type === selected)?.questions ?? [];
    if (difficulty === 'all') return qs.length;
    return qs.filter((q) => q.difficulty === difficulty).length;
  }, [selected, difficulty]);

  const canStart = selected !== null && availableCount >= questionCount;
  const notEnough = selected !== null && availableCount < questionCount;

  const handleStart = () => {
    if (!selected) return;
    onStart(selected, { questionCount, timerEnabled, timeLimitMinutes, difficulty });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Header */}
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500">
              <ClipboardList className="w-5 h-5" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Practice Exams
            </h1>
          </div>
          <p className="text-gray-400 text-sm md:text-base ml-13">
            Select a certification track and customize your exam settings.
          </p>
        </div>

        {/* Exam Type Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in stagger-1">
          {EXAM_TYPES.map((exam) => {
            const isSelected = selected === exam.type;
            return (
              <button
                key={exam.type}
                onClick={() => setSelected(exam.type)}
                className={[
                  'group relative flex items-start gap-4 p-5 rounded-xl text-left w-full',
                  'border-2 transition-all duration-200 ease-in-out',
                  'hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40',
                  isSelected
                    ? `${exam.bgColor} ${exam.borderColor.replace('/40', '')} shadow-lg`
                    : `bg-gray-900/40 border-gray-800 hover:border-gray-700`,
                ].join(' ')}
              >
                {/* Icon */}
                <div className={[
                  'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border',
                  isSelected ? exam.iconBg : 'bg-gray-800/60 border-gray-700/60 text-gray-400',
                ].join(' ')}>
                  {exam.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`font-semibold text-base leading-tight ${isSelected ? exam.color : 'text-gray-200'}`}>
                      {exam.title}
                    </h3>
                    {isSelected && (
                      <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${exam.color}`} />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Hash className="w-3 h-3" />
                      {exam.questions.length} questions
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      ~{exam.estimatedMinutes} min
                    </span>
                    <span className={[
                      'text-xs font-medium px-2 py-0.5 rounded-full border',
                      exam.difficulty === 'Advanced'
                        ? 'text-amber-400 bg-amber-950/40 border-amber-800/50'
                        : 'text-sky-400 bg-sky-950/40 border-sky-800/50',
                    ].join(' ')}>
                      {exam.difficulty}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Settings Panel */}
        <div className="animate-fade-in stagger-2">
          <button
            onClick={() => setSettingsOpen((v) => !v)}
            className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors mb-3"
          >
            <Settings className="w-4 h-4" />
            Exam Settings
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${settingsOpen ? 'rotate-180' : ''}`} />
          </button>

          <div className={[
            'overflow-hidden transition-all duration-300 ease-in-out',
            settingsOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0',
          ].join(' ')}>
            <Card>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                  {/* Question Count */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                      <Hash className="w-4 h-4 text-gray-500" />
                      Questions
                    </label>
                    <div className="flex gap-2">
                      {([10, 20, 30] as const).map((n) => (
                        <button
                          key={n}
                          onClick={() => setQuestionCount(n)}
                          className={[
                            'flex-1 py-2 rounded-lg text-sm font-semibold border transition-all duration-150',
                            questionCount === n
                              ? 'bg-red-600/20 border-red-600/60 text-red-400'
                              : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-200',
                          ].join(' ')}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Timer */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                      <Timer className="w-4 h-4 text-gray-500" />
                      Time Limit
                    </label>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Enable timer</span>
                        <button
                          onClick={() => setTimerEnabled((v) => !v)}
                          className={[
                            'relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none',
                            timerEnabled ? 'bg-red-600' : 'bg-gray-700',
                          ].join(' ')}
                        >
                          <span className={[
                            'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow',
                            'transition-transform duration-200',
                            timerEnabled ? 'translate-x-5' : 'translate-x-0',
                          ].join(' ')} />
                        </button>
                      </div>
                      {timerEnabled && (
                        <div className="flex gap-2">
                          {[15, 30, 45, 60].map((m) => (
                            <button
                              key={m}
                              onClick={() => setTimeLimitMinutes(m)}
                              className={[
                                'flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150',
                                timeLimitMinutes === m
                                  ? 'bg-red-600/20 border-red-600/60 text-red-400'
                                  : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600',
                              ].join(' ')}
                            >
                              {m}m
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                      <BarChart3 className="w-4 h-4 text-gray-500" />
                      Difficulty
                    </label>
                    <div className="flex flex-col gap-1.5">
                      {(['all', 'easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                        <button
                          key={d}
                          onClick={() => setDifficulty(d)}
                          className={[
                            'px-3 py-1.5 rounded-lg text-sm font-medium border text-left transition-all duration-150 capitalize',
                            difficulty === d
                              ? 'bg-red-600/20 border-red-600/60 text-red-400'
                              : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-200',
                          ].join(' ')}
                        >
                          {d === 'all' ? 'All Levels' : d.charAt(0).toUpperCase() + d.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Start Button Area */}
        <div className="animate-fade-in stagger-3 flex flex-col items-start gap-3">
          {notEnough && (
            <div className="flex items-center gap-2 text-amber-400 text-sm bg-amber-950/30 border border-amber-800/40 rounded-lg px-4 py-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Only {availableCount} {difficulty} question{availableCount !== 1 ? 's' : ''} available for this track. Choose fewer questions or a different difficulty.
            </div>
          )}
          {!selected && (
            <p className="text-sm text-gray-500">Select a certification track above to begin.</p>
          )}
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              disabled={!canStart}
              onClick={handleStart}
              icon={<ClipboardList className="w-5 h-5" />}
            >
              Start Exam
            </Button>
            {selected && canStart && (
              <span className="text-sm text-gray-500">
                {questionCount} questions
                {timerEnabled ? ` · ${timeLimitMinutes} min limit` : ''}
                {difficulty !== 'all' ? ` · ${difficulty} only` : ''}
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// State 2: Active Exam
// ---------------------------------------------------------------------------

interface ActiveExamProps {
  session: ExamSession;
  onAnswer: (questionIndex: number, optionIndex: number) => void;
  onFlag: (questionIndex: number) => void;
  onNavigateQuestion: (index: number) => void;
  onEndExam: () => void;
  currentIndex: number;
  elapsedSeconds: number;
  remainingSeconds: number | null;
}

function ActiveExam({
  session,
  onAnswer,
  onFlag,
  onNavigateQuestion,
  onEndExam,
  currentIndex,
  elapsedSeconds,
  remainingSeconds,
}: ActiveExamProps) {
  const { questions, answers, config } = session;
  const question = questions[currentIndex];
  const answer = answers[currentIndex];
  const examType = EXAM_TYPES.find((t) => t.type === config.type)!;
  const totalQuestions = questions.length;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;
  const answeredCount = answers.filter((a) => a.selectedOption !== null).length;
  const diffBadge = getDifficultyBadge(question.difficulty);

  const isTimeCritical = remainingSeconds !== null && remainingSeconds <= 60;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-gray-950/95 backdrop-blur-sm border-b border-gray-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">

          {/* Exam type */}
          <div className={`flex items-center gap-2 shrink-0 ${examType.color}`}>
            <span className="hidden sm:block">{examType.icon}</span>
            <span className="font-semibold text-sm">{examType.shortTitle}</span>
          </div>

          {/* Progress */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-gray-400 font-medium">
                Question {currentIndex + 1} of {totalQuestions}
              </span>
              <span className="text-xs text-gray-500">
                {answeredCount}/{totalQuestions} answered
              </span>
            </div>
            <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-600 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
              />
            </div>
          </div>

          {/* Timer */}
          {config.timerEnabled && (
            <div className={[
              'flex items-center gap-1.5 font-mono text-sm font-semibold shrink-0 px-3 py-1.5 rounded-lg border',
              isTimeCritical
                ? 'text-red-400 bg-red-950/40 border-red-800/60 animate-pulse'
                : 'text-gray-300 bg-gray-800/50 border-gray-700',
            ].join(' ')}>
              <Clock className="w-4 h-4" />
              {formatSeconds(remainingSeconds ?? 0)}
            </div>
          )}

          {/* Elapsed (no timer) */}
          {!config.timerEnabled && (
            <div className="flex items-center gap-1.5 text-gray-500 text-xs font-mono shrink-0">
              <Clock className="w-3.5 h-3.5" />
              {formatSeconds(elapsedSeconds)}
            </div>
          )}

          {/* End Exam */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onEndExam}
            className="shrink-0 !text-gray-400 hover:!text-red-400"
            icon={<X className="w-4 h-4" />}
          >
            <span className="hidden sm:inline">End Exam</span>
          </Button>
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">

        {/* Question Card */}
        <Card className="animate-fade-in">
          <CardContent className="!px-6 !py-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${diffBadge.cls}`}>
                  {diffBadge.label}
                </span>
                <span className="text-xs text-gray-500 bg-gray-800/60 border border-gray-700/60 px-2.5 py-1 rounded-full">
                  {question.subcategory}
                </span>
              </div>
              <button
                onClick={() => onFlag(currentIndex)}
                title={answer.flagged ? 'Remove flag' : 'Flag for review'}
                className={[
                  'w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 border shrink-0',
                  answer.flagged
                    ? 'bg-amber-950/40 border-amber-800/60 text-amber-400'
                    : 'bg-gray-800/40 border-gray-700/60 text-gray-500 hover:text-amber-400 hover:border-amber-800/60',
                ].join(' ')}
              >
                {answer.flagged ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-gray-100 text-base md:text-lg leading-relaxed font-medium">
              {question.question}
            </p>
          </CardContent>
        </Card>

        {/* Answer Options */}
        <div className="space-y-3">
          {question.options.map((option, idx) => {
            const isSelected = answer.selectedOption === idx;
            const letter = ['A', 'B', 'C', 'D'][idx];
            return (
              <button
                key={idx}
                onClick={() => onAnswer(currentIndex, idx)}
                className={[
                  'w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left',
                  'transition-all duration-150 ease-in-out group',
                  'hover:-translate-y-px hover:shadow-lg hover:shadow-black/30',
                  isSelected
                    ? 'bg-red-600/15 border-red-500/70 shadow-md shadow-red-900/20'
                    : 'bg-gray-900/40 border-gray-800 hover:bg-gray-900/60 hover:border-gray-700',
                ].join(' ')}
              >
                {/* Letter badge */}
                <span className={[
                  'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center',
                  'text-sm font-bold border transition-colors duration-150',
                  isSelected
                    ? 'bg-red-600 border-red-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400 group-hover:border-gray-600 group-hover:text-gray-200',
                ].join(' ')}>
                  {letter}
                </span>
                <span className={[
                  'text-sm md:text-base leading-relaxed pt-0.5',
                  isSelected ? 'text-white font-medium' : 'text-gray-300',
                ].join(' ')}>
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="secondary"
            size="md"
            disabled={isFirst}
            onClick={() => onNavigateQuestion(currentIndex - 1)}
            icon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>

          {isLast ? (
            <Button
              variant="primary"
              size="md"
              onClick={onEndExam}
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              Submit Exam
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigateQuestion(currentIndex + 1)}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>

        {/* Question Navigation Grid */}
        <Card>
          <CardHeader>
            <span className="text-sm font-medium text-gray-400">Question Navigator</span>
            <div className="ml-auto flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-red-600/80 inline-block" /> Answered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-amber-600/80 inline-block" /> Flagged
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-gray-700 inline-block" /> Unanswered
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {questions.map((_, idx) => {
                const ans = answers[idx];
                const isCurrent = idx === currentIndex;
                const isAnswered = ans.selectedOption !== null;
                const isFlagged = ans.flagged;
                return (
                  <button
                    key={idx}
                    onClick={() => onNavigateQuestion(idx)}
                    title={`Question ${idx + 1}${isFlagged ? ' (flagged)' : ''}${isAnswered ? ' (answered)' : ''}`}
                    className={[
                      'w-8 h-8 rounded-lg text-xs font-semibold border-2 transition-all duration-150',
                      isCurrent
                        ? 'ring-2 ring-white/30 ring-offset-1 ring-offset-gray-900 scale-110'
                        : 'hover:scale-105',
                      isFlagged
                        ? 'bg-amber-950/60 border-amber-600/70 text-amber-400'
                        : isAnswered
                        ? 'bg-red-600/80 border-red-500/80 text-white'
                        : 'bg-gray-800/60 border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300',
                    ].join(' ')}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// State 3: Exam Results
// ---------------------------------------------------------------------------

interface ExamResultsProps {
  session: ExamSession;
  totalSeconds: number;
  onRetake: () => void;
  onBack: () => void;
}

function ExamResults({ session, totalSeconds, onRetake, onBack }: ExamResultsProps) {
  const { questions, answers, config } = session;
  const examType = EXAM_TYPES.find((t) => t.type === config.type)!;

  const correct = answers.filter(
    (a, i) => a.selectedOption === questions[i].correctAnswer
  ).length;
  const incorrect = answers.filter(
    (a, i) => a.selectedOption !== null && a.selectedOption !== questions[i].correctAnswer
  ).length;
  const unanswered = answers.filter((a) => a.selectedOption === null).length;
  const total = questions.length;
  const percentage = Math.round((correct / total) * 100);
  const passed = percentage >= 70;

  // Category breakdown
  const categoryMap = new Map<string, CategoryResult>();
  questions.forEach((q, i) => {
    const cat = q.subcategory;
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, { name: cat, correct: 0, total: 0 });
    }
    const entry = categoryMap.get(cat)!;
    entry.total += 1;
    if (answers[i].selectedOption === q.correctAnswer) {
      entry.correct += 1;
    }
  });
  const categories = Array.from(categoryMap.values()).sort((a, b) => {
    const pA = a.correct / a.total;
    const pB = b.correct / b.total;
    return pA - pB; // weakest first
  });

  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'flagged'>('all');

  const reviewQuestions = questions.filter((_, i) => {
    if (reviewFilter === 'incorrect') {
      return answers[i].selectedOption !== questions[i].correctAnswer;
    }
    if (reviewFilter === 'flagged') {
      return answers[i].flagged;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3 animate-fade-in">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-lg bg-gray-800/60 border border-gray-700/60 flex items-center justify-center text-gray-400 hover:text-white hover:border-gray-600 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">{examType.title} — Results</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Completed in {formatSeconds(totalSeconds)} · {total} questions
            </p>
          </div>
        </div>

        {/* Score Hero */}
        <Card className="animate-fade-in stagger-1">
          <CardContent className="!py-8">
            <div className="flex flex-col md:flex-row items-center gap-8">

              {/* Circle */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <ScoreCircle percentage={percentage} />
                <div className={[
                  'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold border',
                  passed
                    ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-400'
                    : 'bg-red-950/50 border-red-700/60 text-red-400',
                ].join(' ')}>
                  {passed ? (
                    <><Trophy className="w-4 h-4" /> PASSED</>
                  ) : (
                    <><XCircle className="w-4 h-4" /> FAILED</>
                  )}
                </div>
                <p className="text-xs text-gray-500">Passing score: 70%</p>
              </div>

              {/* Stats */}
              <div className="flex-1 w-full">
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-emerald-400 tabular-nums">{correct}</div>
                    <div className="text-xs text-gray-400 mt-1">Correct</div>
                  </div>
                  <div className="bg-red-950/30 border border-red-800/40 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-red-400 tabular-nums">{incorrect}</div>
                    <div className="text-xs text-gray-400 mt-1">Incorrect</div>
                  </div>
                  <div className="bg-gray-800/40 border border-gray-700/40 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-gray-400 tabular-nums">{unanswered}</div>
                    <div className="text-xs text-gray-400 mt-1">Unanswered</div>
                  </div>
                </div>

                {/* Performance bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>Score</span>
                    <span>{correct}/{total}</span>
                  </div>
                  <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={[
                        'h-full rounded-full transition-all duration-1000 ease-out',
                        percentage >= 70 ? 'bg-emerald-500' : percentage >= 50 ? 'bg-amber-500' : 'bg-red-500',
                      ].join(' ')}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>0%</span>
                    <span className="text-amber-600">70% pass</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        {categories.length > 0 && (
          <Card className="animate-fade-in stagger-2">
            <CardHeader>
              <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-white">Category Breakdown</h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {categories.map((cat) => {
                  const pct = Math.round((cat.correct / cat.total) * 100);
                  return (
                    <div key={cat.name}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm text-gray-300">{cat.name}</span>
                        <span className={`text-sm font-semibold tabular-nums ${getScoreColor(pct)}`}>
                          {cat.correct}/{cat.total}
                        </span>
                      </div>
                      <ProgressBar
                        value={pct}
                        color={getProgressBarColor(pct)}
                        size="md"
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Question Review */}
        <Card className="animate-fade-in stagger-3">
          <CardHeader>
            <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500">
              <ClipboardList className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-white">Question Review</h2>
            <button
              onClick={() => setReviewOpen((v) => !v)}
              className="ml-auto flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
            >
              {reviewOpen ? 'Collapse' : 'Expand'}
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${reviewOpen ? 'rotate-180' : ''}`} />
            </button>
          </CardHeader>

          {reviewOpen && (
            <CardContent>
              {/* Filter tabs */}
              <div className="flex gap-2 mb-5">
                {(['all', 'incorrect', 'flagged'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setReviewFilter(f)}
                    className={[
                      'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150 capitalize',
                      reviewFilter === f
                        ? 'bg-red-600/20 border-red-600/60 text-red-400'
                        : 'bg-gray-800/40 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-200',
                    ].join(' ')}
                  >
                    {f === 'all' ? `All (${total})` : f === 'incorrect' ? `Incorrect (${incorrect})` : `Flagged (${answers.filter((a) => a.flagged).length})`}
                  </button>
                ))}
              </div>

              {reviewQuestions.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-6">No questions match this filter.</p>
              ) : (
                <div className="space-y-5">
                  {reviewQuestions.map((q) => {
                    const originalIndex = questions.indexOf(q);
                    const ans = answers[originalIndex];
                    const userOption = ans.selectedOption;
                    const isCorrect = userOption === q.correctAnswer;
                    const wasUnanswered = userOption === null;

                    return (
                      <div
                        key={q.id}
                        className={[
                          'rounded-xl border p-4 space-y-3',
                          isCorrect
                            ? 'bg-emerald-950/20 border-emerald-800/40'
                            : wasUnanswered
                            ? 'bg-gray-800/20 border-gray-700/40'
                            : 'bg-red-950/20 border-red-800/40',
                        ].join(' ')}
                      >
                        {/* Question header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-gray-500 font-mono">
                              Q{originalIndex + 1}
                            </span>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${getDifficultyBadge(q.difficulty).cls}`}>
                              {getDifficultyBadge(q.difficulty).label}
                            </span>
                            <span className="text-xs text-gray-500">{q.subcategory}</span>
                            {ans.flagged && (
                              <span className="flex items-center gap-1 text-xs text-amber-400">
                                <Bookmark className="w-3 h-3" /> Flagged
                              </span>
                            )}
                          </div>
                          <div className="shrink-0">
                            {wasUnanswered ? (
                              <span className="text-xs text-gray-400 bg-gray-800/60 px-2 py-0.5 rounded-full border border-gray-700">
                                Unanswered
                              </span>
                            ) : isCorrect ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-400" />
                            )}
                          </div>
                        </div>

                        {/* Question text */}
                        <p className="text-sm text-gray-200 leading-relaxed">{q.question}</p>

                        {/* Options */}
                        <div className="space-y-1.5">
                          {q.options.map((opt, idx) => {
                            const letter = ['A', 'B', 'C', 'D'][idx];
                            const isUserChoice = userOption === idx;
                            const isCorrectChoice = q.correctAnswer === idx;

                            let optCls = 'bg-gray-800/30 border-gray-700/50 text-gray-400';
                            let letterCls = 'bg-gray-700/60 border-gray-600 text-gray-400';

                            if (isCorrectChoice) {
                              optCls = 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300';
                              letterCls = 'bg-emerald-600 border-emerald-500 text-white';
                            } else if (isUserChoice && !isCorrectChoice) {
                              optCls = 'bg-red-950/40 border-red-700/60 text-red-300';
                              letterCls = 'bg-red-600 border-red-500 text-white';
                            }

                            return (
                              <div
                                key={idx}
                                className={`flex items-start gap-3 p-2.5 rounded-lg border text-xs ${optCls}`}
                              >
                                <span className={`shrink-0 w-6 h-6 rounded flex items-center justify-center text-xs font-bold border ${letterCls}`}>
                                  {letter}
                                </span>
                                <span className="leading-relaxed pt-0.5">{opt}</span>
                                {isUserChoice && !isCorrectChoice && (
                                  <span className="ml-auto shrink-0 text-red-400 text-xs font-medium">Your answer</span>
                                )}
                                {isCorrectChoice && (
                                  <span className="ml-auto shrink-0 text-emerald-400 text-xs font-medium">Correct</span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation */}
                        <div className="bg-gray-800/40 border border-gray-700/50 rounded-lg p-3">
                          <p className="text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">Explanation</p>
                          <p className="text-sm text-gray-300 leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          )}
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 animate-fade-in stagger-4 pb-8">
          <Button
            variant="primary"
            size="lg"
            onClick={onRetake}
            icon={<RotateCcw className="w-5 h-5" />}
          >
            Retake Exam
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={onBack}
            icon={<ArrowLeft className="w-5 h-5" />}
          >
            Back to Exams
          </Button>
        </div>

      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main ExamPage — orchestrator
// ---------------------------------------------------------------------------

export function ExamPage({ onNavigate: _onNavigate }: ExamPageProps) {
  const [examState, setExamState] = useState<ExamState>('selection');
  const [session, setSession] = useState<ExamSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionStartRef = useRef<number>(Date.now());

  // Build answers array
  const buildAnswers = useCallback((count: number): UserAnswer[] =>
    Array.from({ length: count }, (_, i) => ({
      questionIndex: i,
      selectedOption: null,
      flagged: false,
      timeSpent: 0,
    })), []);

  // Start ticker
  const startTimer = useCallback((timerEnabled: boolean, limitSeconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setElapsedSeconds(0);
    setRemainingSeconds(timerEnabled ? limitSeconds : null);

    timerRef.current = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      if (timerEnabled) {
        setRemainingSeconds((r) => {
          if (r === null) return null;
          if (r <= 1) {
            // Time's up — trigger submit via state
            clearInterval(timerRef.current!);
            return 0;
          }
          return r - 1;
        });
      }
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (remainingSeconds === 0 && examState === 'active') {
      stopTimer();
      setExamState('results');
    }
  }, [remainingSeconds, examState, stopTimer]);

  useEffect(() => () => stopTimer(), [stopTimer]);

  // Handlers
  const handleStart = useCallback((type: TrainingType, cfg: {
    questionCount: 10 | 20 | 30;
    timerEnabled: boolean;
    timeLimitMinutes: number;
    difficulty: Difficulty;
  }) => {
    const allQs = EXAM_TYPES.find((t) => t.type === type)!.questions;
    const filtered = cfg.difficulty === 'all'
      ? allQs
      : allQs.filter((q) => q.difficulty === cfg.difficulty);
    const shuffled = shuffleArray(filtered).slice(0, cfg.questionCount);

    const config: ExamConfig = {
      type,
      questionCount: cfg.questionCount,
      timerEnabled: cfg.timerEnabled,
      timeLimitMinutes: cfg.timeLimitMinutes,
      difficulty: cfg.difficulty,
    };

    const newSession: ExamSession = {
      questions: shuffled,
      answers: buildAnswers(shuffled.length),
      startTime: Date.now(),
      config,
    };

    setSession(newSession);
    setCurrentIndex(0);
    setExamState('active');
    questionStartRef.current = Date.now();
    startTimer(cfg.timerEnabled, cfg.timeLimitMinutes * 60);
  }, [buildAnswers, startTimer]);

  const handleAnswer = useCallback((questionIndex: number, optionIndex: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const updated = [...prev.answers];
      updated[questionIndex] = {
        ...updated[questionIndex],
        selectedOption: optionIndex,
      };
      return { ...prev, answers: updated };
    });
  }, []);

  const handleFlag = useCallback((questionIndex: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const updated = [...prev.answers];
      updated[questionIndex] = {
        ...updated[questionIndex],
        flagged: !updated[questionIndex].flagged,
      };
      return { ...prev, answers: updated };
    });
  }, []);

  const handleNavigateQuestion = useCallback((index: number) => {
    setCurrentIndex(index);
    questionStartRef.current = Date.now();
  }, []);

  const handleEndExam = useCallback(() => {
    stopTimer();
    setExamState('results');
  }, [stopTimer]);

  const handleRetake = useCallback(() => {
    if (!session) return;
    stopTimer();
    const { config } = session;
    handleStart(config.type, {
      questionCount: config.questionCount,
      timerEnabled: config.timerEnabled,
      timeLimitMinutes: config.timeLimitMinutes,
      difficulty: config.difficulty,
    });
  }, [session, stopTimer, handleStart]);

  const handleBack = useCallback(() => {
    stopTimer();
    setSession(null);
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setRemainingSeconds(null);
    setExamState('selection');
  }, [stopTimer]);

  // Render
  if (examState === 'selection') {
    return <ExamSelection onStart={handleStart} />;
  }

  if (examState === 'active' && session) {
    return (
      <ActiveExam
        session={session}
        onAnswer={handleAnswer}
        onFlag={handleFlag}
        onNavigateQuestion={handleNavigateQuestion}
        onEndExam={handleEndExam}
        currentIndex={currentIndex}
        elapsedSeconds={elapsedSeconds}
        remainingSeconds={remainingSeconds}
      />
    );
  }

  if (examState === 'results' && session) {
    return (
      <ExamResults
        session={session}
        totalSeconds={elapsedSeconds}
        onRetake={handleRetake}
        onBack={handleBack}
      />
    );
  }

  return null;
}

export default ExamPage;
