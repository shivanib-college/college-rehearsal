'use client';

import React, { useMemo, useState } from 'react';
import { COLLEGES } from '@/data/colleges';
import { CollegeProfile, RehearsalState } from '@/types/application';

interface Props {
  state: RehearsalState;
  selectedCollege: CollegeProfile;
  coreGpa: string;
  activeCount: number;
  essayWords: number;
  suppWords: number;
  onSelectCollege?: (id: string) => void;
}

const RECIPIENT = ['crazyhouse806', 'gmail.com'].join('@');

const BEST_FIT_IDEAS = [
  {
    bucket: 'Strong Alignment',
    label: 'Balanced & Supportive Mid-Size / State Options',
    reason: 'Great fit when you want steady core-GPA alignment, clear testing rules, and room to grow activities.',
  },
  {
    bucket: 'Reach Exploration',
    label: 'Selective Academic Programs',
    reason: 'Worth testing if your core rigor, consistent activities, and personal essay come together clearly.',
  },
  {
    bucket: 'Practical Baseline',
    label: 'Accessible In-State & Rolling/Early Options',
    reason: 'Helps anchor a realistic college list early while you refine testing and supplemental essays.',
  },
];

export function ChancesAndFitsBreakdown({
  state,
  selectedCollege,
  coreGpa,
  activeCount,
  essayWords,
  suppWords,
  onSelectCollege,
}: Props) {
  const analysis = useMemo(() => {
    const gpaNum = Number(coreGpa);
    const hasGpa = !Number.isNaN(gpaNum);
    const hasCustom = Boolean(state.customCollege) || selectedCollege.id === 'custom-college';
    const choseSpecificCollege =
      Boolean(state.selectedCollegeId) &&
      (hasCustom || !selectedCollege.id.toLowerCase().includes('general'));

    const honorsCount = state.honors.filter((h) => h.title.trim()).length;
    const rigorCourses = state.courses.filter((c) => c.level !== 'Regular').length;

    let score = 45;
    const notes: string[] = [];

    if (hasGpa) {
      if (gpaNum >= 3.85) {
        score += 20;
        notes.push(`Core GPA (${coreGpa}) sits in a strong academic range.`);
      } else if (gpaNum >= 3.4) {
        score += 12;
        notes.push(`Core GPA (${coreGpa}) shows solid core footing with room to build rigor.`);
      } else {
        score += 4;
        notes.push(`Core GPA (${coreGpa}) is a starting baseline—steady grades ahead will help most.`);
      }
    }

    if (rigorCourses >= 2) {
      score += 8;
      notes.push(`${rigorCourses} weighted/advanced courses add academic challenge.`);
    }

    if (activeCount >= 4) {
      score += 10;
      notes.push(`${activeCount} filled activity slots give a clearer picture of commitment.`);
    } else if (activeCount >= 1) {
      score += 5;
      notes.push(`${activeCount} activity slot started—adding roles or details will strengthen your profile.`);
    } else {
      notes.push('No activity entries filled yet.');
    }

    if (honorsCount >= 1) {
      score += 5;
      notes.push(`${honorsCount} honor/recognition entry noted.`);
    }

    if (essayWords >= 150 && essayWords <= 650) {
      score += 7;
      notes.push(`Personal essay draft is at ${essayWords}/650 words.`);
    } else if (essayWords > 650) {
      notes.push(`Personal essay is over the 650-word limit (${essayWords}/650).`);
    }

    const clamped = Math.max(15, Math.min(92, score));
    const tier = clamped >= 72 ? 'Target / Competitive' : clamped >= 50 ? 'Match / Toss-Up' : 'Reach / Early Baseline';
    const suggestedList = COLLEGES.filter((c) => c.id !== selectedCollege.id).slice(0, 3);

    return {
      choseSpecificCollege,
      clamped,
      tier,
      notes,
      suppWords,
      suggestedList,
    };
  }, [activeCount, coreGpa, essayWords, selectedCollege, state.courses, state.customCollege, state.honors, state.selectedCollegeId, suppWords]);

  return (
    <div className="rounded-2xl border border-[#0F172A]/12 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-[11px] font-bold text-[#1E3A8A]">
            Practice Breakdown (Not an Official Admission Decision)
          </span>
          <h3 className="mt-2 font-editorial text-2xl font-semibold">
            {analysis.choseSpecificCollege
              ? `Chances & Fit Breakdown: ${selectedCollege.name}`
              : 'Best Fits (No Specific College Selected Yet)'}
          </h3>
        </div>
        {analysis.choseSpecificCollege && (
          <div className="rounded-2xl bg-[#0F172A] px-4 py-2.5 text-right text-[#FAF7F2]">
            <div className="text-[10px] uppercase tracking-wider text-[#FDE68A]">Practice Readiness</div>
            <div className="font-mono-num text-xl font-bold">
              {analysis.clamped}% • {analysis.tier}
            </div>
          </div>
        )}
      </div>

      <ul className="mt-4 space-y-1.5 rounded-xl bg-[#FAF7F2] p-4 text-xs text-[#334155]">
        {analysis.notes.map((n) => (
          <li key={n}>• {n}</li>
        ))}
        {analysis.choseSpecificCollege && (
          <li>
            • Supplement draft: {suppWords}/{selectedCollege.supplementWordLimit} words ({selectedCollege.testPolicy}).
          </li>
        )}
      </ul>

      {!analysis.choseSpecificCollege && (
        <div className="mt-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            {BEST_FIT_IDEAS.map((item) => (
              <div key={item.label} className="rounded-xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
                <div className="text-[11px] font-bold text-[#1E3A8A]">{item.bucket}</div>
                <div className="mt-1 text-xs font-bold text-[#0F172A]">{item.label}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">{item.reason}</p>
              </div>
            ))}
          </div>

          {onSelectCollege && analysis.suggestedList.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="font-semibold text-[#475569]">Try a preset to test chances:</span>
              {analysis.suggestedList.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCollege(c.id)}
                  className="rounded-lg border border-[#0F172A]/15 bg-[#FAF7F2] px-3 py-1.5 font-semibold hover:bg-[#F3EDE2]"
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CounselorAndFitPanel() {
  const [planTier, setPlanTier] = useState<'counselor' | 'department' | 'iec'>('department');
  const [seatCount, setSeatCount] = useState<number>(150);
  const [schoolName, setSchoolName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const estimatedAnnualPrice =
    planTier === 'counselor' ? 149 : planTier === 'iec' ? 299 : Math.max(499, seatCount * 3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    const tierLabel =
      planTier === 'counselor'
        ? 'Single Counselor ($149/yr)'
        : planTier === 'iec'
          ? 'Independent Consultant ($299/yr)'
          : `School Department (${seatCount} seats, $${estimatedAnnualPrice}/yr)`;

    const subject = encodeURIComponent(
      `DressRehearsal License Request — ${schoolName || 'School / Practice'}`
    );
    const body = encodeURIComponent(
      [
        `Organization: ${schoolName || 'N/A'}`,
        `Contact Email: ${contactEmail || 'N/A'}`,
        `Plan Tier: ${tierLabel}`,
        `Estimated Annual Price: $${estimatedAnnualPrice}/yr`,
      ].join('\n')
    );

    window.location.href = `mailto:${RECIPIENT}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-6 rounded-3xl border border-[#0F172A]/12 bg-white p-6 sm:p-8">
      <div>
        <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-bold text-[#1E3A8A]">
          Grades 9–12 Students Stay Free • Counselor Licensing
        </span>
        <h1 className="mt-2 font-editorial text-3xl font-semibold">Counselor & School Licenses</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Student practice for grades 9–12 is free. Paid licenses support structured counselor workflows,
          cohort planning, and clean review packets.
        </p>
      </div>

      <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">What Counselors Pay For</div>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#334155]">
          <li>
            <strong className="text-[#0F172A]">Consistent Rehearsal Standards:</strong> Same Core GPA math,
            150-character activity cap, and essay word limits across student caseloads.
          </li>
          <li>
            <strong className="text-[#0F172A]">Policy & College Awareness:</strong> Side-by-side practice with
            SRAR/SSAR rules, testing policies, and custom college profiles.
          </li>
          <li>
            <strong className="text-[#0F172A]">Student Check-In Exports:</strong> JSON and PDF summaries students
            can bring to advising meetings without AI essay scores.
          </li>
        </ul>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { id: 'counselor', name: 'Single Counselor', price: '$149/yr', desc: 'Individual counselor prep & workshops.' },
          {
            id: 'department',
            name: 'School Department',
            price: `$${Math.max(499, seatCount * 3)}/yr`,
            desc: 'Counseling team & grade-level cohorts.',
          },
          {
            id: 'iec',
            name: 'Independent Consultant',
            price: '$299/yr',
            desc: 'Client rehearsal & packet templates.',
          },
        ].map((tier) => (
          <button
            key={tier.id}
            type="button"
            onClick={() => {
              setPlanTier(tier.id as typeof planTier);
              setSubmitted(false);
            }}
            className={`rounded-2xl border p-5 text-left ${
              planTier === tier.id ? 'border-[#0F172A] bg-[#0F172A] text-[#FAF7F2]' : 'border-[#0F172A]/12 bg-[#FAF7F2]'
            }`}
          >
            <div className="text-sm font-bold">{tier.name}</div>
            <div className="font-mono-num mt-1 text-2xl font-bold text-[#FDE68A]">{tier.price}</div>
            <p className={`mt-2 text-xs ${planTier === tier.id ? 'text-[#E2E8F0]' : 'text-[#475569]'}`}>{tier.desc}</p>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#0F172A]/12 bg-[#FAF7F2] p-5">
        <div className="text-sm font-bold">Request License — Est. ${estimatedAnnualPrice}/year</div>
        <p className="mt-1 text-xs text-[#475569]">
          Submitting prepares your license request email automatically in your mail app.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="School or practice name"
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
              className="rounded-xl border border-[#0F172A]/15 bg-white px-3 py-2 text-xs"
            />
          )}
        </div>
        <button type="submit" className="mt-4 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-xs font-bold text-white">
          Send License Request
        </button>
        {submitted && (
          <p className="mt-3 text-xs font-semibold text-emerald-700">
            License request prepared for {schoolName || 'your school'} (${estimatedAnnualPrice}/yr).
          </p>
        )}
      </form>
    </div>
  );
}
