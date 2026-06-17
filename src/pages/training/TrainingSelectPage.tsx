import React, { useState } from 'react';
import {
  MessageSquare,
  Heart,
  Activity,
  Flame,
  Shield,
  ChevronRight,
  BookOpen,
  ClipboardList,
  Swords,
  Star,
  Clock,
  BarChart2,
} from 'lucide-react';
import { trainingTypes, type TrainingTypeConfig } from '../../data/trainingConfig';
import type { TrainingType, TrainingMode } from '../../types';

interface TrainingSelectPageProps {
  onNavigate: (path: string) => void;
  onStartSession: (type: TrainingType, mode: TrainingMode) => void;
}

const iconMap: Record<string, React.ReactNode> = {
  MessageSquare: <MessageSquare className="w-6 h-6" />,
  Heart: <Heart className="w-6 h-6" />,
  Activity: <Activity className="w-6 h-6" />,
  Flame: <Flame className="w-6 h-6" />,
  Shield: <Shield className="w-6 h-6" />,
};

const modeIconMap: Record<string, React.ReactNode> = {
  practice: <BookOpen className="w-4 h-4" />,
  exam: <ClipboardList className="w-4 h-4" />,
  scenario: <Swords className="w-4 h-4" />,
};

const difficultyMap: Record<string, { label: string; color: string; dots: number }> = {
  'oral-board':    { label: 'Intermediate', color: 'text-violet-400', dots: 2 },
  'emt':           { label: 'Beginner–Intermediate', color: 'text-red-400', dots: 2 },
  'paramedic':     { label: 'Advanced', color: 'text-orange-400', dots: 3 },
  'firefighter-1': { label: 'Intermediate', color: 'text-amber-400', dots: 2 },
  'firefighter-2': { label: 'Advanced', color: 'text-blue-400', dots: 3 },
};

const statsMap: Record<string, { sessions: string; avgScore: string; time: string }> = {
  'oral-board':    { sessions: '12', avgScore: '82%', time: '~30 min' },
  'emt':           { sessions: '18', avgScore: '75%', time: '~45 min' },
  'paramedic':     { sessions: '8',  avgScore: '68%', time: '~60 min' },
  'firefighter-1': { sessions: '9',  avgScore: '79%', time: '~50 min' },
  'firefighter-2': { sessions: '5',  avgScore: '71%', time: '~55 min' },
};

function DifficultyDots({ count, color }: { count: number; color: string }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={[
            'w-2 h-2 rounded-full transition-colors duration-150',
            i <= count ? color.replace('text-', 'bg-') : 'bg-gray-700',
          ].join(' ')}
        />
      ))}
    </div>
  );
}

function TrainingCard({
  config,
  onStart,
}: {
  config: TrainingTypeConfig;
  onStart: (type: TrainingType, mode: TrainingMode) => void;
}) {
  const [activeMode, setActiveMode] = useState<string>(config.modes[0].id);
  const diff = difficultyMap[config.type];
  const stats = statsMap[config.type];

  return (
    <div
      className={[
        'group flex flex-col bg-gray-900/50 border rounded-xl backdrop-blur-sm',
        'transition-all duration-300 ease-in-out',
        'hover:bg-gray-900/80 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/50',
        config.borderColor,
      ].join(' ')}
    >
      {/* Card header */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between mb-3">
          <div
            className={[
              'w-12 h-12 rounded-xl flex items-center justify-center shrink-0',
              config.bgColor,
              config.color,
            ].join(' ')}
          >
            {iconMap[config.icon]}
          </div>
          <div className="flex items-center gap-2">
            <DifficultyDots count={diff.dots} color={diff.color} />
            <span className={`text-xs font-medium ${diff.color}`}>{diff.label}</span>
          </div>
        </div>

        <h3 className="text-base font-semibold text-white mb-1 leading-snug">
          {config.title}
        </h3>
        <p className="text-sm text-gray-400 leading-relaxed line-clamp-3">
          {config.description}
        </p>
      </div>

      {/* Quick stats row */}
      <div className="px-5 pb-4 flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <BarChart2 className="w-3.5 h-3.5 text-gray-600" />
          <span>{stats.sessions} sessions</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Star className="w-3.5 h-3.5 text-gray-600" />
          <span>Avg {stats.avgScore}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Clock className="w-3.5 h-3.5 text-gray-600" />
          <span>{stats.time}</span>
        </div>
      </div>

      {/* Mode selector */}
      <div className="px-5 pb-4 border-t border-gray-800/60 pt-4">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2.5">
          Training Mode
        </p>
        <div className="flex flex-col gap-1.5">
          {config.modes.map((mode) => {
            const isActive = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={[
                  'w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left',
                  'transition-all duration-150 ease-in-out border',
                  isActive
                    ? `${config.bgColor} ${config.borderColor} ${config.color}`
                    : 'bg-transparent border-transparent hover:bg-gray-800/60 text-gray-400 hover:text-gray-300',
                ].join(' ')}
              >
                <span className="mt-0.5 shrink-0">
                  {modeIconMap[mode.id]}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium leading-snug">
                    {mode.label}
                  </span>
                  <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">
                    {mode.description}
                  </span>
                </span>
                {isActive && (
                  <span className="mt-0.5 shrink-0">
                    <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Topics */}
      <div className="px-5 pb-4">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
          Topics Covered
        </p>
        <div className="flex flex-wrap gap-1.5">
          {config.topics.slice(0, 5).map((topic) => (
            <span
              key={topic}
              className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700/60"
            >
              {topic}
            </span>
          ))}
          {config.topics.length > 5 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-500">
              +{config.topics.length - 5} more
            </span>
          )}
        </div>
      </div>

      {/* Start button */}
      <div className="px-5 pb-5 mt-auto">
        <button
          onClick={() => onStart(config.type, activeMode as TrainingMode)}
          className={[
            'w-full flex items-center justify-center gap-2 h-11 rounded-lg',
            'font-semibold text-sm transition-all duration-200 ease-in-out',
            'bg-red-600 hover:bg-red-500 active:bg-red-700 text-white',
            'border border-red-600 hover:border-red-500',
            'shadow-lg shadow-red-900/30 hover:shadow-red-800/40',
            'hover:-translate-y-0.5 active:translate-y-0',
          ].join(' ')}
        >
          <span>Start Training</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function TrainingSelectPage({ onNavigate, onStartSession }: TrainingSelectPageProps) {
  return (
    <div className="animate-fade-in">
      {/* Section intro */}
      <div className="mb-8">
        <p className="text-gray-400 text-sm leading-relaxed max-w-2xl">
          Select a certification track and training mode below. Each session is powered by an AI
          instructor that adapts to your responses, provides real-time feedback, and tracks your
          progress over time.
        </p>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {trainingTypes.map((config, index) => (
          <div
            key={config.type}
            className={[
              'animate-fade-in opacity-0',
              index === 0 && 'stagger-1',
              index === 1 && 'stagger-2',
              index === 2 && 'stagger-3',
              index === 3 && 'stagger-4',
              index === 4 && 'stagger-5',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ animationFillMode: 'forwards' }}
          >
            <TrainingCard config={config} onStart={onStartSession} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default TrainingSelectPage;
