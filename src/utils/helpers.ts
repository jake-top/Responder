import type { TrainingType } from '../types';

/**
 * Formats an ISO date string or YYYY-MM-DD string into a human-readable date.
 * Example: "2026-06-17" -> "Jun 17, 2026"
 */
export function formatDate(date: string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Converts a duration in minutes into a human-readable string.
 * Example: 90 -> "1h 30m", 45 -> "45m", 120 -> "2h"
 */
export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Returns a Tailwind CSS text color class based on a numeric score (0-100).
 * >= 85  -> green (excellent)
 * >= 70  -> yellow (good)
 * >= 55  -> orange (needs improvement)
 * < 55   -> red (poor)
 */
export function getScoreColor(score: number): string {
  if (score >= 85) return 'text-green-400';
  if (score >= 70) return 'text-yellow-400';
  if (score >= 55) return 'text-orange-400';
  return 'text-red-400';
}

/**
 * Returns a descriptive performance label based on a numeric score (0-100).
 */
export function getScoreLabel(score: number): string {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 55) return 'Needs Improvement';
  return 'Poor';
}

/**
 * Generates a random alphanumeric ID string suitable for use as a unique identifier.
 * Not cryptographically secure — for UI/mock purposes only.
 */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

/**
 * Returns a human-readable label for a given TrainingType value.
 */
export function getTrainingTypeLabel(type: TrainingType): string {
  const labels: Record<TrainingType, string> = {
    'oral-board': 'Oral Board',
    'emt': 'EMT',
    'paramedic': 'Paramedic',
    'firefighter-1': 'Firefighter I',
    'firefighter-2': 'Firefighter II',
  };
  return labels[type] ?? type;
}

/**
 * Returns a relative time string from an ISO date string or YYYY-MM-DD date.
 * Examples: "just now", "5 minutes ago", "2 hours ago", "3 days ago", "Jan 5, 2026"
 */
export function getRelativeTime(date: string): string {
  const then = new Date(date).getTime();
  const now = Date.now();
  const diffMs = now - then;

  if (diffMs < 0) {
    // Future date
    return formatDate(date);
  }

  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffSeconds < 60) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  if (diffWeeks < 5) return `${diffWeeks} week${diffWeeks !== 1 ? 's' : ''} ago`;
  if (diffMonths < 12) return `${diffMonths} month${diffMonths !== 1 ? 's' : ''} ago`;

  return formatDate(date);
}
