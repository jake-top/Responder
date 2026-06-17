import type { TrainingType } from '../types';

export interface TrainingTypeConfig {
  type: TrainingType;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  modes: { id: string; label: string; description: string }[];
  topics: string[];
}

export const trainingTypes: TrainingTypeConfig[] = [
  {
    type: 'oral-board',
    title: 'Oral Board Interview',
    shortTitle: 'Oral Board',
    description:
      'Prepare for the firefighter oral board interview with AI-powered scenario simulations, behavioral questions, and real-time feedback on your responses.',
    icon: 'MessageSquare',
    color: 'text-violet-400',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/30',
    modes: [
      {
        id: 'practice',
        label: 'Practice Mode',
        description: 'Answer individual questions with immediate AI feedback and coaching tips.',
      },
      {
        id: 'scenario',
        label: 'Full Simulation',
        description: 'Complete a realistic panel-style interview with multiple rounds and a final score.',
      },
      {
        id: 'exam',
        label: 'Timed Mock Board',
        description: 'Simulate real interview conditions with time limits and structured scoring rubrics.',
      },
    ],
    topics: [
      'Why I Want to Be a Firefighter',
      'Situational Judgment',
      'Conflict Resolution',
      'Emergency Scene Operations',
      'Teamwork & Leadership',
      'Personal Ethics & Integrity',
      'Stress Management',
      'Community Relations',
      'Fireground Decision Making',
      'Career Goals & Motivation',
    ],
  },
  {
    type: 'emt',
    title: 'EMT Certification Prep',
    shortTitle: 'EMT',
    description:
      'Master NREMT exam content with adaptive practice questions, scenario-based learning, and in-depth explanations covering all EMT cognitive and psychomotor domains.',
    icon: 'Heart',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    modes: [
      {
        id: 'practice',
        label: 'Practice Mode',
        description: 'Study topic by topic with immediate answer feedback and detailed explanations.',
      },
      {
        id: 'exam',
        label: 'NREMT Simulation',
        description: 'Take a timed adaptive exam that mirrors the actual NREMT computer-based testing format.',
      },
      {
        id: 'scenario',
        label: 'Patient Scenarios',
        description: 'Work through realistic patient encounters with AI-guided differential diagnosis and treatment decisions.',
      },
    ],
    topics: [
      'Airway Management',
      'Patient Assessment',
      'Trauma Emergencies',
      'Medical Emergencies',
      'Pharmacology',
      'Cardiac Emergencies',
      'Obstetrics & Gynecology',
      'Pediatric Emergencies',
      'Behavioral Emergencies',
      'Operations & Special Populations',
    ],
  },
  {
    type: 'paramedic',
    title: 'Paramedic Certification Prep',
    shortTitle: 'Paramedic',
    description:
      'Advanced ALS training covering pharmacology, 12-lead interpretation, critical care interventions, and NREMT paramedic exam preparation with scenario-based clinical reasoning.',
    icon: 'Activity',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    modes: [
      {
        id: 'practice',
        label: 'Practice Mode',
        description: 'Targeted question sets by topic with pharmacology drug cards and calculation practice.',
      },
      {
        id: 'exam',
        label: 'NREMT-P Simulation',
        description: 'Full-length adaptive paramedic exam simulation with clinical decision-making scenarios.',
      },
      {
        id: 'scenario',
        label: 'ALS Scenarios',
        description: 'Complex multi-system patient scenarios requiring advanced assessment and treatment decisions.',
      },
    ],
    topics: [
      'Advanced Airway Management',
      'Advanced Cardiac Life Support (ACLS)',
      '12-Lead ECG Interpretation',
      'Pharmacology & Drug Calculations',
      'Rapid Sequence Intubation',
      'Pediatric Advanced Life Support (PALS)',
      'Stroke & Neurological Emergencies',
      'Toxicology & Overdose',
      'Trauma & Hemorrhagic Shock',
      'Critical Care Transport Concepts',
    ],
  },
  {
    type: 'firefighter-1',
    title: 'Firefighter I Certification',
    shortTitle: 'FF I',
    description:
      'Comprehensive preparation for the NFPA 1001 Firefighter I certification exam covering fire behavior, PPE, hose operations, search and rescue, ladders, and ventilation.',
    icon: 'Flame',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    modes: [
      {
        id: 'practice',
        label: 'Practice Mode',
        description: 'Topic-focused question sets aligned to NFPA 1001 job performance requirements.',
      },
      {
        id: 'exam',
        label: 'Certification Exam Sim',
        description: 'Full-length timed exam simulation mirroring state Firefighter I certification testing.',
      },
      {
        id: 'scenario',
        label: 'Fireground Scenarios',
        description: 'Interactive fireground simulations testing situational awareness and tactical decision-making.',
      },
    ],
    topics: [
      'Fire Behavior & Chemistry',
      'Personal Protective Equipment & SCBA',
      'Ropes, Knots & Hoisting',
      'Portable Fire Extinguishers',
      'Ground Ladders',
      'Hose Operations & Appliances',
      'Forcible Entry',
      'Search & Rescue Operations',
      'Ventilation',
      'Fire Suppression & Salvage',
    ],
  },
  {
    type: 'firefighter-2',
    title: 'Firefighter II Certification',
    shortTitle: 'FF II',
    description:
      'Advanced Firefighter II preparation covering incident command, hazmat operations, fire investigation principles, public education, and company-level leadership responsibilities.',
    icon: 'Shield',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    modes: [
      {
        id: 'practice',
        label: 'Practice Mode',
        description: 'Advanced topic question sets with focus on NFPA 1001 Level II requirements.',
      },
      {
        id: 'exam',
        label: 'Certification Exam Sim',
        description: 'Full-length Firefighter II exam simulation with performance-level questions.',
      },
      {
        id: 'scenario',
        label: 'Command Scenarios',
        description: 'Multi-company incident scenarios focusing on ICS application and command decisions.',
      },
    ],
    topics: [
      'Incident Command System (ICS/NIMS)',
      'Hazmat Awareness & Operations',
      'Fire Cause & Origin Investigation',
      'Public Fire Safety Education',
      'Pre-Incident Planning',
      'Advanced Hose & Water Supply',
      'Multi-Company Operations',
      'Wildland-Urban Interface Firefighting',
      'Technical Rescue Awareness',
      'Post-Incident Analysis',
    ],
  },
];

export function getTrainingConfig(type: TrainingType): TrainingTypeConfig {
  const config = trainingTypes.find((t) => t.type === type);
  if (!config) {
    throw new Error(`No training configuration found for type: ${type}`);
  }
  return config;
}
