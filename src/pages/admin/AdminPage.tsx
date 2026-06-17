import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  BarChart3,
  Settings,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  Upload,
  UserCog,
  FileBarChart2,
  CheckCircle2,
  Clock,
  FileText,
  BookOpen,
  Stethoscope,
  Flame,
  FlaskConical,
  Heart,
  Search,
  ChevronUp,
  ChevronDown,
  Plus,
  Filter,
  Eye,
  EyeOff,
  Save,
  X,
  Bell,
  Mail,
  Globe,
  Key,
  ToggleLeft,
  ToggleRight,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { StatCard } from '../../components/ui/StatCard';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type AdminTab = 'overview' | 'content' | 'analytics' | 'settings';

type ContentType = 'question-bank' | 'protocol' | 'study-guide' | 'reference';
type ContentStatus = 'active' | 'draft' | 'coming-soon';

interface ContentItem {
  id: string;
  title: string;
  type: ContentType;
  uploadedAt: string;
  status: ContentStatus;
  count?: string;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'basic' | 'pro' | 'enterprise';
  sessions: number;
  avgScore: number;
  lastActive: string;
  status: 'active' | 'inactive' | 'suspended';
}

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const MOCK_CONTENT: ContentItem[] = [
  {
    id: '1',
    title: 'NREMT EMT Question Bank',
    type: 'question-bank',
    uploadedAt: '2026-05-12',
    status: 'active',
    count: '250 questions',
  },
  {
    id: '2',
    title: 'LA County EMS Protocols 2026',
    type: 'protocol',
    uploadedAt: '2026-04-28',
    status: 'active',
    count: '148 pages',
  },
  {
    id: '3',
    title: 'NFPA 1001 Study Guide',
    type: 'study-guide',
    uploadedAt: '2026-03-15',
    status: 'active',
    count: '320 pages',
  },
  {
    id: '4',
    title: 'Firefighter Oral Board Question Set',
    type: 'question-bank',
    uploadedAt: '2026-05-30',
    status: 'draft',
    count: '85 questions',
  },
  {
    id: '5',
    title: 'Paramedic Pharmacology Reference',
    type: 'reference',
    uploadedAt: '2026-02-20',
    status: 'active',
    count: '210 drugs',
  },
  {
    id: '6',
    title: 'ECG Rhythm Library',
    type: 'reference',
    uploadedAt: '2026-06-01',
    status: 'coming-soon',
    count: '60 rhythms',
  },
];

const MOCK_USERS: AdminUser[] = [
  {
    id: '1',
    name: 'John Delgado',
    email: 'john.delgado@lapd.gov',
    plan: 'pro',
    sessions: 47,
    avgScore: 85,
    lastActive: '2026-06-17',
    status: 'active',
  },
  {
    id: '2',
    name: 'Sarah Mitchell',
    email: 'smitchell@ems.lacounty.gov',
    plan: 'pro',
    sessions: 32,
    avgScore: 78,
    lastActive: '2026-06-17',
    status: 'active',
  },
  {
    id: '3',
    name: 'Marcus Rivera',
    email: 'm.rivera@fdny.gov',
    plan: 'enterprise',
    sessions: 91,
    avgScore: 92,
    lastActive: '2026-06-16',
    status: 'active',
  },
  {
    id: '4',
    name: 'Aisha Thompson',
    email: 'a.thompson@gmail.com',
    plan: 'basic',
    sessions: 18,
    avgScore: 64,
    lastActive: '2026-06-14',
    status: 'active',
  },
  {
    id: '5',
    name: 'Kyle Patterson',
    email: 'kpatterson@firedept.org',
    plan: 'free',
    sessions: 5,
    avgScore: 58,
    lastActive: '2026-06-10',
    status: 'inactive',
  },
  {
    id: '6',
    name: 'Diana Nguyen',
    email: 'd.nguyen@paramedic.edu',
    plan: 'pro',
    sessions: 63,
    avgScore: 88,
    lastActive: '2026-06-17',
    status: 'active',
  },
  {
    id: '7',
    name: 'Terrence Walsh',
    email: 't.walsh@ems.net',
    plan: 'basic',
    sessions: 11,
    avgScore: 71,
    lastActive: '2026-06-12',
    status: 'active',
  },
  {
    id: '8',
    name: 'Priya Sharma',
    email: 'priya.sharma@nremt.org',
    plan: 'enterprise',
    sessions: 104,
    avgScore: 95,
    lastActive: '2026-06-16',
    status: 'active',
  },
  {
    id: '9',
    name: 'Connor McNeil',
    email: 'cmcneil@firescience.edu',
    plan: 'free',
    sessions: 3,
    avgScore: 61,
    lastActive: '2026-05-28',
    status: 'inactive',
  },
  {
    id: '10',
    name: 'Jasmine Brooks',
    email: 'j.brooks@cityems.gov',
    plan: 'pro',
    sessions: 29,
    avgScore: 76,
    lastActive: '2026-06-15',
    status: 'suspended',
  },
];

const RECENT_ACTIVITY = [
  { id: 1, icon: CheckCircle2, iconColor: 'text-emerald-400', text: 'John D. completed EMT exam', detail: '85%', time: '3 min ago' },
  { id: 2, icon: Activity, iconColor: 'text-sky-400', text: 'Sarah M. started Oral Board training', detail: null, time: '11 min ago' },
  { id: 3, icon: CheckCircle2, iconColor: 'text-emerald-400', text: 'Marcus R. passed Paramedic scenario', detail: '92%', time: '34 min ago' },
  { id: 4, icon: Users, iconColor: 'text-violet-400', text: 'New user registered: Aisha T.', detail: 'Basic plan', time: '1 hr ago' },
  { id: 5, icon: CheckCircle2, iconColor: 'text-emerald-400', text: 'Diana N. completed Firefighter-1 exam', detail: '88%', time: '2 hrs ago' },
  { id: 6, icon: AlertCircle, iconColor: 'text-amber-400', text: 'Kyle P. failed EMT practice — 3rd attempt', detail: '58%', time: '3 hrs ago' },
  { id: 7, icon: Upload, iconColor: 'text-red-400', text: 'Admin uploaded new protocol document', detail: 'LA County EMS', time: '5 hrs ago' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getScoreColor(score: number): string {
  if (score >= 85) return 'text-emerald-400';
  if (score >= 70) return 'text-sky-400';
  if (score >= 60) return 'text-amber-400';
  return 'text-red-400';
}

function getPlanVariant(plan: AdminUser['plan']): 'default' | 'info' | 'success' | 'warning' {
  switch (plan) {
    case 'enterprise': return 'warning';
    case 'pro': return 'success';
    case 'basic': return 'info';
    default: return 'default';
  }
}

function getStatusVariant(status: AdminUser['status']): 'success' | 'default' | 'danger' {
  switch (status) {
    case 'active': return 'success';
    case 'inactive': return 'default';
    case 'suspended': return 'danger';
  }
}

function getContentTypeLabel(type: ContentType): string {
  switch (type) {
    case 'question-bank': return 'Question Bank';
    case 'protocol': return 'Protocol';
    case 'study-guide': return 'Study Guide';
    case 'reference': return 'Reference';
  }
}

function getContentTypeVariant(type: ContentType): 'danger' | 'info' | 'success' | 'warning' {
  switch (type) {
    case 'question-bank': return 'danger';
    case 'protocol': return 'info';
    case 'study-guide': return 'success';
    case 'reference': return 'warning';
  }
}

function getContentTypeIcon(type: ContentType) {
  switch (type) {
    case 'question-bank': return BookOpen;
    case 'protocol': return FileText;
    case 'study-guide': return Stethoscope;
    case 'reference': return FlaskConical;
  }
}

// ---------------------------------------------------------------------------
// Tab Navigation
// ---------------------------------------------------------------------------

const TABS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'content', label: 'Content', icon: FolderOpen },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function TabBar({ active, onChange }: { active: AdminTab; onChange: (t: AdminTab) => void }) {
  return (
    <div className="flex items-center gap-1 bg-gray-900/60 border border-gray-800 rounded-xl p-1">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={[
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500',
            active === id
              ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
              : 'text-gray-400 hover:text-white hover:bg-gray-800',
          ].join(' ')}
        >
          <Icon className="w-4 h-4" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 1: Overview
// ---------------------------------------------------------------------------

function OverviewTab({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          icon={<Users className="w-5 h-5" />}
          title="Total Users"
          value="1,247"
          change={{ value: 8, positive: true }}
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          title="Active Today"
          value="89"
          change={{ value: 12, positive: true }}
        />
        <StatCard
          icon={<DollarSign className="w-5 h-5" />}
          title="Revenue"
          value="$12,450"
          change={{ value: 5, positive: true }}
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          title="Avg Score"
          value="76%"
          change={{ value: 3, positive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-5">
        {/* Recent Activity */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500">
                  <Clock className="w-4 h-4" />
                </div>
                <h2 className="text-base font-semibold text-white">Recent Activity</h2>
              </div>
              <span className="text-xs text-gray-500">Live feed</span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-gray-800/60">
              {RECENT_ACTIVITY.map(({ id, icon: Icon, iconColor, text, detail, time }) => (
                <li key={id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-800/20 transition-colors duration-100">
                  <span className={`mt-0.5 shrink-0 ${iconColor}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="text-sm text-gray-200">{text}</span>
                    {detail && (
                      <span className="ml-2 text-xs font-semibold text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded">
                        {detail}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs text-gray-600 whitespace-nowrap">{time}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-white">Quick Actions</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <button
                onClick={() => {}}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-red-600/10 border border-red-900/40 hover:bg-red-600/15 hover:border-red-800/60 transition-all duration-150 group text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-red-600/20 flex items-center justify-center text-red-400 shrink-0">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-red-300">Upload Content</p>
                  <p className="text-xs text-gray-500">Add new training materials</p>
                </div>
              </button>

              <button
                onClick={() => onNavigate('/admin')}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gray-800/40 border border-gray-800 hover:bg-gray-800/60 hover:border-gray-700 transition-all duration-150 group text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-gray-700/50 flex items-center justify-center text-gray-400 shrink-0">
                  <UserCog className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-200">Manage Users</p>
                  <p className="text-xs text-gray-500">Edit roles, suspend accounts</p>
                </div>
              </button>

              <button
                onClick={() => {}}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gray-800/40 border border-gray-800 hover:bg-gray-800/60 hover:border-gray-700 transition-all duration-150 group text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-gray-700/50 flex items-center justify-center text-gray-400 shrink-0">
                  <FileBarChart2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-200">View Reports</p>
                  <p className="text-xs text-gray-500">Export analytics & usage data</p>
                </div>
              </button>

              <button
                onClick={() => {}}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gray-800/40 border border-gray-800 hover:bg-gray-800/60 hover:border-gray-700 transition-all duration-150 group text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-gray-700/50 flex items-center justify-center text-gray-400 shrink-0">
                  <Heart className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-200">Platform Health</p>
                  <p className="text-xs text-gray-500">API status & performance</p>
                </div>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Upload Modal (UI only)
// ---------------------------------------------------------------------------

function UploadModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  function handleFakeUpload() {
    setTimeout(() => {
      setUploaded(true);
      setTimeout(() => {
        setUploaded(false);
        onClose();
      }, 1200);
    }, 800);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload New Content" size="md">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">Content Title</label>
            <input
              type="text"
              placeholder="e.g. NREMT EMT Question Bank"
              className="w-full rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 text-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 transition-all duration-150"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">Content Type</label>
            <select className="w-full rounded-lg bg-gray-800 border border-gray-700 text-gray-100 text-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 transition-all duration-150">
              <option value="question-bank">Question Bank</option>
              <option value="protocol">Protocol</option>
              <option value="study-guide">Study Guide</option>
              <option value="reference">Reference</option>
            </select>
          </div>
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFakeUpload(); }}
          className={[
            'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-10 px-6 text-center transition-all duration-200 cursor-pointer',
            dragOver
              ? 'border-red-500 bg-red-600/10'
              : 'border-gray-700 hover:border-gray-600 bg-gray-800/30 hover:bg-gray-800/50',
          ].join(' ')}
          onClick={handleFakeUpload}
        >
          {uploaded ? (
            <>
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
              <p className="text-sm font-medium text-emerald-400">Upload complete!</p>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-500">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-300">Drop file here or click to browse</p>
                <p className="text-xs text-gray-500 mt-1">PDF, DOCX, JSON up to 50 MB</p>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Status</label>
          <select className="w-full rounded-lg bg-gray-800 border border-gray-700 text-gray-100 text-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 transition-all duration-150">
            <option value="draft">Draft</option>
            <option value="active">Active (publish immediately)</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={<Upload className="w-4 h-4" />} onClick={handleFakeUpload}>
            Upload
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Tab 2: Content Management
// ---------------------------------------------------------------------------

function ContentTab() {
  const [filter, setFilter] = useState<ContentType | 'all'>('all');
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = useMemo(() =>
    filter === 'all' ? MOCK_CONTENT : MOCK_CONTENT.filter((c) => c.type === filter),
    [filter],
  );

  return (
    <div className="space-y-4">
      <UploadModal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as ContentType | 'all')}
            className="rounded-lg bg-gray-800 border border-gray-700 text-gray-200 text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 transition-all duration-150"
          >
            <option value="all">All Types</option>
            <option value="question-bank">Question Bank</option>
            <option value="protocol">Protocol</option>
            <option value="study-guide">Study Guide</option>
            <option value="reference">Reference</option>
          </select>
          <span className="text-xs text-gray-500">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</span>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setUploadOpen(true)}
        >
          Upload New
        </Button>
      </div>

      {/* Content List */}
      <Card>
        <div className="divide-y divide-gray-800/60">
          {filtered.map((item) => {
            const TypeIcon = getContentTypeIcon(item.type);
            return (
              <div
                key={item.id}
                className="flex items-center gap-4 px-5 py-4 hover:bg-gray-800/20 transition-colors duration-100"
              >
                {/* Icon */}
                <div className="w-10 h-10 rounded-lg bg-gray-800 border border-gray-700/60 flex items-center justify-center text-gray-400 shrink-0">
                  <TypeIcon className="w-4 h-4" />
                </div>

                {/* Title + count */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-gray-100">{item.title}</p>
                    {item.status === 'coming-soon' && (
                      <span className="text-xs bg-violet-950/60 text-violet-400 border border-violet-800/60 px-2 py-0.5 rounded-full font-medium">
                        Coming Soon
                      </span>
                    )}
                  </div>
                  {item.count && (
                    <p className="text-xs text-gray-500 mt-0.5">{item.count}</p>
                  )}
                </div>

                {/* Type badge */}
                <Badge variant={getContentTypeVariant(item.type)} size="sm">
                  {getContentTypeLabel(item.type)}
                </Badge>

                {/* Status badge */}
                {item.status !== 'coming-soon' && (
                  <Badge
                    variant={item.status === 'active' ? 'success' : 'default'}
                    size="sm"
                  >
                    {item.status === 'active' ? 'Active' : 'Draft'}
                  </Badge>
                )}

                {/* Date */}
                <span className="text-xs text-gray-600 hidden md:block shrink-0">
                  {formatDate(item.uploadedAt)}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button className="w-8 h-8 rounded-lg text-gray-500 hover:text-gray-200 hover:bg-gray-800 flex items-center justify-center transition-colors duration-150">
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button className="w-8 h-8 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-950/30 flex items-center justify-center transition-colors duration-150">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 3: User Analytics
// ---------------------------------------------------------------------------

type SortField = 'name' | 'sessions' | 'avgScore' | 'lastActive';
type SortDir = 'asc' | 'desc';

function AnalyticsTab() {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('avgScore');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  const displayed = useMemo(() => {
    const query = search.toLowerCase();
    const filtered = MOCK_USERS.filter(
      (u) =>
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.plan.includes(query),
    );
    return [...filtered].sort((a, b) => {
      let av: string | number, bv: string | number;
      switch (sortField) {
        case 'name': av = a.name; bv = b.name; break;
        case 'sessions': av = a.sessions; bv = b.sessions; break;
        case 'avgScore': av = a.avgScore; bv = b.avgScore; break;
        case 'lastActive': av = a.lastActive; bv = b.lastActive; break;
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [search, sortField, sortDir]);

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ChevronUp className="w-3 h-3 text-gray-700" />;
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-red-400" />
      : <ChevronDown className="w-3 h-3 text-red-400" />;
  }

  return (
    <div className="space-y-4">
      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Users', value: '1,247' },
          { label: 'Pro / Enterprise', value: '384' },
          { label: 'Avg Sessions / User', value: '29' },
          { label: 'Platform Avg Score', value: '76%' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <p className="text-xs text-gray-500 font-medium">{label}</p>
            <p className="text-2xl font-bold text-white mt-1 tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by name, email or plan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 text-sm py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 transition-all duration-150"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                {(
                  [
                    { label: 'Name', field: 'name' as SortField },
                    { label: 'Email', field: null },
                    { label: 'Plan', field: null },
                    { label: 'Sessions', field: 'sessions' as SortField },
                    { label: 'Avg Score', field: 'avgScore' as SortField },
                    { label: 'Last Active', field: 'lastActive' as SortField },
                    { label: 'Status', field: null },
                  ] as { label: string; field: SortField | null }[]
                ).map(({ label, field }) => (
                  <th
                    key={label}
                    onClick={field ? () => handleSort(field) : undefined}
                    className={[
                      'text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3',
                      field ? 'cursor-pointer hover:text-gray-300 select-none' : '',
                    ].join(' ')}
                  >
                    <span className="inline-flex items-center gap-1">
                      {label}
                      {field && <SortIcon field={field} />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {displayed.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-gray-600 text-sm">
                    No users match your search.
                  </td>
                </tr>
              ) : (
                displayed.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-800/20 transition-colors duration-100 group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <span className="font-medium text-gray-200">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{user.email}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={getPlanVariant(user.plan)} size="sm">
                        {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-gray-300">{user.sessions}</td>
                    <td className="px-5 py-3.5">
                      <span className={`tabular-nums font-semibold ${getScoreColor(user.avgScore)}`}>
                        {user.avgScore}%
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{formatDate(user.lastActive)}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={getStatusVariant(user.status)} size="sm">
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-gray-800/60 flex items-center justify-between">
          <span className="text-xs text-gray-600">
            Showing {displayed.length} of {MOCK_USERS.length} users
          </span>
          <div className="flex items-center gap-1">
            <button className="w-7 h-7 rounded text-gray-500 hover:text-white hover:bg-gray-800 flex items-center justify-center transition-colors text-xs font-medium">
              1
            </button>
            <button className="w-7 h-7 rounded text-gray-500 hover:text-white hover:bg-gray-800 flex items-center justify-center transition-colors text-xs">
              2
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 4: Settings
// ---------------------------------------------------------------------------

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
          'relative inline-flex w-11 h-6 items-center rounded-full shrink-0 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950',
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

function SettingsTab() {
  const [siteName, setSiteName] = useState('First Responder Academy');
  const [supportEmail, setSupportEmail] = useState('support@firstresponderacademy.com');
  const [defaultDifficulty, setDefaultDifficulty] = useState('medium');
  const [enableRegistration, setEnableRegistration] = useState(true);
  const [apiKey, setApiKey] = useState('sk-proj-••••••••••••••••••••••••••••••••');
  const [showApiKey, setShowApiKey] = useState(false);
  const [notifications, setNotifications] = useState({
    newUsers: true,
    lowScoreAlerts: true,
    weeklyDigest: true,
    systemErrors: false,
  });
  const [saved, setSaved] = useState<string | null>(null);

  function handleSave(section: string) {
    setSaved(section);
    setTimeout(() => setSaved(null), 2500);
  }

  const inputCls =
    'w-full rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 text-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 hover:border-gray-600 transition-all duration-150';
  const selectCls =
    'w-full rounded-lg bg-gray-800 border border-gray-700 text-gray-100 text-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 hover:border-gray-600 transition-all duration-150';
  const labelCls = 'text-sm font-medium text-gray-300 mb-1.5 block';

  return (
    <div className="space-y-5 max-w-2xl">

      {/* Platform Settings */}
      <Card>
        <CardHeader>
          <div className="w-8 h-8 rounded-lg bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500">
            <Globe className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-white">Platform Settings</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className={labelCls}>Site Name</label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Support Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Default Difficulty</label>
            <select
              value={defaultDifficulty}
              onChange={(e) => setDefaultDifficulty(e.target.value)}
              className={selectCls}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="adaptive">Adaptive</option>
            </select>
          </div>
          <div className="border-t border-gray-800 pt-3">
            <ToggleSwitch
              checked={enableRegistration}
              onChange={setEnableRegistration}
              label="Enable Public Registration"
              description="Allow new users to create accounts without an invite"
            />
          </div>
          <div className="flex items-center justify-between pt-1">
            {saved === 'platform' && (
              <span className="text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Settings saved
              </span>
            )}
            <div className={saved === 'platform' ? '' : 'ml-auto'}>
              <Button
                variant="primary"
                size="sm"
                icon={<Save className="w-4 h-4" />}
                onClick={() => handleSave('platform')}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card>
        <CardHeader>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-800/40 flex items-center justify-center text-amber-500">
            <Key className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-white">API Configuration</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className={labelCls}>OpenAI API Key</label>
            <div className="relative flex items-center">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className={`${inputCls} pr-10 font-mono tracking-widest`}
              />
              <button
                onClick={() => setShowApiKey((v) => !v)}
                className="absolute right-3 text-gray-500 hover:text-gray-300 transition-colors"
                aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-1.5">
              Used for AI-powered oral board and scenario training. Never share this key.
            </p>
          </div>
          <div className="flex items-center justify-between pt-1">
            {saved === 'api' && (
              <span className="text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> API key updated
              </span>
            )}
            <div className={saved === 'api' ? '' : 'ml-auto'}>
              <Button
                variant="primary"
                size="sm"
                icon={<Save className="w-4 h-4" />}
                onClick={() => handleSave('api')}
              >
                Update Key
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-800/40 flex items-center justify-center text-sky-400">
            <Bell className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-white">Notification Settings</h2>
        </CardHeader>
        <CardContent className="divide-y divide-gray-800/60">
          <ToggleSwitch
            checked={notifications.newUsers}
            onChange={(v) => setNotifications((n) => ({ ...n, newUsers: v }))}
            label="New User Registrations"
            description="Get notified when a new account is created"
          />
          <ToggleSwitch
            checked={notifications.lowScoreAlerts}
            onChange={(v) => setNotifications((n) => ({ ...n, lowScoreAlerts: v }))}
            label="Low Score Alerts"
            description="Alert when a user scores below 60% three times in a row"
          />
          <ToggleSwitch
            checked={notifications.weeklyDigest}
            onChange={(v) => setNotifications((n) => ({ ...n, weeklyDigest: v }))}
            label="Weekly Platform Digest"
            description="Email summary of platform activity every Monday"
          />
          <ToggleSwitch
            checked={notifications.systemErrors}
            onChange={(v) => setNotifications((n) => ({ ...n, systemErrors: v }))}
            label="System Error Alerts"
            description="Immediate alert for API failures or critical errors"
          />
          <div className="flex items-center justify-between pt-3">
            {saved === 'notifications' && (
              <span className="text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Preferences saved
              </span>
            )}
            <div className={saved === 'notifications' ? '' : 'ml-auto'}>
              <Button
                variant="primary"
                size="sm"
                icon={<Save className="w-4 h-4" />}
                onClick={() => handleSave('notifications')}
              >
                Save Preferences
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main AdminPage
// ---------------------------------------------------------------------------

export function AdminPage({ onNavigate }: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('overview');

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Admin Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage your platform, users, and content.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Last synced just now</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>

        {/* Tab Navigation */}
        <TabBar active={tab} onChange={setTab} />

        {/* Tab Content */}
        {tab === 'overview' && <OverviewTab onNavigate={onNavigate} />}
        {tab === 'content' && <ContentTab />}
        {tab === 'analytics' && <AnalyticsTab />}
        {tab === 'settings' && <SettingsTab />}

      </div>
    </div>
  );
}

export default AdminPage;
