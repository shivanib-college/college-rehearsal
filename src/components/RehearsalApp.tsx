'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Download,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  Info,
  Layers,
  PenTool,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { COLLEGES } from '@/data/colleges';
import { Activity, CollegeProfile, Course, GradeLevel, Honor, RehearsalState } from '@/types/application';
import { exportApplicationPdf } from '@/utils/exportPdf';

const STORAGE_KEY = 'dryrun_navy_cream_v1';

type TopSection = 'landing' | 'grades' | 'sandbox' | 'faq';
type GradeTab = '9th' | '10th' | '11th' | '12th';
type SandboxTab = 'overview' | 'courses' | 'activities' | 'essays' | 'decoder';
type FaqAudience = 'students' | 'parents' | 'counselors';

const GRADE_PLAYBOOKS: Record<
  GradeTab,
  {
    title: string;
    subtitle: string;
    runwayBadge: string;
    focusAreas: string[];
    milestones: { phase: string; action: string; whyItMatters: string }[];
  }
> = {
  '9th': {
    title: '9th Grade Playbook: Curiosity & Foundations',
    subtitle: 'Build steady study habits, explore clubs without overcommitting, and learn how high school courses stack.',
    runwayBadge: '~3 Years Until Applications Open',
    focusAreas: ['Core academic habits', '1–2 genuine interests', 'Reading & clear writing'],
    milestones: [
      {
        phase: 'Fall / Winter',
        action: 'Settle into core classes and ask teachers how to prepare for tests early.',
        whyItMatters: 'Colleges look closely at trajectory—starting strong makes junior and senior year much lighter.',
      },
      {
        phase: 'Spring',
        action: 'Pick one or two activities you actually enjoy and stick with them rather than sampling ten clubs.',
        whyItMatters: 'Multi-year commitment shows authenticity far better than a long list of one-semester signups.',
      },
      {
        phase: 'Summer',
        action: 'Read books, work a starter job/volunteer shift, or build a small personal project.',
        whyItMatters: 'Summer time gives you room to explore ideas outside of school bells.',
      },
    ],
  },
  '10th': {
    title: '10th Grade Playbook: Exploration & Baseline Rehearsal',
    subtitle: 'Step into deeper responsibility, test your first AP/Honors rigor, and run a zero-pressure DryRun baseline.',
    runwayBadge: '~1.5–2 Years Until Applications Open',
    focusAreas: ['Course rigor balance', 'Taking initiative', '150-char activity muscle memory'],
    milestones: [
      {
        phase: 'Fall',
        action: 'Take the PSAT 10 / practice tests if offered so standardized formats feel familiar.',
        whyItMatters: 'Familiarity lowers test-day anxiety and shows which sections reward early practice.',
      },
      {
        phase: 'Winter / Spring',
        action: 'Log your current classes, activities, and 150-character descriptions inside the DryRun Sandbox.',
        whyItMatters: 'Seeing real character limits early shows how concise your impact statements need to be.',
      },
      {
        phase: 'Summer',
        action: 'Seek real ownership—leading a project, tutoring, team role, or summer program/job.',
        whyItMatters: 'Sophomore-to-junior summer often anchors your strongest essay stories and activity slots.',
      },
    ],
  },
  '11th': {
    title: '11th Grade Playbook: Rigor, Testing & College List',
    subtitle: 'Junior year grades carry major weight. Build a balanced college list and identify two teachers who know you well.',
    runwayBadge: '6–9 Months Until Aug 1 Launch',
    focusAreas: ['Junior year grades', 'ACT/SAT plan', 'Teacher recommendation relationships'],
    milestones: [
      {
        phase: 'Fall / Winter',
        action: 'Stay locked in on junior coursework and map out your ACT/SAT testing dates.',
        whyItMatters: 'Many universities require test scores (or reward strong scores), and junior grades are the most recent full year.',
      },
      {
        phase: 'Spring',
        action: 'Research target colleges—check test policies, SRAR rules, and direct-admit major requirements.',
        whyItMatters: 'Knowing whether a school uses SRAR or requires Early Action prevents last-minute surprises.',
      },
      {
        phase: 'Late Spring / Summer',
        action: 'Ask two core teachers for recommendation letters and start drafting your 650-word personal essay.',
        whyItMatters: 'Starting in summer lets you revise calmly instead of rushing alongside school deadlines.',
      },
    ],
  },
  '12th': {
    title: '12th Grade Playbook: Execution, Deadlines & Clarity',
    subtitle: 'Turn your preparation into clean submissions—stay organized on Early Action, SRAR, and school supplements.',
    runwayBadge: 'Application Season Execution',
    focusAreas: ['Deadlines & portals', 'School-specific supplements', 'Final grade & transcript check'],
    milestones: [
      {
        phase: 'Late Summer – Oct',
        action: 'Finalize your Common App / coalition profile, activity order, and personal statement.',
        whyItMatters: 'Having your core application ready early frees time for college-specific essays and scholarships.',
      },
      {
        phase: 'Oct – Nov 1',
        action: 'Submit Early Action / priority applications ahead of Nov 1 where scholarships or direct admits apply.',
        whyItMatters: 'Many public flagships tie merit aid and competitive programs to early deadlines.',
      },
      {
        phase: 'Winter – Spring',
        action: 'Complete Regular Decision deadlines, SRAR updates, financial aid forms, and compare final offers.',
        whyItMatters: 'Comparing net costs and campus fit side-by-side helps you choose with confidence.',
      },
    ],
  },
};

const FAQS_BY_AUDIENCE: Record<FaqAudience, { q: string; a: string }[]> = {
  students: [
    {
      q: 'Why does DryRun not have an AI essay grader or AI score?',
      a: 'Admissions officers do not grade essays with a robot, and fake "chancing scores" often create unnecessary panic. DryRun gives you the real constraints (150-character activity boxes, 650-word essay cap, Core GPA math, and school rules) so you can practice cleanly.',
    },
    {
      q: 'I am only in 9th or 10th grade—is it too early to use this?',
      a: 'Not at all. Treating this like a low-stakes practice test shows you what colleges actually look for while you still have plenty of time to grow interests, grades, and writing habits.',
    },
    {
      q: 'Where is my data saved?',
      a: 'Right inside your own browser using localStorage. You can also export a JSON snapshot or a clean PDF packet anytime.',
    },
  ],
  parents: [
    {
      q: 'How can I support my teen without turning every dinner into a college talk?',
      a: 'Use DryRun as a shared reference tool rather than a scorecard. Focus on big-picture milestones—like testing timelines, Early Action dates, and net-price conversations—while letting your teen own their voice and activities.',
    },
    {
      q: 'Why do colleges recalculate GPA or ask for SRAR?',
      a: 'Every high school grades and weights classes differently. Many universities recalculate a core GPA or use a Self-Reported Academic Record (SRAR) so they can compare applicants on a consistent footing.',
    },
    {
      q: 'Is there any account sign-up or hidden fee?',
      a: 'No accounts, no backend database, and no cost for families.',
    },
  ],
  counselors: [
    {
      q: 'How can high school counselors or mentors use DryRun with students?',
      a: 'Use it in workshops or advisory periods to demystify application mechanics—especially the 150-character activity constraint, SRAR/testing rules, and timeline planning—before senior-year crunch time.',
    },
    {
      q: 'Does DryRun store student records on an external server?',
      a: 'No. Everything stays client-side in the student’s browser unless they explicitly download a JSON or PDF file to share with you.',
    },
  ],
};

const DEMYSTIFIER_ITEMS: { id: string; term: string; category: string; plainEnglish: string }[] = [
  {
    id: 'ferpa',
    term: 'FERPA Waiver',
    category: 'Recommendations',
    plainEnglish:
      'A standard checkbox waiving your right to view teacher/counselor recommendations after enrolling. Most students waive access so admissions readers know evaluations are candid.',
  },
  {
    id: 'srar',
    term: 'SRAR / SSAR',
    category: 'Transcripts',
    plainEnglish:
      'Self-Reported Academic Record: you type your high school courses, levels, and grades into an online portal alongside (or ahead of) official transcript verification.',
  },
  {
    id: 'ea_ed',
    term: 'Early Action vs. Early Decision',
    category: 'Deadlines',
    plainEnglish:
      'Early Action (EA) is early and non-binding. Early Decision (ED) is binding—if admitted, you commit to attending and withdraw other applications.',
  },
  {
    id: 'test_policy',
    term: 'Test-Required / Optional / Blind',
    category: 'Testing',
    plainEnglish:
      'Test-Required expects ACT/SAT scores; Test-Optional lets you choose whether to submit; Test-Blind never uses scores in admissions decisions.',
  },
  {
    id: 'activities_150',
    term: '150-Character Activity Cap',
    category: 'Activities',
    plainEnglish:
      'Common App limits each activity description to 150 characters—roughly 20–25 words—rewarding clear verbs and concrete impact.',
  },
  {
    id: 'demonstrated_interest',
    term: 'Demonstrated Interest',
    category: 'Admissions Fit',
    plainEnglish:
      'Whether you engage meaningfully with a college (visiting, attending sessions, opening info) when that school factors engagement into holistic review.',
  },
];

const INITIAL_STATE: RehearsalState = {
  snapshotLabel: 'DryRun Baseline',
  currentGrade: '10th',
  selectedCollegeId: 'common-app-general',
  customCollege: null,
  courses: [
    { id: 'c1', name: 'English', subject: 'English', level: 'Regular', grade: 'A' },
    { id: 'c2', name: 'Algebra II / Honors', subject: 'Math', level: 'Honors', grade: 'A' },
    { id: 'c3', name: 'Chemistry', subject: 'Science', level: 'Regular', grade: 'A' },
    { id: 'c4', name: 'World / AP History', subject: 'Social Studies', level: 'AP/IB/Dual Enrollment', grade: 'A' },
  ],
  activities: [
    {
      id: 'a1',
      role: '',
      organization: '',
      description: '',
      hoursPerWeek: 4,
      weeksPerYear: 36,
      activeVerbChecked: false,
      impactMetricChecked: false,
      outsiderClearChecked: false,
    },
  ],
  honors: [],
  personalEssay: '',
  supplementEssay: '',
  checklist: {},
};

const GRADE_POINTS: Record<Course['grade'], number> = { A: 4.0, B: 3.0, C: 2.0, D: 1.0, F: 0.0 };
const LEVEL_BONUS: Record<Course['level'], number> = { Regular: 0, Honors: 0.5, 'AP/IB/Dual Enrollment': 1.0 };

export default function RehearsalApp() {
  const [state, setState] = useState<RehearsalState>(INITIAL_STATE);
  const [section, setSection] = useState<TopSection>('landing');
  const [gradeTab, setGradeTab] = useState<GradeTab>('10th');
  const [sandboxTab, setSandboxTab] = useState<SandboxTab>('overview');
  const [faqAudience, setFaqAudience] = useState<FaqAudience>('students');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [collegeSearch, setCollegeSearch] = useState('');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [customTestPolicy, setCustomTestPolicy] = useState<CollegeProfile['testPolicy']>('Test-Optional');
  const [customUsesSrar, setCustomUsesSrar] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(
    'What draws you to this university’s academic environment and community, and how do you plan to engage?'
  );
  const [customWordLimit, setCustomWordLimit] = useState(250);

  const [sprintSeconds, setSprintSeconds] = useState<number>(15 * 60);
  const [sprintRunning, setSprintRunning] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as RehearsalState;
        setState({ ...INITIAL_STATE, ...parsed });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    if (!sprintRunning) return;
    const timer = window.setInterval(() => {
      setSprintSeconds((prev) => {
        if (prev <= 1) {
          setSprintRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sprintRunning]);

  const allColleges = useMemo(() => {
    return state.customCollege ? [state.customCollege, ...COLLEGES] : COLLEGES;
  }, [state.customCollege]);

  const activeCollege = useMemo(() => {
    return allColleges.find((c) => c.id === state.selectedCollegeId) || COLLEGES[0];
  }, [allColleges, state.selectedCollegeId]);

  const filteredColleges = useMemo(() => {
    const q = collegeSearch.trim().toLowerCase();
    if (!q) return allColleges;
    return allColleges.filter(
      (c) => c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q)
    );
  }, [allColleges, collegeSearch]);

  const coreGpa = useMemo(() => {
    const coreCourses = state.courses.filter((c) => c.subject !== 'Elective');
    if (coreCourses.length === 0) return 'N/A';
    const total = coreCourses.reduce((sum, c) => sum + GRADE_POINTS[c.grade] + LEVEL_BONUS[c.level], 0);
    return (total / coreCourses.length).toFixed(2);
  }, [state.courses]);

  const filledActivitiesCount = useMemo(
    () => state.activities.filter((a) => a.role.trim() || a.organization.trim() || a.description.trim()).length,
    [state.activities]
  );

  const personalWordCount = useMemo(() => {
    const trimmed = state.personalEssay.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [state.personalEssay]);

  const supplementWordCount = useMemo(() => {
    const trimmed = state.supplementEssay.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [state.supplementEssay]);

  const handleSaveCustomCollege = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const created: CollegeProfile = {
      id: 'custom-college',
      name: customName.trim(),
      location: customLocation.trim() || 'Custom College',
      platform: 'Common App',
      testPolicy: customTestPolicy,
      usesSrar: customUsesSrar,
      recalculatesCoreGpa: true,
      supplementPrompt: customPrompt.trim() || 'Why is this college a strong fit for your goals?',
      supplementWordLimit: customWordLimit || 250,
      tips: [
        `Custom rehearsal profile added for ${customName.trim()}. Confirm exact deadlines and supplemental prompts on the official admissions site.`,
        `Policy set to ${customTestPolicy}${customUsesSrar ? ' • Uses SRAR self-reported grades' : ''}.`,
      ],
    };
    setState((prev) => ({
      ...prev,
      customCollege: created,
      selectedCollegeId: created.id,
    }));
    setShowCustomModal(false);
    setCollegeSearch('');
  };

  const addCourse = () => {
    setState((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        { id: `c-${Date.now()}`, name: '', subject: 'English', level: 'Regular', grade: 'A' },
      ],
    }));
  };

  const updateCourse = (id: string, patch: Partial<Course>) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const removeCourse = (id: string) => {
    setState((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== id) }));
  };

  const addActivity = () => {
    if (state.activities.length >= 10) return;
    setState((prev) => ({
      ...prev,
      activities: [
        ...prev.activities,
        {
          id: `a-${Date.now()}`,
          role: '',
          organization: '',
          description: '',
          hoursPerWeek: 4,
          weeksPerYear: 30,
          activeVerbChecked: false,
          impactMetricChecked: false,
          outsiderClearChecked: false,
        },
      ],
    }));
  };

  const updateActivity = (id: string, patch: Partial<Activity>) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const removeActivity = (id: string) => {
    setState((prev) => ({ ...prev, activities: prev.activities.filter((a) => a.id !== id) }));
  };

  const addHonor = () => {
    if (state.honors.length >= 5) return;
    setState((prev) => ({
      ...prev,
      honors: [
        ...prev.honors,
        { id: `h-${Date.now()}`, title: '', gradeLevel: state.currentGrade, level: 'School' },
      ],
    }));
  };

  const updateHonor = (id: string, patch: Partial<Honor>) => {
    setState((prev) => ({
      ...prev,
      honors: prev.honors.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));
  };

  const removeHonor = (id: string) => {
    setState((prev) => ({ ...prev, honors: prev.honors.filter((h) => h.id !== id) }));
  };

  const exportJsonSnapshot = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.snapshotLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-dryrun.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RehearsalState;
        setState({ ...INITIAL_STATE, ...parsed });
      } catch {
        alert('Could not read that snapshot JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const resetAll = () => {
    if (!window.confirm('Reset all local DryRun data?')) return;
    setState(INITIAL_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const mins = Math.floor(sprintSeconds / 60);
  const secs = sprintSeconds % 60;
  const currentPlaybook = GRADE_PLAYBOOKS[gradeTab];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F172A]">
      {/* Editorial Navy & Cream Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#0F172A]/12 bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setSection('landing')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-[#FAF7F2] shadow-xs">
              <Compass className="h-5 w-5 text-[#FDE68A]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-xl font-semibold tracking-tight text-[#0F172A]">
                  DryRun
                </span>
                <span className="rounded-full border border-[#0F172A]/15 bg-[#F3EDE2] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A8A]">
                  Navy & Cream Edition
                </span>
              </div>
              <p className="text-[11px] text-[#475569]">Calm college-app rehearsal • Zero AI • Local browser only</p>
            </div>
          </button>

          {/* Primary Section Pill Tabs */}
          <nav className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#0F172A]/12 bg-[#F3EDE2] p-1">
            {[
              { id: 'landing', label: 'Overview', icon: Home },
              { id: 'grades', label: '9th–12th Grades', icon: GraduationCap },
              { id: 'sandbox', label: 'App Sandbox', icon: Layers },
              { id: 'faq', label: 'FAQs', icon: HelpCircle },
            ].map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id as TopSection)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#0F172A] text-[#FAF7F2] shadow-xs'
                      : 'text-[#334155] hover:bg-[#FAF7F2]/70 hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Export Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={exportJsonSnapshot}
              className="inline-flex items-center gap-1 rounded-xl border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F3EDE2]"
              title="Download JSON snapshot"
            >
              <Download className="h-3.5 w-3.5" /> Save
            </button>
            <label
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F3EDE2]"
              title="Load saved JSON snapshot"
            >
              <Upload className="h-3.5 w-3.5" /> Load
              <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => exportApplicationPdf(state, activeCollege, coreGpa)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172554]"
            >
              <FileText className="h-3.5 w-3.5" /> PDF
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-xl p-1.5 text-[#64748B] hover:bg-rose-50 hover:text-rose-700"
              title="Reset local data"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* 1. LANDING PAGE */}
        {section === 'landing' && (
          <div className="space-y-8">
            <section className="grid gap-6 rounded-3xl border border-[#0F172A]/12 bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-10">
              <div className="space-y-5 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#1E3A8A]/20 bg-[#F3EDE2] px-3.5 py-1 text-xs font-semibold text-[#1E3A8A]">
                  <Sparkles className="h-3.5 w-3.5" /> A Calm Practice Run for College Applications
                </div>
                <h1 className="font-editorial text-3xl font-semibold leading-tight text-[#0F172A] sm:text-5xl">
                  Rehearse the real application before senior year ever starts.
                </h1>
                <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                  College applications feel overwhelming mostly because the rules and boxes are unfamiliar. DryRun gives
                  you plain-English explanations, grade-by-grade roadmaps (9th–12th), and a real sandbox for{' '}
                  <strong className="text-[#0F172A]">any college</strong>—with no AI scoring, no accounts, and zero
                  pressure.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSection('sandbox')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-semibold text-[#FAF7F2] shadow-xs hover:bg-[#1E293B]"
                  >
                    Open Rehearsal Sandbox <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('grades')}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#0F172A]/20 bg-[#FAF7F2] px-5 py-3 text-sm font-semibold text-[#0F172A] hover:bg-[#F3EDE2]"
                  >
                    Explore 9th–12th Grade Tabs
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#0F172A]/10 bg-[#0F172A] p-6 text-[#FAF7F2] lg:col-span-5">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#FDE68A]">
                    Why DryRun Is Built This Way
                  </div>
                  <h2 className="mt-2 font-editorial text-2xl font-medium">
                    Clarity over panic. Muscle memory over guesswork.
                  </h2>
                  <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#E2E8F0]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
                      <span>
                        <strong className="text-white">Every college supported:</strong> Choose from flagship, private,
                        and UC profiles or add any university custom-built to your list.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
                      <span>
                        <strong className="text-white">True character & word limits:</strong> Practice 150-character
                        activity lines, 650-word personal essays, and timed 15-minute sprints.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
                      <span>
                        <strong className="text-white">Private by default:</strong> Stored locally in your browser;
                        export PDFs or JSON snapshots whenever you want.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-[#CBD5E1]">
                  <span>Target Sandbox: {activeCollege.name}</span>
                  <button
                    type="button"
                    onClick={() => setSection('faq')}
                    className="font-semibold text-[#FDE68A] hover:underline"
                  >
                    Read FAQs →
                  </button>
                </div>
              </div>
            </section>

            {/* 3 Audience Cards */}
            <section className="grid gap-4 md:grid-cols-3">
              {[
                {
                  title: 'For Students (9th–12th)',
                  desc: 'See how today’s classes, activities, and writing habits translate into real application boxes without feeling judged.',
                  actionLabel: 'View Grade Playbooks',
                  onClick: () => {
                    setSection('grades');
                  },
                },
                {
                  title: 'For Parents & Families',
                  desc: 'Understand terms like Early Action vs. Early Decision, SRAR, and testing policies in plain English so conversations stay calm.',
                  actionLabel: 'Parent FAQ',
                  onClick: () => {
                    setFaqAudience('parents');
                    setSection('faq');
                  },
                },
                {
                  title: 'For Counselors & Mentors',
                  desc: 'Give students hands-on practice with 150-character activity slots and essay limits before peak senior-year deadlines.',
                  actionLabel: 'Counselor FAQ',
                  onClick: () => {
                    setFaqAudience('counselors');
                    setSection('faq');
                  },
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="flex flex-col justify-between rounded-2xl border border-[#0F172A]/12 bg-white p-6 shadow-2xs"
                >
                  <div>
                    <h3 className="font-editorial text-xl font-semibold text-[#0F172A]">{card.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">{card.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={card.onClick}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1E3A8A] hover:underline"
                  >
                    {card.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* 2. GRADE-BY-GRADE TABS (9th, 10th, 11th, 12th) */}
        {section === 'grades' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0F172A]/12 bg-white p-5">
              <div>
                <h1 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                  Grade-by-Grade College Readiness Tabs
                </h1>
                <p className="text-xs text-[#475569]">
                  Switch between grades to see what matters right now—and what can wait.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F3EDE2] p-1">
                {(['9th', '10th', '11th', '12th'] as GradeTab[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeTab(g)}
                    className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                      gradeTab === g
                        ? 'bg-[#0F172A] text-[#FAF7F2]'
                        : 'text-[#334155] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {g} Grade
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#0F172A]/12 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F172A]/10 pb-5">
                <div>
                  <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-semibold text-[#1E3A8A]">
                    {currentPlaybook.runwayBadge}
                  </span>
                  <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                    {currentPlaybook.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">{currentPlaybook.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setState((prev) => ({ ...prev, currentGrade: gradeTab }));
                    setSection('sandbox');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1E293B]"
                >
                  Practice as {gradeTab} Grader <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {currentPlaybook.focusAreas.map((area) => (
                  <span
                    key={area}
                    className="rounded-xl border border-[#0F172A]/12 bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
                  >
                    Focus: {area}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {currentPlaybook.milestones.map((m, idx) => (
                  <div
                    key={m.phase}
                    className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5"
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
                      Step {idx + 1} • {m.phase}
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-[#0F172A]">{m.action}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">{m.whyItMatters}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. FULL REHEARSAL SANDBOX */}
        {section === 'sandbox' && (
          <div className="space-y-6">
            {/* College & Profile Control Card */}
            <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="flex flex-wrap gap-3 lg:col-span-5">
                  <div className="min-w-[140px] flex-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Snapshot Name
                    </label>
                    <input
                      type="text"
                      value={state.snapshotLabel}
                      onChange={(e) => setState((prev) => ({ ...prev, snapshotLabel: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#0F172A]"
                    />
                  </div>
                  <div className="w-32">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Grade Level
                    </label>
                    <select
                      value={state.currentGrade}
                      onChange={(e) => setState((prev) => ({ ...prev, currentGrade: e.target.value as GradeLevel }))}
                      className="mt-1 w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#0F172A]"
                    >
                      <option value="9th">9th Grade</option>
                      <option value="10th">10th Grade</option>
                      <option value="11th">11th Grade</option>
                      <option value="12th">12th Grade</option>
                    </select>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Select Any College or Add Custom School
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowCustomModal((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1E3A8A] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Any College
                    </button>
                  </div>
                  <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                    <div className="relative sm:w-48">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#64748B]" />
                      <input
                        type="text"
                        value={collegeSearch}
                        onChange={(e) => setCollegeSearch(e.target.value)}
                        placeholder="Search schools..."
                        className="w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] py-2 pl-8 pr-3 text-xs text-[#0F172A]"
                      />
                    </div>
                    <select
                      value={state.selectedCollegeId}
                      onChange={(e) => setState((prev) => ({ ...prev, selectedCollegeId: e.target.value }))}
                      className="flex-1 rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#0F172A]"
                    >
                      {filteredColleges.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.location})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {showCustomModal && (
                <form
                  onSubmit={handleSaveCustomCollege}
                  className="mt-4 rounded-2xl border border-[#1E3A8A]/20 bg-[#FAF7F2] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F172A]">Add Any College to Your Rehearsal</span>
                    <button
                      type="button"
                      onClick={() => setShowCustomModal(false)}
                      className="text-xs text-[#64748B] hover:text-[#0F172A]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      placeholder="College name"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="City, State"
                      value={customLocation}
                      onChange={(e) => setCustomLocation(e.target.value)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                    />
                    <select
                      value={customTestPolicy}
                      onChange={(e) => setCustomTestPolicy(e.target.value as CollegeProfile['testPolicy'])}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                    >
                      <option value="Test-Optional">Test-Optional</option>
                      <option value="Test-Required (ACT/SAT)">Test-Required (ACT/SAT)</option>
                      <option value="Test-Blind">Test-Blind</option>
                    </select>
                  </div>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-12">
                    <input
                      type="text"
                      placeholder="Supplemental prompt"
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-7"
                    />
                    <input
                      type="number"
                      min={50}
                      max={1000}
                      value={customWordLimit}
                      onChange={(e) => setCustomWordLimit(Number(e.target.value) || 250)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <label className="flex items-center gap-1.5 text-xs font-medium text-[#0F172A] sm:col-span-3">
                      <input
                        type="checkbox"
                        checked={customUsesSrar}
                        onChange={(e) => setCustomUsesSrar(e.target.checked)}
                      />
                      Uses SRAR
                    </label>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="submit"
                      className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-[#FAF7F2]"
                    >
                      Save Custom College
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Sandbox Sub-Tabs */}
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#0F172A]/12 bg-[#F3EDE2] p-1.5">
              {[
                { id: 'overview', label: 'Summary & College Rules' },
                { id: 'courses', label: 'Core GPA & Courses' },
                { id: 'activities', label: 'Activities (10) & Honors (5)' },
                { id: 'essays', label: 'Essays & 15-Min Sprint' },
                { id: 'decoder', label: 'Jargon Decoder' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSandboxTab(t.id as SandboxTab)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    sandboxTab === t.id
                      ? 'bg-[#0F172A] text-[#FAF7F2]'
                      : 'text-[#334155] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {sandboxTab === 'overview' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
                        Selected Sandbox School
                      </span>
                      <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#0F172A]">
                        {activeCollege.name}
                      </h2>
                      <p className="text-xs text-[#64748B]">{activeCollege.location}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-xl bg-[#F3EDE2] px-3 py-1.5 text-[#0F172A]">
                        {activeCollege.platform}
                      </span>
                      <span className="rounded-xl bg-[#0F172A] px-3 py-1.5 text-[#FDE68A]">
                        {activeCollege.testPolicy}
                      </span>
                      {activeCollege.usesSrar && (
                        <span className="rounded-xl border border-[#1E3A8A]/25 bg-blue-50/70 px-3 py-1.5 text-[#1E3A8A]">
                          SRAR Self-Report
                        </span>
                      )}
                    </div>
                  </div>
                  <ul className="mt-4 space-y-2 rounded-xl bg-[#FAF7F2] p-4 text-xs leading-relaxed text-[#334155]">
                    {activeCollege.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs font-semibold text-[#64748B]">Est. Core Weighted GPA</div>
                    <div className="font-mono-num mt-2 text-3xl font-bold text-[#0F172A]">{coreGpa}</div>
                    <p className="mt-1 text-xs text-[#64748B]">Core subjects (+0.5 Honors, +1.0 AP/IB/DE).</p>
                  </div>
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs font-semibold text-[#64748B]">Activities Filled</div>
                    <div className="font-mono-num mt-2 text-3xl font-bold text-[#0F172A]">
                      {filledActivitiesCount} <span className="text-base font-normal text-[#94A3B8]">/ 10</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">150-character description limit per slot.</p>
                  </div>
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs font-semibold text-[#64748B]">Honors Logged</div>
                    <div className="font-mono-num mt-2 text-3xl font-bold text-[#0F172A]">
                      {state.honors.length} <span className="text-base font-normal text-[#94A3B8]">/ 5</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">School, regional, national, or international.</p>
                  </div>
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs font-semibold text-[#64748B]">Personal Essay Words</div>
                    <div className="font-mono-num mt-2 text-3xl font-bold text-[#0F172A]">
                      {personalWordCount} <span className="text-base font-normal text-[#94A3B8]">/ 650</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Supplement: {supplementWordCount} / {activeCollege.supplementWordLimit} words.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {sandboxTab === 'courses' && (
              <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                      Core GPA & Self-Reported Coursework
                    </h2>
                    <p className="text-xs text-[#475569]">
                      Plain English: Many colleges recalculate GPA using only core academic subjects and standardized
                      weightings.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addCourse}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Course
                  </button>
                </div>

                <div className="mt-4 space-y-2.5">
                  {state.courses.map((course) => (
                    <div
                      key={course.id}
                      className="grid gap-2.5 rounded-xl border border-[#0F172A]/10 bg-[#FAF7F2] p-3 sm:grid-cols-12"
                    >
                      <input
                        type="text"
                        placeholder="Course name"
                        value={course.name}
                        onChange={(e) => updateCourse(course.id, { name: e.target.value })}
                        className="rounded-lg border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-5"
                      />
                      <select
                        value={course.subject}
                        onChange={(e) => updateCourse(course.id, { subject: e.target.value as Course['subject'] })}
                        className="rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-2 text-xs sm:col-span-3"
                      >
                        <option value="English">English (Core)</option>
                        <option value="Math">Math (Core)</option>
                        <option value="Science">Science (Core)</option>
                        <option value="Social Studies">Social Studies (Core)</option>
                        <option value="Foreign Language">Foreign Language (Core)</option>
                        <option value="Elective">Elective (Non-Core)</option>
                      </select>
                      <select
                        value={course.level}
                        onChange={(e) => updateCourse(course.id, { level: e.target.value as Course['level'] })}
                        className="rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-2 text-xs sm:col-span-2"
                      >
                        <option value="Regular">Regular (+0.0)</option>
                        <option value="Honors">Honors (+0.5)</option>
                        <option value="AP/IB/Dual Enrollment">AP/IB/DE (+1.0)</option>
                      </select>
                      <div className="flex items-center gap-1.5 sm:col-span-2">
                        <select
                          value={course.grade}
                          onChange={(e) => updateCourse(course.id, { grade: e.target.value as Course['grade'] })}
                          className="w-full rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-2 text-xs font-semibold"
                        >
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                          <option value="F">F</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removeCourse(course.id)}
                          className="rounded-lg p-2 text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sandboxTab === 'activities' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                        Activities Simulator (Max 10 • 150 Chars Each)
                      </h2>
                      <p className="text-xs text-[#475569]">
                        Plain English: You only get 150 characters per activity description. Lead with strong verbs and
                        concrete facts.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addActivity}
                      disabled={state.activities.length >= 10}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Activity ({state.activities.length}/10)
                    </button>
                  </div>

                  <div className="mt-4 space-y-4">
                    {state.activities.map((act, idx) => (
                      <div key={act.id} className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0F172A]">Activity #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeActivity(act.id)}
                            className="text-xs font-semibold text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={50}
                            placeholder="Role / Position (max 50 chars)"
                            value={act.role}
                            onChange={(e) => updateActivity(act.id, { role: e.target.value })}
                            className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            maxLength={100}
                            placeholder="Organization / Activity Name (max 100 chars)"
                            value={act.organization}
                            onChange={(e) => updateActivity(act.id, { organization: e.target.value })}
                            className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="mt-3">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-semibold text-[#475569]">Description (150-char limit)</span>
                            <span className="font-mono-num font-bold text-[#1E3A8A]">
                              {act.description.length} / 150
                            </span>
                          </div>
                          <textarea
                            rows={2}
                            maxLength={150}
                            placeholder="Describe what you did, led, built, or contributed..."
                            value={act.description}
                            onChange={(e) => updateActivity(act.id, { description: e.target.value })}
                            className="w-full rounded-xl border border-[#0F172A]/15 bg-white p-3 text-xs"
                          />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F172A]/10 pt-3 text-xs">
                          <div className="flex gap-3">
                            <label className="flex items-center gap-1">
                              Hrs/wk:
                              <input
                                type="number"
                                min={0}
                                max={80}
                                value={act.hoursPerWeek}
                                onChange={(e) =>
                                  updateActivity(act.id, { hoursPerWeek: Number(e.target.value) || 0 })
                                }
                                className="w-16 rounded-lg border border-[#0F172A]/15 bg-white px-2 py-1"
                              />
                            </label>
                            <label className="flex items-center gap-1">
                              Wks/yr:
                              <input
                                type="number"
                                min={0}
                                max={52}
                                value={act.weeksPerYear}
                                onChange={(e) =>
                                  updateActivity(act.id, { weeksPerYear: Number(e.target.value) || 0 })
                                }
                                className="w-16 rounded-lg border border-[#0F172A]/15 bg-white px-2 py-1"
                              />
                            </label>
                          </div>
                          <div className="flex flex-wrap gap-3">
                            <label className="flex items-center gap-1">
                              <input
                                type="checkbox"
                                checked={act.activeVerbChecked}
                                onChange={(e) => updateActivity(act.id, { activeVerbChecked: e.target.checked })}
                              />
                              Action verb
                            </label>
                            <label className="flex items-center gap-1">
                              <input
                                type="checkbox"
                                checked={act.impactMetricChecked}
                                onChange={(e) => updateActivity(act.id, { impactMetricChecked: e.target.checked })}
                              />
                              Concrete detail
                            </label>
                            <label className="flex items-center gap-1">
                              <input
                                type="checkbox"
                                checked={act.outsiderClearChecked}
                                onChange={(e) => updateActivity(act.id, { outsiderClearChecked: e.target.checked })}
                              />
                              Clear to outsider
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-xl font-semibold text-[#0F172A]">Honors & Awards (Max 5)</h3>
                    <button
                      type="button"
                      onClick={addHonor}
                      disabled={state.honors.length >= 5}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#0F172A]/15 px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Honor ({state.honors.length}/5)
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {state.honors.map((h) => (
                      <div
                        key={h.id}
                        className="grid gap-2 rounded-xl border border-[#0F172A]/10 bg-[#FAF7F2] p-3 sm:grid-cols-12"
                      >
                        <input
                          type="text"
                          maxLength={100}
                          placeholder="Award or honor title"
                          value={h.title}
                          onChange={(e) => updateHonor(h.id, { title: e.target.value })}
                          className="rounded-lg border border-[#0F172A]/15 bg-white px-3 py-1.5 text-xs sm:col-span-6"
                        />
                        <select
                          value={h.level}
                          onChange={(e) => updateHonor(h.id, { level: e.target.value as Honor['level'] })}
                          className="rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs sm:col-span-3"
                        >
                          <option value="School">School</option>
                          <option value="State/Regional">State / Regional</option>
                          <option value="National">National</option>
                          <option value="International">International</option>
                        </select>
                        <div className="flex items-center gap-2 sm:col-span-3">
                          <input
                            type="text"
                            value={h.gradeLevel}
                            onChange={(e) => updateHonor(h.id, { gradeLevel: e.target.value })}
                            className="w-full rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => removeHonor(h.id)}
                            className="rounded-lg p-1.5 text-[#64748B] hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {sandboxTab === 'essays' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                  <div>
                    <div className="text-sm font-bold text-[#0F172A]">15-Minute Low-Pressure Writing Sprint</div>
                    <p className="text-xs text-[#475569]">
                      Write rough thoughts without judging every sentence.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num rounded-xl bg-[#F3EDE2] px-3.5 py-2 text-base font-bold text-[#0F172A]">
                      {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSprintRunning((r) => !r)}
                      className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-[#FAF7F2]"
                    >
                      {sprintRunning ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSprintRunning(false);
                        setSprintSeconds(15 * 60);
                      }}
                      className="rounded-xl border border-[#0F172A]/15 px-3 py-2 text-xs font-semibold"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="font-editorial text-xl font-semibold text-[#0F172A]">
                      Personal Statement (650 Words Max)
                    </h2>
                    <span className="font-mono-num text-xs font-bold text-[#1E3A8A]">
                      {personalWordCount} / 650 words
                    </span>
                  </div>
                  <textarea
                    rows={9}
                    value={state.personalEssay}
                    onChange={(e) => setState((prev) => ({ ...prev, personalEssay: e.target.value }))}
                    placeholder="Draft your personal story or brainstorming notes..."
                    className="w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] p-4 text-sm leading-relaxed"
                  />
                </div>

                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#1E3A8A]">{activeCollege.name}</span>
                      <h3 className="font-editorial text-lg font-semibold text-[#0F172A]">
                        {activeCollege.supplementPrompt}
                      </h3>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-[#1E3A8A]">
                      {supplementWordCount} / {activeCollege.supplementWordLimit} words
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={state.supplementEssay}
                    onChange={(e) => setState((prev) => ({ ...prev, supplementEssay: e.target.value }))}
                    placeholder="Practice answering this school-specific prompt..."
                    className="w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] p-4 text-sm leading-relaxed"
                  />
                </div>
              </div>
            )}

            {sandboxTab === 'decoder' && (
              <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                <h2 className="font-editorial text-2xl font-semibold text-[#0F172A]">Admissions Jargon Decoder</h2>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {DEMYSTIFIER_ITEMS.map((item) => (
                    <div key={item.id} className="rounded-xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                        {item.category}
                      </span>
                      <div className="mt-0.5 text-sm font-bold text-[#0F172A]">{item.term}</div>
                      <p className="mt-1 text-xs leading-relaxed text-[#475569]">{item.plainEnglish}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. STUDENT, PARENT & COUNSELOR FAQS */}
        {section === 'faq' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0F172A]/12 bg-white p-5">
              <div>
                <h1 className="font-editorial text-2xl font-semibold text-[#0F172A]">
                  Frequently Asked Questions
                </h1>
                <p className="text-xs text-[#475569]">
                  Clear answers tailored to students, parents, and school counselors.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F3EDE2] p-1">
                {(
                  [
                    { id: 'students', label: 'Student FAQs' },
                    { id: 'parents', label: 'Parent FAQs' },
                    { id: 'counselors', label: 'Counselor FAQs' },
                  ] as { id: FaqAudience; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFaqAudience(tab.id);
                      setOpenFaqIndex(0);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                      faqAudience === tab.id
                        ? 'bg-[#0F172A] text-[#FAF7F2]'
                        : 'text-[#334155] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {FAQS_BY_AUDIENCE[faqAudience].map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl border border-[#0F172A]/12 bg-white shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left"
                    >
                      <span className="text-sm font-bold text-[#0F172A]">{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#475569] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#0F172A]/10 px-5 pb-5 pt-3 text-xs leading-relaxed text-[#475569]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function RehearsalApp() {
  const [state, setState] = useState<RehearsalState>(INITIAL_STATE);
  const [navTab, setNavTab] = useState<NavTab>('home');
  const [gradeTab, setGradeTab] = useState<GradeTab>('10th');
  const [sandboxTab, setSandboxTab] = useState<SandboxTab>('overview');
  const [faqGroup, setFaqGroup] = useState<FaqGroup>('students');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Counselor purchase / license state
  const [planTier, setPlanTier] = useState<'counselor' | 'department' | 'iec'>('department');
  const [seatCount, setSeatCount] = useState<number>(150);
  const [schoolName, setSchoolName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [purchaseSubmitted, setPurchaseSubmitted] = useState(false);

  // College picker & custom school state
  const [collegeQuery, setCollegeQuery] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [customPolicy, setCustomPolicy] = useState<CollegeProfile['testPolicy']>('Test-Optional');
  const [customSrar, setCustomSrar] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(
    'Why are you drawn to this university, and what experiences shape your academic goals?'
  );
  const [customLimit, setCustomLimit] = useState(250);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setState({ ...INITIAL_STATE, ...(JSON.parse(saved) as RehearsalState) });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const colleges = useMemo(
    () => (state.customCollege ? [state.customCollege, ...COLLEGES] : COLLEGES),
    [state.customCollege]
  );

  const selectedCollege = useMemo(
    () => colleges.find((c) => c.id === state.selectedCollegeId) || COLLEGES[0],
    [colleges, state.selectedCollegeId]
  );

  const filteredColleges = useMemo(() => {
    const q = collegeQuery.trim().toLowerCase();
    if (!q) return colleges;
    return colleges.filter((c) => c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q));
  }, [colleges, collegeQuery]);

  const coreGpa = useMemo(() => {
    const core = state.courses.filter((c) => c.subject !== 'Elective');
    if (!core.length) return 'N/A';
    const sum = core.reduce((acc, c) => acc + GPA_MAP[c.grade] + BONUS_MAP[c.level], 0);
    return (sum / core.length).toFixed(2);
  }, [state.courses]);

  const activeCount = useMemo(
    () => state.activities.filter((a) => a.role.trim() || a.organization.trim() || a.description.trim()).length,
    [state.activities]
  );

  const essayWords = useMemo(
    () => (state.personalEssay.trim() ? state.personalEssay.trim().split(/\s+/).length : 0),
    [state.personalEssay]
  );

  const suppWords = useMemo(
    () => (state.supplementEssay.trim() ? state.supplementEssay.trim().split(/\s+/).length : 0),
    [state.supplementEssay]
  );

  const estimatedAnnualPrice = useMemo(() => {
    if (planTier === 'counselor') return 149;
    if (planTier === 'iec') return 299;
    return Math.max(499, seatCount * 3);
  }, [planTier, seatCount]);

  const saveCustomCollege = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const item: CollegeProfile = {
      id: 'custom-college',
      name: customName.trim(),
      location: customLocation.trim() || 'Custom College',
      platform: 'Common App',
      testPolicy: customPolicy,
      usesSrar: customSrar,
      recalculatesCoreGpa: true,
      supplementPrompt: customPrompt.trim() || 'Why is this college a strong fit for you?',
      supplementWordLimit: customLimit || 250,
      tips: [
        `Custom school profile for ${customName.trim()}. Verify official admissions policies and prompts on the school website.`,
      ],
    };
    setState((prev) => ({ ...prev, customCollege: item, selectedCollegeId: item.id }));
    setShowCustomForm(false);
    setCollegeQuery('');
  };

  const addCourse = () =>
    setState((prev) => ({
      ...prev,
      courses: [...prev.courses, { id: `c-${Date.now()}`, name: '', subject: 'English', level: 'Regular', grade: 'A' }],
    }));

  const updateCourse = (id: string, patch: Partial<Course>) =>
    setState((prev) => ({ ...prev, courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));

  const removeCourse = (id: string) =>
    setState((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== id) }));

  const addActivity = () => {
    if (state.activities.length >= 10) return;
    setState((prev) => ({
      ...prev,
      activities: [
        ...prev.activities,
        {
          id: `a-${Date.now()}`,
          role: '',
          organization: '',
          description: '',
          hoursPerWeek: 4,
          weeksPerYear: 36,
          activeVerbChecked: false,
          impactMetricChecked: false,
          outsiderClearChecked: false,
        },
      ],
    }));
  };

  const updateActivity = (id: string, patch: Partial<Activity>) =>
    setState((prev) => ({ ...prev, activities: prev.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));

  const removeActivity = (id: string) =>
    setState((prev) => ({ ...prev, activities: prev.activities.filter((a) => a.id !== id) }));

  const addHonor = () => {
    if (state.honors.length >= 5) return;
    setState((prev) => ({
      ...prev,
      honors: [...prev.honors, { id: `h-${Date.now()}`, title: '', gradeLevel: state.currentGrade, level: 'School' }],
    }));
  };

  const updateHonor = (id: string, patch: Partial<Honor>) =>
    setState((prev) => ({ ...prev, honors: prev.honors.map((h) => (h.id === id ? { ...h, ...patch } : h)) }));

  const removeHonor = (id: string) =>
    setState((prev) => ({ ...prev, honors: prev.honors.filter((h) => h.id !== id) }));

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dressrehearsal-snapshot.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const uploadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        setState({ ...INITIAL_STATE, ...(JSON.parse(String(reader.result)) as RehearsalState) });
      } catch {
        alert('Invalid snapshot file.');
      }
    };
    reader.readAsText(file);
  };

  const resetData = () => {
    if (!window.confirm('Clear all saved rehearsal data in this browser?')) return;
    setState(INITIAL_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const guide = GRADE_GUIDES[gradeTab];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F172A]">
      {/* Cohesive Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#0F172A]/12 bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button type="button" onClick={() => setNavTab('home')} className="flex items-center gap-2.5 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-[#FDE68A]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-xl font-semibold text-[#0F172A]">DressRehearsal</span>
                <span className="rounded-full bg-[#F3EDE2] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A8A]">
                  Grades 9–12 Free
                </span>
              </div>
              <p className="text-[11px] text-[#475569]">College application practice before opening night</p>
            </div>
          </button>

          <nav className="flex flex-wrap gap-1 rounded-2xl border border-[#0F172A]/12 bg-[#F3EDE2] p-1">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'grades', label: 'Grades 9–12', icon: GraduationCap },
              { id: 'sandbox', label: 'Rehearsal Sandbox', icon: Layers },
              { id: 'counselors', label: 'Counselors', icon: Briefcase },
              { id: 'faq', label: 'FAQ', icon: HelpCircle },
            ].map((item) => {
              const Icon = item.icon;
              const active = navTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setNavTab(item.id as NavTab)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active ? 'bg-[#0F172A] text-[#FAF7F2]' : 'text-[#334155] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={downloadJson}
              className="inline-flex items-center gap-1 rounded-xl border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[#F3EDE2]"
            >
              <Download className="h-3.5 w-3.5" /> JSON
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[#F3EDE2]">
              <Upload className="h-3.5 w-3.5" /> Import
              <input type="file" accept="application/json" onChange={uploadJson} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => exportApplicationPdf(state, selectedCollege, coreGpa)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172554]"
            >
              <FileText className="h-3.5 w-3.5" /> PDF
            </button>
            <button
              type="button"
              onClick={resetData}
              className="rounded-xl p-1.5 text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
              title="Reset"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* HOME */}
        {navTab === 'home' && (
          <div className="space-y-8">
            <section className="grid gap-6 rounded-3xl border border-[#0F172A]/12 bg-white p-6 lg:grid-cols-12 lg:p-10">
              <div className="space-y-4 lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-semibold text-[#1E3A8A]">
                  <Sparkles className="h-3.5 w-3.5" /> Free for Students in Grades 9–12
                </span>
                <h1 className="font-editorial text-3xl font-semibold leading-tight text-[#0F172A] sm:text-5xl">
                  A dress rehearsal for college applications—before it counts.
                </h1>
                <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                  DressRehearsal lets students in <strong>grades 9–12</strong> practice Core GPA, 150-character
                  activities, essays, and any U.S. college in plain English—with zero AI grading or logins. High
                  school counselors can purchase school or practice licenses.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setNavTab('sandbox')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1E293B]"
                  >
                    Start Free Student Rehearsal <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNavTab('counselors')}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#0F172A]/20 bg-[#FAF7F2] px-5 py-3 text-sm font-semibold text-[#0F172A] hover:bg-[#F3EDE2]"
                  >
                    Counselor Licenses
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#0F172A] p-6 text-[#FAF7F2] lg:col-span-5">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">What Everything Is</div>
                  <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#E2E8F0]">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
                      <span>
                        <strong className="text-white">Grades 9–12 (Free):</strong> Grade-by-grade checklists and full
                        rehearsal tools for any college.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
                      <span>
                        <strong className="text-white">Rehearsal Sandbox:</strong> Practice Core GPA, 10 activity slots
                        (150 chars), 5 honors, essays, and PDF export.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
                      <span>
                        <strong className="text-white">Counselors (Paid License):</strong> Structured cohorts, custom
                        school presets, and counselor packet workflows.
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="mt-6 border-t border-white/15 pt-3 text-xs text-[#CBD5E1]">
                  Saved locally in your browser • No account required for students
                </div>
              </div>
            </section>
          </div>
        )}

        {/* GRADES 9–12 */}
        {navTab === 'grades' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0F172A]/12 bg-white p-5">
              <div>
                <h1 className="font-editorial text-2xl font-semibold">Grades 9–12 Playbooks (Free for Students)</h1>
                <p className="text-xs text-[#475569]">Pick a grade tab to see what to focus on this year.</p>
              </div>
              <div className="flex gap-1.5 rounded-xl bg-[#F3EDE2] p-1">
                {(['9th', '10th', '11th', '12th'] as GradeTab[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeTab(g)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
                      gradeTab === g ? 'bg-[#0F172A] text-[#FAF7F2]' : 'text-[#334155] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {g} Grade
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#0F172A]/12 bg-white p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">{guide.whatThisTabDoes}</p>
              <h2 className="mt-1 font-editorial text-2xl font-semibold sm:text-3xl">{guide.headline}</h2>
              <p className="mt-1 text-sm text-[#475569]">{guide.summary}</p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {guide.steps.map((s, i) => (
                  <div key={s.title} className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
                    <div className="text-xs font-bold text-[#1E3A8A]">Step {i + 1}</div>
                    <h3 className="mt-1 text-sm font-bold text-[#0F172A]">{s.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{s.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setState((prev) => ({ ...prev, currentGrade: gradeTab }));
                    setNavTab('sandbox');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-[#FAF7F2]"
                >
                  Open {gradeTab} Grade Sandbox <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* REHEARSAL SANDBOX */}
        {navTab === 'sandbox' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="flex flex-wrap gap-3 lg:col-span-5">
                  <div className="min-w-[140px] flex-1">
                    <label className="block text-[11px] font-bold uppercase text-[#64748B]">Draft Name</label>
                    <input
                      type="text"
                      value={state.snapshotLabel}
                      onChange={(e) => setState((prev) => ({ ...prev, snapshotLabel: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <div className="w-32">
                    <label className="block text-[11px] font-bold uppercase text-[#64748B]">Grade (9–12)</label>
                    <select
                      value={state.currentGrade}
                      onChange={(e) => setState((prev) => ({ ...prev, currentGrade: e.target.value as GradeLevel }))}
                      className="mt-1 w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold"
                    >
                      <option value="9th">9th Grade</option>
                      <option value="10th">10th Grade</option>
                      <option value="11th">11th Grade</option>
                      <option value="12th">12th Grade</option>
                    </select>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold uppercase text-[#64748B]">
                      Target College (All Schools / Custom)
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowCustomForm((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1E3A8A] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Any College
                    </button>
                  </div>
                  <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                    <div className="relative sm:w-48">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#64748B]" />
                      <input
                        type="text"
                        value={collegeQuery}
                        onChange={(e) => setCollegeQuery(e.target.value)}
                        placeholder="Search college..."
                        className="w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] py-2 pl-8 pr-3 text-xs"
                      />
                    </div>
                    <select
                      value={state.selectedCollegeId}
                      onChange={(e) => setState((prev) => ({ ...prev, selectedCollegeId: e.target.value }))}
                      className="flex-1 rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold"
                    >
                      {filteredColleges.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.location}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {showCustomForm && (
                <form onSubmit={saveCustomCollege} className="mt-4 rounded-2xl border border-[#1E3A8A]/20 bg-[#FAF7F2] p-4">
                  <div className="grid gap-2.5 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      placeholder="College name"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="City, State"
                      value={customLocation}
                      onChange={(e) => setCustomLocation(e.target.value)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                    />
                    <select
                      value={customPolicy}
                      onChange={(e) => setCustomPolicy(e.target.value as CollegeProfile['testPolicy'])}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                    >
                      <option value="Test-Optional">Test-Optional</option>
                      <option value="Test-Required (ACT/SAT)">Test-Required (ACT/SAT)</option>
                      <option value="Test-Blind">Test-Blind</option>
                    </select>
                  </div>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-12">
                    <input
                      type="text"
                      placeholder="Supplemental prompt"
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-7"
                    />
                    <input
                      type="number"
                      min={50}
                      max={1000}
                      value={customLimit}
                      onChange={(e) => setCustomLimit(Number(e.target.value) || 250)}
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <label className="flex items-center gap-1.5 text-xs font-medium sm:col-span-3">
                      <input type="checkbox" checked={customSrar} onChange={(e) => setCustomSrar(e.target.checked)} />
                      Uses SRAR
                    </label>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button type="submit" className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white">
                      Add School
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[#F3EDE2] p-1.5">
              {[
                { id: 'overview', label: 'Overview & Rules' },
                { id: 'courses', label: 'Core GPA' },
                { id: 'activities', label: 'Activities & Honors' },
                { id: 'essays', label: 'Essays' },
                { id: 'decoder', label: 'Jargon Decoder' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSandboxTab(t.id as SandboxTab)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                    sandboxTab === t.id ? 'bg-[#0F172A] text-[#FAF7F2]' : 'text-[#334155] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {sandboxTab === 'overview' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-editorial text-2xl font-semibold">{selectedCollege.name}</h2>
                      <p className="text-xs text-[#64748B]">
                        {selectedCollege.location} • {selectedCollege.platform} • {selectedCollege.testPolicy}
                      </p>
                    </div>
                    {selectedCollege.usesSrar && (
                      <span className="rounded-xl bg-[#F3EDE2] px-3 py-1.5 text-xs font-bold text-[#1E3A8A]">
                        Uses SRAR
                      </span>
                    )}
                  </div>
                  <ul className="mt-4 space-y-1.5 rounded-xl bg-[#FAF7F2] p-4 text-xs text-[#334155]">
                    {selectedCollege.tips.map((tip, idx) => (
                      <li key={idx}>• {tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs text-[#64748B]">Est. Core GPA</div>
                    <div className="font-mono-num mt-1 text-3xl font-bold">{coreGpa}</div>
                  </div>
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs text-[#64748B]">Activities</div>
                    <div className="font-mono-num mt-1 text-3xl font-bold">{activeCount} / 10</div>
                  </div>
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs text-[#64748B]">Honors</div>
                    <div className="font-mono-num mt-1 text-3xl font-bold">{state.honors.length} / 5</div>
                  </div>
                  <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-xs text-[#64748B]">Personal Essay</div>
                    <div className="font-mono-num mt-1 text-3xl font-bold">{essayWords} / 650</div>
                  </div>
                </div>
              </div>
            )}

            {sandboxTab === 'courses' && (
              <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-editorial text-2xl font-semibold">Core GPA Calculator</h2>
                    <p className="text-xs text-[#475569]">Core subjects only (+0.5 Honors, +1.0 AP/IB/DE).</p>
                  </div>
                  <button
                    type="button"
                    onClick={addCourse}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Course
                  </button>
                </div>
                <div className="mt-4 space-y-2.5">
                  {state.courses.map((c) => (
                    <div key={c.id} className="grid gap-2 rounded-xl border border-[#0F172A]/10 bg-[#FAF7F2] p-3 sm:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Course name"
                        value={c.name}
                        onChange={(e) => updateCourse(c.id, { name: e.target.value })}
                        className="rounded-lg border border-[#0F172A]/15 bg-white px-3 py-2 text-xs sm:col-span-5"
                      />
                      <select
                        value={c.subject}
                        onChange={(e) => updateCourse(c.id, { subject: e.target.value as Course['subject'] })}
                        className="rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-2 text-xs sm:col-span-3"
                      >
                        <option value="English">English</option>
                        <option value="Math">Math</option>
                        <option value="Science">Science</option>
                        <option value="Social Studies">Social Studies</option>
                        <option value="Foreign Language">Foreign Language</option>
                        <option value="Elective">Elective (Excluded)</option>
                      </select>
                      <select
                        value={c.level}
                        onChange={(e) => updateCourse(c.id, { level: e.target.value as Course['level'] })}
                        className="rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-2 text-xs sm:col-span-2"
                      >
                        <option value="Regular">Regular</option>
                        <option value="Honors">Honors</option>
                        <option value="AP/IB/Dual Enrollment">AP/IB/DE</option>
                      </select>
                      <div className="flex items-center gap-1.5 sm:col-span-2">
                        <select
                          value={c.grade}
                          onChange={(e) => updateCourse(c.id, { grade: e.target.value as Course['grade'] })}
                          className="w-full rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-2 text-xs font-semibold"
                        >
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                          <option value="F">F</option>
                        </select>
                        <button type="button" onClick={() => removeCourse(c.id)} className="p-2 text-[#64748B]">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sandboxTab === 'activities' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-editorial text-2xl font-semibold">Activities (10 Max • 150 Chars)</h2>
                      <p className="text-xs text-[#475569]">Short, punchy descriptions—no full paragraphs.</p>
                    </div>
                    <button
                      type="button"
                      onClick={addActivity}
                      disabled={state.activities.length >= 10}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add ({state.activities.length}/10)
                    </button>
                  </div>
                  <div className="mt-4 space-y-4">
                    {state.activities.map((a, idx) => (
                      <div key={a.id} className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
                        <div className="mb-2 flex justify-between text-xs font-bold">
                          <span>Slot #{idx + 1}</span>
                          <button type="button" onClick={() => removeActivity(a.id)} className="text-rose-600">
                            Remove
                          </button>
                        </div>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={50}
                            placeholder="Role / Title"
                            value={a.role}
                            onChange={(e) => updateActivity(a.id, { role: e.target.value })}
                            className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            maxLength={100}
                            placeholder="Organization / Activity"
                            value={a.organization}
                            onChange={(e) => updateActivity(a.id, { organization: e.target.value })}
                            className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="mt-2.5">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="text-[#475569]">Description</span>
                            <span className="font-mono-num font-bold text-[#1E3A8A]">{a.description.length}/150</span>
                          </div>
                          <textarea
                            rows={2}
                            maxLength={150}
                            value={a.description}
                            onChange={(e) => updateActivity(a.id, { description: e.target.value })}
                            className="w-full rounded-xl border border-[#0F172A]/15 bg-white p-3 text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-xl font-semibold">Honors (5 Max)</h3>
                    <button
                      type="button"
                      onClick={addHonor}
                      disabled={state.honors.length >= 5}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#0F172A]/15 px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add ({state.honors.length}/5)
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {state.honors.map((h) => (
                      <div key={h.id} className="grid gap-2 rounded-xl border border-[#0F172A]/10 bg-[#FAF7F2] p-3 sm:grid-cols-12">
                        <input
                          type="text"
                          maxLength={100}
                          placeholder="Honor title"
                          value={h.title}
                          onChange={(e) => updateHonor(h.id, { title: e.target.value })}
                          className="rounded-lg border border-[#0F172A]/15 bg-white px-3 py-1.5 text-xs sm:col-span-6"
                        />
                        <select
                          value={h.level}
                          onChange={(e) => updateHonor(h.id, { level: e.target.value as Honor['level'] })}
                          className="rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs sm:col-span-3"
                        >
                          <option value="School">School</option>
                          <option value="State/Regional">State/Regional</option>
                          <option value="National">National</option>
                          <option value="International">International</option>
                        </select>
                        <div className="flex items-center gap-2 sm:col-span-3">
                          <input
                            type="text"
                            value={h.gradeLevel}
                            onChange={(e) => updateHonor(h.id, { gradeLevel: e.target.value })}
                            className="w-full rounded-lg border border-[#0F172A]/15 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button type="button" onClick={() => removeHonor(h.id)} className="p-1.5 text-[#64748B]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {sandboxTab === 'essays' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="mb-2 flex justify-between">
                    <h2 className="font-editorial text-xl font-semibold">Personal Essay (650 Words Max)</h2>
                    <span className="font-mono-num text-xs font-bold text-[#1E3A8A]">{essayWords} / 650</span>
                  </div>
                  <textarea
                    rows={8}
                    value={state.personalEssay}
                    onChange={(e) => setState((prev) => ({ ...prev, personalEssay: e.target.value }))}
                    className="w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] p-4 text-sm"
                  />
                </div>
                <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
                  <div className="mb-2 flex justify-between gap-2">
                    <h3 className="font-editorial text-lg font-semibold">
                      {selectedCollege.name}: {selectedCollege.supplementPrompt}
                    </h3>
                    <span className="font-mono-num shrink-0 text-xs font-bold text-[#1E3A8A]">
                      {suppWords} / {selectedCollege.supplementWordLimit}
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={state.supplementEssay}
                    onChange={(e) => setState((prev) => ({ ...prev, supplementEssay: e.target.value }))}
                    className="w-full rounded-xl border border-[#0F172A]/15 bg-[#FAF7F2] p-4 text-sm"
                  />
                </div>
              </div>
            )}

            {sandboxTab === 'decoder' && (
              <div className="grid gap-3 md:grid-cols-2">
                {JARGON_ITEMS.map((j) => (
                  <div key={j.id} className="rounded-2xl border border-[#0F172A]/12 bg-white p-5">
                    <div className="text-sm font-bold text-[#0F172A]">{j.term}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{j.plain}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* COUNSELORS PAGE (BUY / LICENSE) */}
        {navTab === 'counselors' && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#0F172A]/12 bg-white p-6 sm:p-8">
              <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-bold text-[#1E3A8A]">
                Students Grades 9–12 Stay Free • Counselors Can License
              </span>
              <h1 className="mt-2 font-editorial text-3xl font-semibold">Counselor & School Licenses</h1>
              <p className="mt-1 text-sm text-[#475569]">
                Equip high school counseling departments or independent educational consultants with structured rehearsal
                packets, custom course/GPA rules, and cohort onboarding.
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {[
                  {
                    id: 'counselor',
                    name: 'Single Counselor',
                    price: '$149/yr',
                    desc: 'For one school counselor running workshops and 1-on-1 check-ins.',
                  },
                  {
                    id: 'department',
                    name: 'School Department',
                    price: `$${Math.max(499, seatCount * 3)}/yr`,
                    desc: 'For high school counseling teams supporting a full grade or class.',
                  },
                  {
                    id: 'iec',
                    name: 'Independent Consultant',
                    price: '$299/yr',
                    desc: 'For college consultants managing client rehearsal packets and templates.',
                  },
                ].map((tier) => {
                  const selected = planTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        setPlanTier(tier.id as typeof planTier);
                        setPurchaseSubmitted(false);
                      }}
                      className={`rounded-2xl border p-5 text-left transition ${
                        selected
                          ? 'border-[#0F172A] bg-[#0F172A] text-[#FAF7F2]'
                          : 'border-[#0F172A]/12 bg-[#FAF7F2] text-[#0F172A] hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-bold">{tier.name}</div>
                      <div className="font-mono-num mt-1 text-2xl font-bold text-[#FDE68A]">{tier.price}</div>
                      <p className={`mt-2 text-xs ${selected ? 'text-[#E2E8F0]' : 'text-[#475569]'}`}>{tier.desc}</p>
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPurchaseSubmitted(true);
                }}
                className="mt-6 rounded-2xl border border-[#0F172A]/12 bg-[#FAF7F2] p-5"
              >
                <div className="text-sm font-bold text-[#0F172A]">
                  Request / Purchase License — Est. ${estimatedAnnualPrice}/year
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    placeholder="High school or practice name"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Work email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                  />
                  {planTier === 'department' && (
                    <input
                      type="number"
                      min={25}
                      max={2000}
                      value={seatCount}
                      onChange={(e) => setSeatCount(Number(e.target.value) || 150)}
                      placeholder="Student seats"
                      className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
                    />
                  )}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#475569]">
                    Students in grades 9–12 keep free self-serve access regardless of school license status.
                  </span>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#172554]"
                  >
                    Generate License Order
                  </button>
                </div>
                {purchaseSubmitted && (
                  <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                    License request logged for {schoolName || 'your school'} ({planTier}, ${estimatedAnnualPrice}/yr).
                    Connect Stripe or a billing form when ready to collect live payments.
                  </div>
                )}
              </form>
            </div>
          </div>
        )}

        {/* FAQ */}
        {navTab === 'faq' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0F172A]/12 bg-white p-5">
              <div>
                <h1 className="font-editorial text-2xl font-semibold">Frequently Asked Questions</h1>
                <p className="text-xs text-[#475569]">Clear answers for students, parents, and counselors.</p>
              </div>
              <div className="flex gap-1.5 rounded-xl bg-[#F3EDE2] p-1">
                {(
                  [
                    { id: 'students', label: 'Students (9–12)' },
                    { id: 'parents', label: 'Parents' },
                    { id: 'counselors', label: 'Counselors' },
                  ] as { id: FaqGroup; label: string }[]
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setFaqGroup(g.id);
                      setOpenFaq(0);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
                      faqGroup === g.id ? 'bg-[#0F172A] text-[#FAF7F2]' : 'text-[#334155] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {FAQ_DATA[faqGroup].map((item, i) => (
                <div key={item.q} className="rounded-2xl border border-[#0F172A]/12 bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left text-sm font-bold"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 transition ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === i && (
                    <div className="border-t border-[#0F172A]/10 px-5 pb-5 pt-3 text-xs leading-relaxed text-[#475569]">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
