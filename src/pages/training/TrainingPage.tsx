import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Bot,
  Send,
  Square,
  Clock,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  BookOpen,
  XCircle,
  MessageSquare,
  Heart,
  Activity,
  Flame,
  Shield,
  Star,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { trainingTypes, getTrainingConfig } from '../../data/trainingConfig';
import { oralBoardPrompts } from '../../data/mockData';
import type { TrainingType, TrainingMode, ChatMessage } from '../../types';
import { TrainingSelectPage } from './TrainingSelectPage';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface TrainingPageProps {
  onNavigate: (path: string) => void;
}

// ---------------------------------------------------------------------------
// Internal types
// ---------------------------------------------------------------------------

interface ActiveSession {
  type: TrainingType;
  mode: TrainingMode;
  startedAt: Date;
  promptIndex: number;
  turnCount: number;
}

interface FeedbackCard {
  score: number;
  strengths: string[];
  improvements: string[];
  keyPointsMissed: string[];
  recommendedStudy: string[];
}

interface ExtendedMessage extends ChatMessage {
  feedbackCard?: FeedbackCard;
}

// ---------------------------------------------------------------------------
// Icon map
// ---------------------------------------------------------------------------

const iconMap: Record<string, React.ReactNode> = {
  MessageSquare: <MessageSquare className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  Flame: <Flame className="w-4 h-4" />,
  Shield: <Shield className="w-4 h-4" />,
};

// ---------------------------------------------------------------------------
// Simulated AI response banks
// ---------------------------------------------------------------------------

const emtScenarios: string[] = [
  "You respond to a 58-year-old male complaining of crushing chest pain radiating to his left arm, diaphoresis, and nausea for the past 20 minutes. He is pale and anxious. How do you perform your initial assessment and what are your priority interventions?",
  "You arrive on scene to find a 6-year-old child who is unresponsive after a near-drowning incident in a backyard pool. Bystanders performed CPR for approximately 2 minutes before your arrival. Describe your assessment and management.",
  "A 35-year-old female with a known history of asthma presents with severe respiratory distress, tripod positioning, audible wheezing, and an SpO2 of 88%. She is unable to speak in full sentences. What is your assessment and treatment plan?",
  "You are dispatched to a motor vehicle accident. On arrival you find a restrained 40-year-old male with an airbag deployment. He is conscious but confused, with a laceration to the forehead and deformity of the right femur. Walk me through your assessment.",
  "A 72-year-old female presents with sudden onset weakness of the left arm and face, slurred speech, and confusion that started 45 minutes ago. Her husband states she was normal before this event. What condition do you suspect and how do you manage this call?",
];

const paramedicScenarios: string[] = [
  "You are dispatched to a 65-year-old male in cardiac arrest. Upon arrival, CPR is in progress. The monitor shows coarse ventricular fibrillation. Describe your ACLS management from arrival through potential ROSC.",
  "A 45-year-old female in severe respiratory distress presents with acute pulmonary edema. BP is 192/108, SpO2 84%, with pink frothy sputum and bilateral crackles. Walk through your ALS assessment and treatment.",
  "You are managing a 28-year-old male with a suspected opioid overdose. He is unresponsive with a GCS of 5, respirations of 4/min, and pinpoint pupils. His IV access is difficult. Describe your management.",
  "A 55-year-old female presents with palpitations and dizziness. The monitor shows a regular narrow-complex tachycardia at 180 bpm. She is hemodynamically stable. Describe your assessment and pharmacological management.",
  "You are called to a 3-year-old child in respiratory failure secondary to status asthmaticus unresponsive to albuterol. SpO2 is 82%, HR 160, RR 48 with severe retractions. Walk through your pediatric ALS management.",
];

const ff1Scenarios: string[] = [
  "You are assigned as part of a 2-person team for primary search on a smoke-filled second floor of a residential structure. Describe how you conduct the search systematically while maintaining your own safety.",
  "Your company is ordered to perform positive pressure ventilation on a single-story residence after fire control. Describe proper fan placement, inlet/outlet considerations, and how you coordinate with the interior crew.",
  "While advancing a 1¾-inch attack line up a stairwell, you notice the fire has extended into the ceiling above you and there is visible flame rollover overhead. What actions do you take?",
  "You are tasked with forcing entry into a steel door secured with a deadbolt on a commercial building. Describe your size-up of the door and the most appropriate forcible entry technique.",
  "During interior operations your low-air alarm activates and you are disoriented in a smoke-filled room. Walk through every step you take from the moment the alarm sounds.",
];

const ff2Scenarios: string[] = [
  "You arrive as the third unit to a three-story commercial building fire with reports of multiple victims. The IC asks you to establish a Staging Area. Describe where you would place staging and how you manage incoming resources.",
  "You are the first-arriving officer to a transportation incident involving an overturned tanker with green vapor cloud and a placard showing 1017. Describe your initial size-up and actions.",
  "As a company officer, you discover during overhaul that a fire pattern suggests multiple points of origin and a distinct pour pattern on the floor. Describe your obligations and actions for scene preservation.",
  "You are conducting a pre-fire plan of a four-story mixed-use building. What information do you gather, how do you document it, and how will it be used by responding companies?",
  "Your crew is operating on Division 2 of a multi-company incident. The IC orders a PAR (Personnel Accountability Report) and then switches to defensive operations. Describe your actions.",
];

const scenarioBanks: Record<TrainingType, string[]> = {
  'oral-board': oralBoardPrompts,
  'emt': emtScenarios,
  'paramedic': paramedicScenarios,
  'firefighter-1': ff1Scenarios,
  'firefighter-2': ff2Scenarios,
};

// ---------------------------------------------------------------------------
// Feedback generation
// ---------------------------------------------------------------------------

const oralBoardFeedbackPool: Omit<FeedbackCard, 'score'>[] = [
  {
    strengths: [
      'Immediately established command and communicated your arrival',
      'Performed a proper 360-degree size-up before committing resources',
      'Demonstrated awareness of crew accountability and safety systems',
    ],
    improvements: [
      'Be more specific about the type of construction and how it affects your strategy',
      'Mention requesting mutual aid or a second alarm earlier in your response',
      'Address the specific life hazards you identified during your size-up',
    ],
    keyPointsMissed: [
      'Identifying fire behavior indicators (smoke color, volume, velocity)',
      'Establishing water supply before committing to offensive operations',
      'Designating a safety officer on larger incidents',
    ],
    recommendedStudy: [
      'NFPA 1561: Standard on Emergency Services Incident Management System',
      'IFSTA Fire Command and Control Module 4',
      'Incident Size-Up: Building Construction Awareness',
    ],
  },
  {
    strengths: [
      'Showed empathy and de-escalation skills in a high-stress interpersonal scenario',
      'Maintained professionalism while addressing the conflict directly',
      'Described a clear chain of communication and follow-up process',
    ],
    improvements: [
      'Address the impact on crew cohesion and fireground safety more explicitly',
      'Mention the role of the company officer in mediating early conflict',
      'Include how you would document the interaction if required',
    ],
    keyPointsMissed: [
      'Reference to department policy or HR resources when appropriate',
      'Long-term follow-up plan to ensure resolution held',
      'Impact on team morale if left unaddressed',
    ],
    recommendedStudy: [
      'Crew Resource Management (CRM) in Emergency Services',
      'IAFF Peer Support and Conflict Resolution Resources',
      'Leadership in the Fire Service: Module 6 — Team Dynamics',
    ],
  },
  {
    strengths: [
      'Prioritized patient care while delegating the management of the bystander',
      'Showed understanding of scene safety and emotional intelligence',
      'Communicated clearly with your crew under pressure',
    ],
    improvements: [
      'Be more specific about how you physically position bystanders away from the patient',
      'Mention assigning a specific crew member to manage the family while you focus on care',
      'Describe how you would communicate updates to the family after the scene is stabilized',
    ],
    keyPointsMissed: [
      'Contacting law enforcement if bystander becomes physically combative',
      'Documenting the bystander\'s interference in the patient care report',
      'Offering emotional support resources to the family',
    ],
    recommendedStudy: [
      'PHTLS: Prehospital Trauma Life Support — Scene Management Chapter',
      'Bystander Management in Emergency Operations (FEMA IS-100)',
      'Critical Incident Stress Management (CISM) for responders and families',
    ],
  },
];

const medicalFeedbackPool: Omit<FeedbackCard, 'score'>[] = [
  {
    strengths: [
      'Correctly identified the high-priority life threats in your primary assessment',
      'Described appropriate interventions in the correct order of priority',
      'Demonstrated awareness of transport destination and time-sensitive considerations',
    ],
    improvements: [
      'Include specific vital sign thresholds that would change your management decisions',
      'Elaborate on your secondary assessment findings and how they guide treatment',
      'Be more precise about medication dosing and administration routes',
    ],
    keyPointsMissed: [
      'Contacting medical direction for authorization of advanced interventions',
      'Documentation of patient refusal elements if applicable',
      'Specific SAMPLE history elements relevant to this presentation',
    ],
    recommendedStudy: [
      'NREMT Practice Exam: Medical Emergencies Domain',
      'ACLS Provider Manual — Chapter relevant to this presentation',
      'Brady Emergency Care: Chapter on your identified weak area',
    ],
  },
  {
    strengths: [
      'Performed a systematic patient assessment using the correct sequence',
      'Recognized red flag signs and symptoms that indicate severity',
      'Communicated appropriate information to hospital during patient handoff',
    ],
    improvements: [
      'Quantify your reassessment intervals based on the patient\'s acuity level',
      'Discuss how position of comfort or patient positioning affects treatment',
      'Include considerations for special populations relevant to this scenario',
    ],
    keyPointsMissed: [
      'Blood glucose check should be included in all altered mental status presentations',
      '12-lead ECG acquisition for any chest pain or syncope presentation',
      'C-spine precautions if applicable based on mechanism of injury',
    ],
    recommendedStudy: [
      'PHTLS 9th Edition — Relevant trauma chapter',
      'NREMT Cognitive Exam Blueprint — Medical Category breakdown',
      'AHA Guidelines for CPR and Emergency Cardiovascular Care',
    ],
  },
];

const firefightingFeedbackPool: Omit<FeedbackCard, 'score'>[] = [
  {
    strengths: [
      'Demonstrated strong understanding of crew safety as the top priority',
      'Correctly applied NFPA standards to your operational decision-making',
      'Showed awareness of radio communications and accountability requirements',
    ],
    improvements: [
      'Include more detail on how building construction affects your tactical decisions',
      'Be more explicit about the sequence of operations and who is responsible for each task',
      'Address how environmental conditions (wind, time of day) change your approach',
    ],
    keyPointsMissed: [
      'Mention of RIT/RIC deployment or standby requirement per NFPA 1710',
      'Consideration of water supply adequacy before committing to offensive operations',
      'Post-incident critique process and lessons-learned documentation',
    ],
    recommendedStudy: [
      'NFPA 1001: Standard for Fire Fighter Professional Qualifications',
      'IFSTA Essentials of Fire Fighting, 7th Edition — Relevant chapter',
      'Fire Engineering: Fireground Tactics and Accountability Systems',
    ],
  },
  {
    strengths: [
      'Correctly prioritized life safety over property conservation',
      'Demonstrated knowledge of ICS structure and span of control',
      'Showed understanding of hazmat awareness-level response limitations',
    ],
    improvements: [
      'Reference specific ERG Guide numbers and initial isolation distances',
      'Explain how you would coordinate with HazMat and law enforcement on a multi-agency incident',
      'Be more specific about how you protect evidence while also managing the emergency',
    ],
    keyPointsMissed: [
      'Establishing command and transferring it appropriately as additional resources arrive',
      'Upwind and uphill positioning and approach routes for hazmat incidents',
      'Documentation requirements for fire investigation scene preservation',
    ],
    recommendedStudy: [
      'NFPA 472: Competencies for Responders to Hazardous Materials Incidents',
      'DOT Emergency Response Guidebook (ERG) — 2024 Edition',
      'NFPA 1033: Standard for Fire Investigator Professional Qualifications',
    ],
  },
];

function generateFeedback(type: TrainingType, turnCount: number): FeedbackCard {
  const baseScore = Math.floor(Math.random() * 31) + 60; // 60–90
  const score = Math.min(10, Math.max(4, Math.round(baseScore / 10)));

  let pool: Omit<FeedbackCard, 'score'>[];
  if (type === 'oral-board') {
    pool = oralBoardFeedbackPool;
  } else if (type === 'emt' || type === 'paramedic') {
    pool = medicalFeedbackPool;
  } else {
    pool = firefightingFeedbackPool;
  }

  const template = pool[turnCount % pool.length];
  return { score, ...template };
}

function buildFollowUpPrompt(type: TrainingType, promptIndex: number, turnCount: number): string {
  const bank = scenarioBanks[type];
  const nextIndex = (promptIndex + 1) % bank.length;

  const transitions = [
    "Great response. Let's move to the next scenario.",
    "Thank you for that answer. Here is your next question.",
    "Good work. Now let's test you on a different situation.",
    "Noted. Moving on to the next training prompt.",
    "Appreciated. Here comes your next scenario.",
  ];

  const transition = transitions[turnCount % transitions.length];
  return `${transition}\n\n${bank[nextIndex]}`;
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function useTimer(startedAt: Date | null): string {
  const [elapsed, setElapsed] = useState('00:00');

  useEffect(() => {
    if (!startedAt) return;

    const tick = () => {
      const diff = Math.floor((Date.now() - startedAt.getTime()) / 1000);
      const m = Math.floor(diff / 60).toString().padStart(2, '0');
      const s = (diff % 60).toString().padStart(2, '0');
      setElapsed(`${m}:${s}`);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  return elapsed;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function TypingIndicator() {
  return (
    <div className="flex items-end gap-3 animate-fade-in">
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      {/* Bubble */}
      <div className="bg-gray-800 border border-gray-700/60 rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full bg-gray-500"
              style={{
                animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function FeedbackCardView({ feedback }: { feedback: FeedbackCard }) {
  const scoreColor =
    feedback.score >= 8
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40'
      : feedback.score >= 6
      ? 'text-amber-400 border-amber-500/40 bg-amber-950/40'
      : 'text-red-400 border-red-500/40 bg-red-950/40';

  return (
    <div className="mt-3 rounded-xl border border-gray-700/60 bg-gray-800/60 overflow-hidden">
      {/* Score header */}
      <div className="px-4 py-3 border-b border-gray-700/60 flex items-center gap-3">
        <div
          className={[
            'w-12 h-12 rounded-xl flex flex-col items-center justify-center border font-bold shrink-0',
            scoreColor,
          ].join(' ')}
        >
          <span className="text-lg leading-none">{feedback.score}</span>
          <span className="text-xs font-normal opacity-70">/10</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">AI Evaluation</p>
          <p className="text-xs text-gray-400">
            {feedback.score >= 8
              ? 'Excellent performance — well above passing threshold'
              : feedback.score >= 6
              ? 'Satisfactory — minor gaps to address before the real exam'
              : 'Needs improvement — focus on the areas highlighted below'}
          </p>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Strengths */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
              Strengths
            </span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500/70 mt-0.5 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Areas for improvement */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
              Areas for Improvement
            </span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {feedback.improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500/70 mt-0.5 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Key points missed */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span className="text-xs font-semibold text-red-400 uppercase tracking-wide">
              Key Points You Missed
            </span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {feedback.keyPointsMissed.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <AlertCircle className="w-3.5 h-3.5 text-red-500/70 mt-0.5 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommended study */}
        <div className="border-t border-gray-700/40 pt-3">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="text-xs font-semibold text-sky-400 uppercase tracking-wide">
              Recommended Study
            </span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {feedback.recommendedStudy.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <TrendingUp className="w-3.5 h-3.5 text-sky-500/70 mt-0.5 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

interface MessageBubbleProps {
  message: ExtendedMessage;
  isLatest: boolean;
}

function MessageBubble({ message, isLatest }: MessageBubbleProps) {
  const isAI = message.role === 'assistant';
  const isSystem = message.role === 'system';
  const ts = formatTimestamp(new Date(message.timestamp));

  if (isSystem) {
    return (
      <div className={['flex justify-center', isLatest && 'animate-fade-in'].filter(Boolean).join(' ')}>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-800/60 border border-gray-700/40">
          <Star className="w-3 h-3 text-gray-500" />
          <span className="text-xs text-gray-500">{message.content}</span>
          <span className="text-xs text-gray-600">{ts}</span>
        </div>
      </div>
    );
  }

  if (isAI) {
    return (
      <div className={['flex items-end gap-3', isLatest && 'animate-fade-in'].filter(Boolean).join(' ')}>
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center shrink-0 shadow-lg shadow-red-900/40">
          <Bot className="w-4 h-4 text-white" />
        </div>

        <div className="flex-1 max-w-[80%]">
          {/* Bubble */}
          <div className="bg-gray-800 border border-gray-700/60 rounded-2xl rounded-bl-sm px-4 py-3">
            <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          </div>

          {/* Feedback card if present */}
          {message.feedbackCard && (
            <FeedbackCardView feedback={message.feedbackCard} />
          )}

          {/* Timestamp */}
          <span className="mt-1 ml-1 block text-xs text-gray-600">{ts}</span>
        </div>
      </div>
    );
  }

  // User message
  return (
    <div className={['flex items-end justify-end gap-3', isLatest && 'animate-fade-in'].filter(Boolean).join(' ')}>
      <div className="flex-1 max-w-[80%] flex flex-col items-end">
        <div className="bg-red-600/90 border border-red-500/40 rounded-2xl rounded-br-sm px-4 py-3">
          <p className="text-sm text-white leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>
        <span className="mt-1 mr-1 block text-xs text-gray-600">{ts}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function TrainingPage({ onNavigate }: TrainingPageProps) {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const elapsed = useTimer(session?.startedAt ?? null);

  // Auto-scroll to bottom when messages change or typing state changes
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, [inputValue]);

  // ---------------------------------------------------------------------------
  // Session management
  // ---------------------------------------------------------------------------

  const handleStartSession = useCallback((type: TrainingType, mode: TrainingMode) => {
    const config = getTrainingConfig(type);
    const bank = scenarioBanks[type];
    const firstPrompt = bank[0];

    const now = new Date();

    const welcomeMsg: ExtendedMessage = {
      id: generateId(),
      role: 'system',
      content: `${config.title} — ${config.modes.find((m) => m.id === mode)?.label ?? mode} started`,
      timestamp: now.toISOString(),
    };

    const aiGreeting: ExtendedMessage = {
      id: generateId(),
      role: 'assistant',
      content: buildGreeting(type, mode, config.title),
      timestamp: new Date(now.getTime() + 200).toISOString(),
    };

    const firstQuestion: ExtendedMessage = {
      id: generateId(),
      role: 'assistant',
      content: firstPrompt,
      timestamp: new Date(now.getTime() + 400).toISOString(),
    };

    setMessages([welcomeMsg, aiGreeting, firstQuestion]);
    setSession({
      type,
      mode,
      startedAt: now,
      promptIndex: 0,
      turnCount: 0,
    });
    setInputValue('');
  }, []);

  const handleEndSession = useCallback(() => {
    if (!session) return;

    const config = getTrainingConfig(session.type);
    const endMsg: ExtendedMessage = {
      id: generateId(),
      role: 'system',
      content: `Session ended — ${config.shortTitle} ${session.mode} • Duration ${elapsed}`,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, endMsg]);

    // Brief delay then return to selection
    setTimeout(() => {
      setSession(null);
      setMessages([]);
      setInputValue('');
      setIsTyping(false);
      setIsSending(false);
    }, 1500);
  }, [session, elapsed]);

  // ---------------------------------------------------------------------------
  // Message sending
  // ---------------------------------------------------------------------------

  const handleSend = useCallback(async () => {
    if (!session || !inputValue.trim() || isSending) return;

    const userText = inputValue.trim();
    setInputValue('');
    setIsSending(true);

    const now = new Date();

    const userMsg: ExtendedMessage = {
      id: generateId(),
      role: 'user',
      content: userText,
      timestamp: now.toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);

    // Simulate AI typing
    const typingDelay = 800 + Math.random() * 800; // 0.8–1.6s
    const responseDelay = typingDelay + 600 + Math.random() * 600; // +0.6–1.2s more

    setTimeout(() => setIsTyping(true), 100);

    setTimeout(() => {
      setIsTyping(false);

      const newTurnCount = session.turnCount + 1;
      const newPromptIndex = (session.promptIndex + 1) % scenarioBanks[session.type].length;

      // Generate feedback
      const feedback = generateFeedback(session.type, newTurnCount);

      // Feedback summary message
      const feedbackMsg: ExtendedMessage = {
        id: generateId(),
        role: 'assistant',
        content: buildFeedbackIntro(feedback.score),
        timestamp: new Date().toISOString(),
        feedbackCard: feedback,
      };

      setMessages((prev) => [...prev, feedbackMsg]);

      // Follow-up next prompt after a short pause
      setTimeout(() => {
        const nextPromptMsg: ExtendedMessage = {
          id: generateId(),
          role: 'assistant',
          content: buildFollowUpPrompt(session.type, session.promptIndex, newTurnCount),
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, nextPromptMsg]);

        setSession((prev) =>
          prev
            ? { ...prev, promptIndex: newPromptIndex, turnCount: newTurnCount }
            : null,
        );
        setIsSending(false);
      }, 1000);
    }, responseDelay);
  }, [session, inputValue, isSending]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  // ---------------------------------------------------------------------------
  // Render: no session → selection page
  // ---------------------------------------------------------------------------

  if (!session) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white tracking-tight">AI Training Simulator</h1>
          <p className="text-gray-400 text-sm mt-1">
            Choose a certification track and training mode to begin your AI-powered session.
          </p>
        </div>
        <TrainingSelectPage onNavigate={onNavigate} onStartSession={handleStartSession} />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: active session → chat interface
  // ---------------------------------------------------------------------------

  const config = getTrainingConfig(session.type);
  const modeLabel = config.modes.find((m) => m.id === session.mode)?.label ?? session.mode;

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] min-h-[500px] animate-fade-in">
      {/* ------------------------------------------------------------------ */}
      {/* Top bar                                                             */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex items-center justify-between gap-3 mb-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {/* Type icon */}
          <div
            className={[
              'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
              config.bgColor,
              config.color,
            ].join(' ')}
          >
            {iconMap[config.icon]}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {/* Training type badge */}
              <span
                className={[
                  'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border',
                  config.bgColor,
                  config.color,
                  config.borderColor,
                ].join(' ')}
              >
                {iconMap[config.icon]}
                {config.shortTitle}
              </span>

              {/* Mode badge */}
              <span className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 border border-gray-700">
                {modeLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Timer */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-sm font-mono text-gray-300">{elapsed}</span>
          </div>

          {/* End session */}
          <button
            onClick={handleEndSession}
            disabled={isSending}
            className={[
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium',
              'bg-gray-800 hover:bg-red-950/60 border border-gray-700 hover:border-red-800',
              'text-gray-400 hover:text-red-400',
              'transition-all duration-150 ease-in-out',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            ].join(' ')}
          >
            <Square className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">End Session</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Chat area                                                           */}
      {/* ------------------------------------------------------------------ */}
      <div
        className={[
          'flex-1 overflow-y-auto rounded-xl',
          'bg-gray-950/50 border border-gray-800',
          'p-4 sm:p-5',
          'flex flex-col gap-5',
        ].join(' ')}
      >
        {messages.map((msg, idx) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isLatest={idx === messages.length - 1}
          />
        ))}

        {/* Typing indicator */}
        {isTyping && <TypingIndicator />}

        {/* Scroll anchor */}
        <div ref={chatBottomRef} />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Input area                                                          */}
      {/* ------------------------------------------------------------------ */}
      <div className="mt-3 shrink-0">
        <div
          className={[
            'flex items-end gap-3 p-3 rounded-xl',
            'bg-gray-900/70 border border-gray-700',
            'transition-colors duration-150',
            'focus-within:border-red-600/50 focus-within:bg-gray-900/90',
          ].join(' ')}
        >
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            placeholder="Type your response… (Enter to send, Shift+Enter for new line)"
            rows={1}
            className={[
              'flex-1 resize-none bg-transparent text-sm text-gray-100',
              'placeholder-gray-600 leading-relaxed',
              'focus:outline-none',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'min-h-[40px] max-h-[160px] overflow-y-auto',
            ].join(' ')}
          />

          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isSending}
            aria-label="Send message"
            className={[
              'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
              'transition-all duration-150 ease-in-out',
              inputValue.trim() && !isSending
                ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/40 hover:-translate-y-0.5'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed',
            ].join(' ')}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-1.5 text-xs text-gray-600 text-center select-none">
          Enter to send &middot; Shift+Enter for new line &middot; AI responses are simulated for training purposes
        </p>
      </div>

      {/* Bounce keyframe injection */}
      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.6; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers for building AI message text
// ---------------------------------------------------------------------------

function buildGreeting(type: TrainingType, mode: TrainingMode, title: string): string {
  const modeIntros: Record<TrainingMode, string> = {
    practice:
      'We will work through targeted questions one at a time. After each response, I will give you detailed feedback with strengths, areas to improve, and study recommendations.',
    exam:
      'This is a timed simulation designed to mirror real exam conditions. Respond thoroughly, as if you were answering in front of an actual panel or exam board.',
    scenario:
      'I will present you with realistic scenarios from the field. Respond as you would on an actual call or interview, talking through your reasoning and actions out loud.',
  };

  const typeIntros: Record<TrainingType, string> = {
    'oral-board':
      'I am your AI oral board panel for today\'s session. I will ask you scenario-based and behavioral questions commonly used by fire department hiring boards.',
    'emt':
      'I am your AI EMT instructor. I will walk you through realistic patient scenarios that mirror what you will see on the NREMT exam and in the field.',
    'paramedic':
      'I am your AI paramedic instructor. We will cover advanced clinical scenarios including ACLS, pharmacology, and complex patient presentations.',
    'firefighter-1':
      'I am your AI Firefighter I instructor. We will work through operational scenarios aligned to NFPA 1001 Firefighter I competencies.',
    'firefighter-2':
      'I am your AI Firefighter II instructor. We will cover advanced topics including ICS, hazmat, fire investigation, and multi-company operations.',
  };

  return `Welcome to your ${title} training session. ${typeIntros[type]}\n\n${modeIntros[mode]}\n\nWhen you are ready, read the scenario below and type your response. Take your time — think through it as you would in real life.`;
}

function buildFeedbackIntro(score: number): string {
  if (score >= 9) {
    return "Outstanding response. That is well above the threshold you would need to pass. Here is your full evaluation:";
  }
  if (score >= 7) {
    return "Good response overall. You covered most of the critical elements. Here is your detailed feedback:";
  }
  if (score >= 5) {
    return "You addressed some key points, but there are important areas that need work before you are ready. Here is your evaluation:";
  }
  return "This response needs significant improvement. Review the feedback carefully — these are exactly the gaps that cause candidates to fail. Here is your evaluation:";
}

export default TrainingPage;
