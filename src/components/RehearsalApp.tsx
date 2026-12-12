'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  Upload,
} from 'lucide-react';
import { Activity, Course, GradeLevel, Honor, RehearsalState } from '@/types/application';
import { exportApplicationPdf } from '@/utils/exportPdf';

const STORAGE_KEY = 'college_app_rehearsal_v1';

const DEMYSTIFIER_ITEMS: { id: string; term: string; plainEnglish: string }[] = [
  {
    id: 'ferpa',
    term: 'FERPA Waiver',
    plainEnglish:
      'Waiving your right to read teacher/counselor recommendation letters after admission tells colleges your recommenders could be candid.',
  },
  {
    id: 'srar',
    term: 'SRAR (Self-Reported Academic Record)',
    plainEnglish:
      'Some universities (like UTK) ask you to type your own course names, levels, and grades into an admissions portal in addition to your transcript.',
  },
  {
    id: 'ea_ed',
    term: 'EA vs. ED vs. Regular',
    plainEnglish:
      'Early Action (EA) is early and non-binding; Early Decision (ED) is early and binding (if admitted, you must attend and withdraw other apps); Regular Decision is standard.',
  },
  {
    id: 'test_req',
    term: 'Test-Required vs. Test-Optional',
    plainEnglish:
      'Test-required schools mandate an ACT or SAT score for admission review; test-optional schools let you decide whether to submit scores.',
  },
];

const INITIAL_STATE: RehearsalState = {
  snapshotLabel: '10th Grade Baseline',
  currentGrade: '10th',
  targetMode: 'General Common App',
  courses: [
    { id: 'c1', name: 'English / AP Seminar', subject: 'English', level: 'AP/IB/Dual Enrollment', grade: 'A' },
    { id: 'c2', name: 'Honors Algebra 2', subject: 'Math', level: 'Honors', grade: 'A' },
    { id: 'c3', name: 'Chemistry', subject: 'Science', level: 'Regular', grade: 'A' },
    { id: 'c4', name: 'AP World History', subject: 'Social Studies', level: 'AP/IB/Dual Enrollment', grade: 'A' },
  ],
  activities: [
    {
      id: 'a1',
      role: '',
      organization: '',
      description: '',
      hoursPerWeek: 5,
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

const GRADE_POINTS: Record<Course['grade'], number> = {
  A: 4.0,
  B: 3.0,
  C: 2.0,
  D: 1.0,
  F: 0.0,
};

const LEVEL_BONUS: Record<Course['level'], number> = {
  Regular: 0,
  Honors: 0.5,
  'AP/IB/Dual Enrollment': 1.0,
};

export default function RehearsalApp() {
  const [state, setState] = useState<RehearsalState>(INITIAL_STATE);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'activities' | 'essays' | 'decoder'>('overview');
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

  const yearsLeftEstimate = useMemo(() => {
    const map: Record<GradeLevel, string> = {
      '9th': '3 years until applications open',
      '10th': '~1.5–2 years until applications open',
      '11th': '~6–9 months until applications open',
      '12th': 'Active application cycle',
    };
    return map[state.currentGrade];
  }, [state.currentGrade]);

  const addCourse = () => {
    const next: Course = {
      id: `c-${Date.now()}`,
      name: '',
      subject: 'English',
      level: 'Regular',
      grade: 'A',
    };
    setState((prev) => ({ ...prev, courses: [...prev.courses, next] }));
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
    const next: Activity = {
      id: `a-${Date.now()}`,
      role: '',
      organization: '',
      description: '',
      hoursPerWeek: 4,
      weeksPerYear: 30,
      activeVerbChecked: false,
      impactMetricChecked: false,
      outsiderClearChecked: false,
    };
    setState((prev) => ({ ...prev, activities: [...prev.activities, next] }));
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
    const next: Honor = {
      id: `h-${Date.now()}`,
      title: '',
      gradeLevel: state.currentGrade,
      level: 'School',
    };
    setState((prev) => ({ ...prev, honors: [...prev.honors, next] }));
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
    a.download = `${state.snapshotLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-snapshot.json`;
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
    if (!window.confirm('Reset all local rehearsal data to blank/starter?')) return;
    setState(INITIAL_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const mins = Math.floor(sprintSeconds / 60);
  const secs = sprintSeconds % 60;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-indigo-600" />
              <h1 className="text-xl font-bold tracking-tight">AppRehearsal</h1>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                Zero-AI • Local Only
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Low-stakes college application dry run. Nothing is sent to a server or graded by AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportJsonSnapshot}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Save JSON
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" /> Load JSON
              <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => exportApplicationPdf(state, coreGpa)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <FileText className="h-3.5 w-3.5" /> Export PDF
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
              title="Reset local data"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 font-medium text-slate-700">
                Snapshot:
                <input
                  type="text"
                  value={state.snapshotLabel}
                  onChange={(e) => setState((prev) => ({ ...prev, snapshotLabel: e.target.value }))}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                />
              </label>

              <label className="flex items-center gap-1.5 font-medium text-slate-700">
                Grade:
                <select
                  value={state.currentGrade}
                  onChange={(e) => setState((prev) => ({ ...prev, currentGrade: e.target.value as GradeLevel }))}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                >
                  <option value="9th">9th (Freshman)</option>
                  <option value="10th">10th (Sophomore)</option>
                  <option value="11th">11th (Junior)</option>
                  <option value="12th">12th (Senior)</option>
                </select>
              </label>

              <label className="flex items-center gap-1.5 font-medium text-slate-700">
                Sandbox Mode:
                <select
                  value={state.targetMode}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      targetMode: e.target.value as RehearsalState['targetMode'],
                    }))
                  }
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                >
                  <option value="General Common App">General Common App</option>
                  <option value="University of Tennessee (UTK)">University of Tennessee (UTK)</option>
                </select>
              </label>
            </div>
            <span className="text-slate-500">{yearsLeftEstimate}</span>
          </div>
        </div>
      </header>

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
          {[
            { id: 'overview', label: 'Gap-Spotter Overview', icon: Layers },
            { id: 'courses', label: 'Core GPA & SRAR', icon: BookOpen },
            { id: 'activities', label: 'Activities (10 Slots)', icon: CheckSquare },
            { id: 'essays', label: 'Essays & Sprint Timer', icon: Timer },
            { id: 'decoder', label: 'Term Decoder', icon: GraduationCap },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-medium ${
                  active
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Est. Core Weighted GPA</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">{coreGpa}</div>
                <div className="mt-1 text-xs text-slate-500">Excludes electives; +0.5 Honors, +1.0 AP/IB</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Activities Filled</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">{filledActivitiesCount} / 10</div>
                <div className="mt-1 text-xs text-slate-500">
                  {10 - filledActivitiesCount} open slots ({yearsLeftEstimate})
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Honors Logged</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">{state.honors.length} / 5</div>
                <div className="mt-1 text-xs text-slate-500">School, state, regional, or national</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Personal Essay Words</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">{personalWordCount} / 650</div>
                <div className="mt-1 text-xs text-slate-500">
                  {supplementWordCount > 0 ? `Supplement: ${supplementWordCount} words` : 'No supplement draft yet'}
                </div>
              </div>
            </div>

            {state.targetMode === 'University of Tennessee (UTK)' && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <div className="font-semibold">University of Tennessee (UTK) Rehearsal Notes</div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                  <li>UTK recalculates GPA on core academic subjects and uses self-reported coursework details.</li>
                  <li>UTK requires standardized test scores (ACT or SAT) for admission—plan testing timelines early.</li>
                  <li>Out-of-state competition and major-specific competitiveness vary; align activities with your intended area of study.</li>
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Why Blank Slots Are Useful Right Now</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Open boxes in 9th, 10th, or 11th grade are not failures—they show where you have room to build depth
                before senior fall. Use the tabs above to test character caps, see how core grades calculate, and export
                a PDF snapshot you can compare next semester.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">Core GPA & Coursework Sandbox</h2>
                <p className="text-xs text-slate-500">
                  Practice entering courses like an SRAR form. Core Weighted GPA: <strong>{coreGpa}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={addCourse}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" /> Add Course
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {state.courses.map((course) => (
                <div
                  key={course.id}
                  className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    placeholder="Course name (e.g., AP World History)"
                    value={course.name}
                    onChange={(e) => updateCourse(course.id, { name: e.target.value })}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:col-span-5"
                  />
                  <select
                    value={course.subject}
                    onChange={(e) => updateCourse(course.id, { subject: e.target.value as Course['subject'] })}
                    className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-3"
                  >
                    <option value="English">English</option>
                    <option value="Math">Math</option>
                    <option value="Science">Science</option>
                    <option value="Social Studies">Social Studies</option>
                    <option value="Foreign Language">Foreign Language</option>
                    <option value="Elective">Elective</option>
                  </select>
                  <select
                    value={course.level}
                    onChange={(e) => updateCourse(course.id, { level: e.target.value as Course['level'] })}
                    className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Honors">Honors (+0.5)</option>
                    <option value="AP/IB/Dual Enrollment">AP/IB/DE (+1.0)</option>
                  </select>
                  <div className="flex items-center gap-1 sm:col-span-2">
                    <select
                      value={course.grade}
                      onChange={(e) => updateCourse(course.id, { grade: e.target.value as Course['grade'] })}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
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
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove course"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">Activities List Simulator (150-Character Cap)</h2>
                  <p className="text-xs text-slate-500">
                    Real Common App activity descriptions cut off at 150 characters. Practice fitting impact into tight space.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addActivity}
                  disabled={state.activities.length >= 10}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Slot ({state.activities.length}/10)
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {state.activities.map((act, index) => {
                  const len = act.description.length;
                  const counterColor =
                    len >= 150 ? 'text-rose-600 font-semibold' : len >= 130 ? 'text-amber-600 font-medium' : 'text-slate-500';
                  return (
                    <div key={act.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Activity Slot #{index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeActivity(act.id)}
                          className="text-xs text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          maxLength={50}
                          placeholder="Position / Leadership (max 50 chars)"
                          value={act.role}
                          onChange={(e) => updateActivity(act.id, { role: e.target.value })}
                          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          maxLength={100}
                          placeholder="Organization / Club / Project Name (max 100 chars)"
                          value={act.organization}
                          onChange={(e) => updateActivity(act.id, { organization: e.target.value })}
                          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>

                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-slate-600">Description & Accomplishments</span>
                          <span className={counterColor}>{len} / 150 chars</span>
                        </div>
                        <textarea
                          rows={2}
                          maxLength={150}
                          placeholder="Start with a strong action verb, show what you did, and include numbers or outcomes if applicable."
                          value={act.description}
                          onChange={(e) => updateActivity(act.id, { description: e.target.value })}
                          className="w-full rounded border border-slate-300 bg-white p-2.5 text-xs"
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <label className="flex items-center gap-1.5">
                          Hrs/wk:
                          <input
                            type="number"
                            min={0}
                            max={80}
                            value={act.hoursPerWeek}
                            onChange={(e) => updateActivity(act.id, { hoursPerWeek: Number(e.target.value) || 0 })}
                            className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        </label>
                        <label className="flex items-center gap-1.5">
                          Wks/yr:
                          <input
                            type="number"
                            min={0}
                            max={52}
                            value={act.weeksPerYear}
                            onChange={(e) => updateActivity(act.id, { weeksPerYear: Number(e.target.value) || 0 })}
                            className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        </label>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-200 pt-2.5 text-xs text-slate-700">
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={act.activeVerbChecked}
                            onChange={(e) => updateActivity(act.id, { activeVerbChecked: e.target.checked })}
                          />
                          Self-check: Action verb start
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={act.impactMetricChecked}
                            onChange={(e) => updateActivity(act.id, { impactMetricChecked: e.target.checked })}
                          />
                          Self-check: Concrete detail/number
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={act.outsiderClearChecked}
                            onChange={(e) => updateActivity(act.id, { outsiderClearChecked: e.target.checked })}
                          />
                          Self-check: Clear to an outsider
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Honors & Awards (Up to 5)</h3>
                  <p className="text-xs text-slate-500">Academic, writing, arts, STEM, or competition honors.</p>
                </div>
                <button
                  type="button"
                  onClick={addHonor}
                  disabled={state.honors.length >= 5}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Honor ({state.honors.length}/5)
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {state.honors.map((h) => (
                  <div key={h.id} className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-12">
                    <input
                      type="text"
                      maxLength={100}
                      placeholder="Honor or award title (max 100 chars)"
                      value={h.title}
                      onChange={(e) => updateHonor(h.id, { title: e.target.value })}
                      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs sm:col-span-6"
                    />
                    <select
                      value={h.level}
                      onChange={(e) => updateHonor(h.id, { level: e.target.value as Honor['level'] })}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs sm:col-span-3"
                    >
                      <option value="School">School</option>
                      <option value="State/Regional">State/Regional</option>
                      <option value="National">National</option>
                      <option value="International">International</option>
                    </select>
                    <div className="flex items-center justify-between gap-2 sm:col-span-3">
                      <input
                        type="text"
                        value={h.gradeLevel}
                        onChange={(e) => updateHonor(h.id, { gradeLevel: e.target.value })}
                        placeholder="Grade"
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => removeHonor(h.id)}
                        className="rounded p-1 text-slate-400 hover:text-rose-600"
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

        {activeTab === 'essays' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <Timer className="h-5 w-5 text-indigo-600" />
                <div>
                  <div className="text-sm font-semibold">Low-Stakes Writing Sprint Timer</div>
                  <div className="text-xs text-slate-500">
                    Goal is momentum, not perfection—get messy thoughts onto the page.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-bold">
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setSprintRunning((r) => !r)}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  {sprintRunning ? 'Pause' : 'Start 15m Sprint'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSprintRunning(false);
                    setSprintSeconds(15 * 60);
                  }}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Personal Statement Sandbox (650-Word Cap)</h2>
                <span className={`text-xs ${personalWordCount > 650 ? 'font-bold text-rose-600' : 'text-slate-500'}`}>
                  {personalWordCount} / 650 words
                </span>
              </div>
              <textarea
                rows={10}
                value={state.personalEssay}
                onChange={(e) => setState((prev) => ({ ...prev, personalEssay: e.target.value }))}
                placeholder="Draft a story, moment, or perspective that shows how you think and what you care about..."
                className="w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Supplemental / Why-Interest Draft</h2>
                <span className="text-xs text-slate-500">{supplementWordCount} words</span>
              </div>
              <textarea
                rows={5}
                value={state.supplementEssay}
                onChange={(e) => setState((prev) => ({ ...prev, supplementEssay: e.target.value }))}
                placeholder="Practice answering a short supplemental question (e.g., why a specific major, program, or community fits you)..."
                className="w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed"
              />
            </div>
          </div>
        )}

        {activeTab === 'decoder' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Admissions Terms Demystifier</h2>
            <p className="mt-1 text-xs text-slate-500">
              Plain-English explanations so unfamiliar jargon doesn&apos;t catch you off guard. Check items off as you review them.
            </p>
            <div className="mt-4 space-y-3">
              {DEMYSTIFIER_ITEMS.map((item) => {
                const checked = Boolean(state.checklist[item.id]);
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          checklist: { ...prev.checklist, [item.id]: e.target.checked },
                        }))
                      }
                      className="mt-0.5"
                    />
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{item.term}</div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.plainEnglish}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
