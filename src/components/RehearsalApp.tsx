'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  Compass,
  Download,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { COLLEGES } from '@/data/colleges';
import { Activity, CollegeProfile, Course, GradeLevel, Honor, RehearsalState } from '@/types/application';
import { exportApplicationPdf } from '@/utils/exportPdf';

const STORAGE_KEY = 'dressrehearsal_state_v1';

type NavTab = 'home' | 'grades' | 'sandbox' | 'counselors' | 'faq';
type GradeTab = '9th' | '10th' | '11th' | '12th';
type SandboxTab = 'overview' | 'courses' | 'activities' | 'essays' | 'decoder';
type FaqGroup = 'students' | 'parents' | 'counselors';

const GRADE_GUIDES: Record<GradeTab, { headline: string; summary: string; steps: string[] }> = {
  '9th': {
    headline: '9th Grade: Habits & 1–2 Real Interests',
    summary: 'Build steady study habits and pick one or two activities you genuinely enjoy.',
    steps: [
      'Keep core class notes and ask teachers for help early.',
      'Join 1–2 clubs, sports, arts, or community activities instead of ten.',
      'Jot down what you do each season so nothing is forgotten later.',
    ],
  },
  '10th': {
    headline: '10th Grade: Test Rigor & Run a Baseline',
    summary: 'Practice 150-character activity lines and see how core courses shape GPA.',
    steps: [
      'Test Honors or AP/IB/Dual Enrollment rigor where your grades stay steady.',
      'Draft 150-character activity descriptions in the Rehearsal Sandbox.',
      'Use summer to read, work a starter job/volunteer shift, or build a project.',
    ],
  },
  '11th': {
    headline: '11th Grade: Junior Grades, Testing & College List',
    summary: 'Junior year is a major academic checkpoint—plan testing and school research.',
    steps: [
      'Stay consistent in junior coursework and testing plans.',
      'Check SRAR and test-policy rules for target colleges.',
      'Build a balanced list of target, reach, and likely/safety schools.',
    ],
  },
  '12th': {
    headline: '12th Grade: Early Action, Supplements & Deadlines',
    summary: 'Turn preparation into clean submissions ahead of early and regular deadlines.',
    steps: [
      'Prioritize Early Action deadlines where scholarships or programs apply.',
      'Tailor school-specific supplemental essays to each college.',
      'Verify portals, SRAR records, and aid/scholarship steps.',
    ],
  },
};

const FAQ_DATA: Record<FaqGroup, { q: string; a: string }[]> = {
  students: [
    {
      q: 'Is DressRehearsal free for grades 9–12?',
      a: 'Yes. Students in grades 9–12 can use the grade guides, sandbox, jargon decoder, and PDF/JSON exports for free.',
    },
    {
      q: 'Why is there no AI essay grader?',
      a: 'DressRehearsal simulates real limits (150-character activities, 650-word personal essay, Core GPA) so you build calm practice without AI scores.',
    },
    {
      q: 'Where is my data stored?',
      a: 'Locally in your browser. Download JSON or PDF files anytime to keep a copy.',
    },
  ],
  parents: [
    {
      q: 'How can parents use DressRehearsal helpfully?',
      a: 'Treat it as a low-stress planning tool around timelines, SRAR/testing rules, and college affordability.',
    },
    {
      q: 'Why do colleges recalculate GPA?',
      a: 'High schools use different scales and weights, so many colleges compute a core GPA or use SRAR for consistent comparison.',
    },
  ],
  counselors: [
    {
      q: 'What do Counselor Licenses cover?',
      a: 'Structured rehearsal workflows, custom school presets, and packet planning for counselors, departments, or consultants.',
    },
    {
      q: 'Are grades 9–12 students still free?',
      a: 'Yes, student self-serve rehearsal for grades 9–12 remains free.',
    },
  ],
};

const JARGON_ITEMS = [
  { id: 'srar', term: 'SRAR / SSAR', plain: 'Self-Reported Academic Record: typing high school courses and grades into an admissions portal.' },
  { id: 'ferpa', term: 'FERPA Waiver', plain: 'Checking "Yes" waives access to teacher/counselor letters after enrolling so evaluations stay candid.' },
  { id: 'ea_ed', term: 'Early Action vs. Early Decision', plain: 'Early Action (EA) is early and non-binding; Early Decision (ED) is binding if admitted.' },
  { id: 'testing', term: 'Test-Required / Optional / Blind', plain: 'Required expects ACT/SAT; Optional lets you choose; Blind does not consider scores.' },
  { id: 'cap150', term: '150-Character Activity Cap', plain: 'Each activity description fits in 150 characters—use clear verbs and concrete facts.' },
  { id: 'demo', term: 'Demonstrated Interest', plain: 'Engaging with a college (visits, sessions, emails) when a school factors interest into review.' },
];

const INITIAL_STATE: RehearsalState = {
  snapshotLabel: 'DressRehearsal Draft',
  currentGrade: '10th',
  selectedCollegeId: 'common-app-general',
  customCollege: null,
  courses: [
    { id: 'c1', name: 'English', subject: 'English', level: 'Regular', grade: 'A' },
    { id: 'c2', name: 'Algebra II', subject: 'Math', level: 'Honors', grade: 'A' },
    { id: 'c3', name: 'Chemistry', subject: 'Science', level: 'Regular', grade: 'A' },
    { id: 'c4', name: 'World History', subject: 'Social Studies', level: 'AP/IB/Dual Enrollment', grade: 'A' },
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

const GPA_MAP: Record<Course['grade'], number> = { A: 4.0, B: 3.0, C: 2.0, D: 1.0, F: 0.0 };
const BONUS_MAP: Record<Course['level'], number> = { Regular: 0, Honors: 0.5, 'AP/IB/Dual Enrollment': 1.0 };

export default function RehearsalApp() {
  const [state, setState] = useState<RehearsalState>(INITIAL_STATE);
  const [navTab, setNavTab] = useState<NavTab>('home');
  const [gradeTab, setGradeTab] = useState<GradeTab>('10th');
  const [sandboxTab, setSandboxTab] = useState<SandboxTab>('overview');
  const [faqGroup, setFaqGroup] = useState<FaqGroup>('students');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [planTier, setPlanTier] = useState<'counselor' | 'department' | 'iec'>('department');
  const [seatCount, setSeatCount] = useState<number>(150);
  const [schoolName, setSchoolName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [purchaseSubmitted, setPurchaseSubmitted] = useState(false);

  const [collegeQuery, setCollegeQuery] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [customPolicy, setCustomPolicy] = useState<CollegeProfile['testPolicy']>('Test-Optional');
  const [customSrar, setCustomSrar] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('Why are you drawn to this university and its academic community?');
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
      tips: [`Custom profile for ${customName.trim()}. Confirm exact rules on the college admissions site.`],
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
      <header className="sticky top-0 z-30 border-b border-[#0F172A]/12 bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button type="button" onClick={() => setNavTab('home')} className="flex items-center gap-2.5 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-[#FDE68A]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-xl font-semibold">DressRehearsal</span>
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
              { id: 'sandbox', label: 'Sandbox', icon: Layers },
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
        {navTab === 'home' && (
          <section className="grid gap-6 rounded-3xl border border-[#0F172A]/12 bg-white p-6 lg:grid-cols-12 lg:p-10">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-semibold text-[#1E3A8A]">
                <Sparkles className="h-3.5 w-3.5" /> Free for Students in Grades 9–12
              </span>
              <h1 className="font-editorial text-3xl font-semibold leading-tight sm:text-5xl">
                A dress rehearsal for college applications—before it counts.
              </h1>
              <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                Students in grades 9–12 can practice Core GPA, 150-character activities, essays, and any U.S. college
                for free with zero AI grading. School counselors can license structured tools for their teams.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setNavTab('sandbox')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-semibold text-[#FAF7F2]"
                >
                  Open Student Sandbox <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setNavTab('counselors')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0F172A]/20 bg-[#FAF7F2] px-5 py-3 text-sm font-semibold"
                >
                  Counselor Licenses
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0F172A] p-6 text-[#FAF7F2] lg:col-span-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">What Everything Does</div>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#E2E8F0]">
                <li><strong className="text-white">Grades 9–12:</strong> Grade-specific priorities from freshman to senior year.</li>
                <li><strong className="text-white">Sandbox:</strong> Core GPA, 10 activity slots (150 chars), 5 honors, essays, and PDF export.</li>
                <li><strong className="text-white">Counselors:</strong> Paid school, department, and consultant license options.</li>
                <li><strong className="text-white">FAQ:</strong> Separate answers for students, parents, and counselors.</li>
              </ul>
            </div>
          </section>
        )}

        {navTab === 'grades' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0F172A]/12 bg-white p-5">
              <div>
                <h1 className="font-editorial text-2xl font-semibold">Grades 9–12 Playbooks (Free)</h1>
                <p className="text-xs text-[#475569]">Select a grade tab to view clear next steps.</p>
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
              <h2 className="font-editorial text-2xl font-semibold sm:text-3xl">{guide.headline}</h2>
              <p className="mt-1 text-sm text-[#475569]">{guide.summary}</p>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {guide.steps.map((step, i) => (
                  <div key={step} className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
                    <div className="text-xs font-bold text-[#1E3A8A]">Step {i + 1}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#0F172A]">{step}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setState((prev) => ({ ...prev, currentGrade: gradeTab }));
                  setNavTab('sandbox');
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white"
              >
                Practice in {gradeTab} Grade Sandbox <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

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
                    <label className="block text-[11px] font-bold uppercase text-[#64748B]">Grade</label>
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
                    <label className="block text-[11px] font-bold uppercase text-[#64748B]">Target College</label>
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
                  <h2 className="font-editorial text-2xl font-semibold">{selectedCollege.name}</h2>
                  <p className="text-xs text-[#64748B]">
                    {selectedCollege.location} • {selectedCollege.platform} • {selectedCollege.testPolicy}
                    {selectedCollege.usesSrar ? ' • SRAR' : ''}
                  </p>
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
                      <p className="text-xs text-[#475569]">Short, punchy descriptions up to 150 characters.</p>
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
                    onChange={(e) => setState((prev) => ({ ...prev, personalEssay: e.target.
