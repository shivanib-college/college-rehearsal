'use client';

import React, { useMemo, useState } from 'react';
import { COLLEGES } from '@/data/colleges';
import { CollegeProfile, RehearsalState } from '@/types/application';

interface FitProps {
  state: RehearsalState;
  selectedCollege: CollegeProfile;
  coreGpa: string;
  activeCount: number;
  essayWords: number;
  suppWords: number;
  onSelectCollege?: (id: string) => void;
}

interface CounselorProps {
  navTab?: string;
}

const RECIPIENT = ['crazyhouse806', 'gmail.com'].join('@');

const BEST_FIT_CATEGORIES = [
  {
    tier: 'Best Fit / Core Match',
    title: 'Balanced State Flagships & Mid-Size Universities',
    fitWhen: 'Best when your core GPA, steady course rigor, and 3–6 well-defined activities align with standard admission benchmarks.',
    whatToCheck: 'Confirm whether the school recalculates core GPA, uses SRAR/SSAR, or offers Early Action priority deadlines.',
  },
  {
    tier: 'Reach / Stretch Options',
    title: 'Selective & Highly Selective Colleges',
    fitWhen: 'Worth testing when you have sustained high rigor (Honors/AP/IB/DE), strong grades, depth in 1–2 activities, and a sharp personal narrative.',
    whatToCheck: 'Review test-required vs. test-optional rules, supplemental prompt count, and how much weight is placed on essays and recommendations.',
  },
  {
    tier: 'Strong Foundation / Likely',
    title: 'Accessible In-State, Regional & Rolling/EA Schools',
    fitWhen: 'Ideal for anchoring your list early with clear admission expectations, merit or scholarship pathways, and lower application stress.',
    whatToCheck: 'Verify early merit scholarship cutoffs, direct-admit major rules (such as business, nursing, or engineering), and final transcript requirements.',
  },
];

const LICENSE_PILLARS = [
  {
    area: '1. Standardized Application Simulation Across Caseloads',
    summary: 'Students practice under realistic constraints—Core GPA calculation, 150-character activity slots, up to 5 honors, and 650-word essay limits—without confusing AI scores.',
    value: 'Gives counselors a consistent baseline across 9th–12th grade advisories, seminars, or 1-on-1 meetings.',
  },
  {
    area: '2. Policy, SRAR & College-Rule Navigation',
    summary: 'Helps students see how testing policies (Test-Required, Test-Optional, Test-Blind), SRAR/SSAR self-reporting, and custom college profiles change what they need to prepare.',
    value: 'Cuts down repetitive student questions on basic portal mechanics and deadline terminology.',
  },
  {
    area: '3. Structured Advising & Review Packets',
    summary: 'Students export clean JSON snapshots and formatted PDF summaries of their courses, activities, honors, and essay drafts.',
    value: 'Makes check-ins more focused so counselors spend time on strategy, fit, and timelines instead of gathering raw info.',
  },
  {
    area: '4. Multi-Year Grade-Level Progression (Grades 9–12)',
    summary: 'Aligns freshman habit-building, sophomore rigor/baseline checks, junior list/testing prep, and senior application execution into one workflow.',
    value: 'Supports long-term student growth while keeping student self-serve access in grades 9–12 free.',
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
}: FitProps) {
  const report = useMemo(() => {
    const gpaNum = Number(coreGpa);
    const hasGpa = !Number.isNaN(gpaNum);
    const hasCustom = Boolean(state.customCollege) || selectedCollege.id === 'custom-college';
    const choseSpecificCollege =
      Boolean(state.selectedCollegeId) &&
      (hasCustom || !selectedCollege.id.toLowerCase().includes('general'));

    const filledCourses = state.courses.filter((c) => c.name.trim()).length;
    const rigorCourses = state.courses.filter((c) => c.level !== 'Regular').length;
    const filledActivities = state.activities.filter(
      (a) => a.role.trim() || a.organization.trim() || a.description.trim()
    );
    const strong150Count = filledActivities.filter(
      (a) => a.description.trim().length >= 40 && a.description.trim().length <= 150
    ).length;
    const totalHoursPerYear = filledActivities.reduce(
      (sum, a) => sum + (a.hoursPerWeek || 0) * (a.weeksPerYear || 0),
      0
    );
    const filledHonors = state.honors.filter((h) => h.title.trim()).length;

    let academicScore = 10;
    if (hasGpa) {
      if (gpaNum >= 4.0) academicScore = 30;
      else if (gpaNum >= 3.75) academicScore = 25;
      else if (gpaNum >= 3.4) academicScore = 19;
      else if (gpaNum >= 3.0) academicScore = 14;
      else academicScore = 9;
    }
    academicScore = Math.min(35, academicScore + Math.min(5, rigorCourses * 2));

    let activityScore = Math.min(20, filledActivities.length * 3);
    if (strong150Count >= 2) activityScore += 4;
    if (totalHoursPerYear >= 250) activityScore += 4;
    activityScore = Math.min(28, activityScore);

    const honorsScore = Math.min(12, filledHonors * 3);

    let essayScore = 0;
    if (essayWords >= 250 && essayWords <= 650) essayScore += 14;
    else if (essayWords >= 75 && essayWords <= 650) essayScore += 9;
    else if (essayWords > 650) essayScore += 4;

    if (suppWords > 0 && suppWords <= selectedCollege.supplementWordLimit) essayScore += 8;
    else if (suppWords > selectedCollege.supplementWordLimit) essayScore += 3;
    essayScore = Math.min(22, essayScore);

    const totalReadiness = Math.max(12, Math.min(94, academicScore + activityScore + honorsScore + essayScore));

    let policyModifier = 0;
    const policyNotes: string[] = [];
    if (selectedCollege.testPolicy.toLowerCase().includes('required')) {
      policyModifier -= 4;
      policyNotes.push('Test-Required policy means standardized scores carry direct weight alongside coursework.');
    } else if (selectedCollege.testPolicy.toLowerCase().includes('blind')) {
      policyModifier += 2;
      policyNotes.push('Test-Blind policy means admissions will not factor test scores into review.');
    } else {
      policyNotes.push('Test-Optional policy lets you decide whether test scores strengthen your overall profile.');
    }

    if (selectedCollege.usesSrar) {
      policyNotes.push('Uses SRAR/SSAR—double-check exact course titles and grade levels against your official transcript.');
    }
    if (selectedCollege.recalculatesCoreGpa) {
      policyNotes.push('Recalculates core academics—keep core classes and rigor consistent.');
    }

    const adjustedReadiness = Math.max(12, Math.min(94, totalReadiness + policyModifier));
    const stanceLabel =
      adjustedReadiness >= 75
        ? 'Competitive / Target Range'
        : adjustedReadiness >= 54
          ? 'Balanced / Toss-Up Range'
          : 'Reach / Early Building Stage';

    const actionItems: string[] = [];
    if (!hasGpa || filledCourses < 4) {
      actionItems.push('Add your core high school courses, levels, and grades in the Core GPA tab to sharpen your academic baseline.');
    }
    if (filledActivities.length < 3) {
      actionItems.push('Fill out at least 3–5 activities with concrete roles, hours/weeks, and crisp descriptions under 150 characters.');
    }
    if (essayWords < 250) {
      actionItems.push(`Expand your personal essay draft toward a fuller narrative (currently ${essayWords}/650 words).`);
    } else if (essayWords > 650) {
      actionItems.push(`Trim your personal essay by ${essayWords - 650} words so it fits within the 650-word limit.`);
    }
    if (suppWords === 0 && choseSpecificCollege) {
      actionItems.push(`Draft a response for ${selectedCollege.name}'s supplemental prompt (limit: ${selectedCollege.supplementWordLimit} words).`);
    } else if (suppWords > selectedCollege.supplementWordLimit) {
      actionItems.push(`Cut ${suppWords - selectedCollege.supplementWordLimit} words from your supplemental draft to meet the ${selectedCollege.supplementWordLimit}-word limit.`);
    }
    if (actionItems.length === 0) {
      actionItems.push('Your core academics, activities, and essay drafts are well-started—focus next on polishing specificity and verifying deadlines.');
    }

    const suggestedColleges = COLLEGES.filter((c) => c.id !== selectedCollege.id).slice(0, 4);

    return {
      choseSpecificCollege,
      academicScore,
      activityScore,
      honorsScore,
      essayScore,
      adjustedReadiness,
      stanceLabel,
      filledCourses,
      rigorCourses,
      filledActivitiesCount: filledActivities.length,
      totalHoursPerYear,
      filledHonors,
      policyNotes,
      actionItems,
      suggestedColleges,
    };
  }, [activeCount, coreGpa, essayWords, selectedCollege, state.courses, state.customCollege, state.honors, state.selectedCollegeId, suppWords]);

  return (
    <div className="w-full max-w-6xl space-y-6 rounded-3xl border border-[#0F172A]/12 bg-white p-6 sm:p-8 lg:p-10">
      <div className="rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-[#0F172A]">
        <strong>Disclaimer — Just a Prediction:</strong> This breakdown is an automated practice estimate (a
        prediction only), not an actual admission decision or guaranteed outcome. Real admissions decisions depend on
        holistic review, school context, grade trends, recommendations, essays, and shifting institutional priorities.
      </div>

      <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#0F172A]/10 pb-6">
        <div className="max-w-3xl">
          <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-[11px] font-bold text-[#1E3A8A]">
            Wide Practice Breakdown • Estimated Prediction Only
          </span>
          <h3 className="mt-2 font-editorial text-2xl font-semibold sm:text-3xl">
            {report.choseSpecificCollege
              ? `Predicted Readiness & Chances Breakdown: ${selectedCollege.name}`
              : 'Predicted Best-Fit College Directions (No Specific College Selected Yet)'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
            {report.choseSpecificCollege
              ? `Predicted from your current Core GPA (${coreGpa}), course rigor, ${report.filledActivitiesCount} activities, honors, essay progress, and ${selectedCollege.name}'s stated policies (${selectedCollege.testPolicy}).`
              : 'Because no specific college is selected yet, this prediction outlines target, reach, and foundational college directions from your current draft—plus quick college presets you can test.'}
          </p>
        </div>

        {report.choseSpecificCollege && (
          <div className="min-w-[220px] rounded-2xl bg-[#0F172A] px-5 py-4 text-[#FAF7F2]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">Predicted Readiness</div>
            <div className="font-mono-num mt-0.5 text-3xl font-bold">{report.adjustedReadiness}%</div>
            <div className="mt-0.5 text-xs font-semibold text-[#E2E8F0]">{report.stanceLabel}</div>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Academics & Rigor</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#0F172A]">{report.academicScore} / 35</div>
          <p className="mt-1.5 text-xs text-[#475569]">
            GPA: <strong className="text-[#0F172A]">{coreGpa}</strong> • {report.filledCourses} courses ({report.rigorCourses} weighted)
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Activities & Time</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#0F172A]">{report.activityScore} / 28</div>
          <p className="mt-1.5 text-xs text-[#475569]">
            {report.filledActivitiesCount} entries • ~{report.totalHoursPerYear} hrs/yr logged
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Honors & Recognition</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#0F172A]">{report.honorsScore} / 12</div>
          <p className="mt-1.5 text-xs text-[#475569]">
            {report.filledHonors} of 5 honor slots completed
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Essays & Limits</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[#0F172A]">{report.essayScore} / 22</div>
          <p className="mt-1.5 text-xs text-[#475569]">
            Personal: {essayWords}/650w • Supp: {suppWords}/{selectedCollege.supplementWordLimit}w
          </p>
        </div>
      </div>

      {report.choseSpecificCollege ? (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-6 xl:col-span-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              How {selectedCollege.name}'s Rules Affect This Prediction
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#334155]">
              {report.policyNotes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
              {selectedCollege.tips.map((tip, i) => (
                <li key={`tip-${i}`}>• {tip}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-6 xl:col-span-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              Highest-Leverage Next Steps to Strengthen Your Profile
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#334155]">
              {report.actionItems.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-3">
            {BEST_FIT_CATEGORIES.map((cat) => (
              <div key={cat.title} className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">{cat.tier}</div>
                <div className="mt-1 text-sm font-bold text-[#0F172A]">{cat.title}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#334155]">{cat.fitWhen}</p>
                <p className="mt-2 text-[11px] leading-relaxed text-[#64748B]">
                  <strong className="text-[#0F172A]">Focus:</strong> {cat.whatToCheck}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
            <div className="text-xs font-bold text-[#0F172A]">
              Next Steps While Your College Choice Is Open:
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
              {report.actionItems.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
            {onSelectCollege && report.suggestedColleges.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#0F172A]/10 pt-3 text-xs">
                <span className="font-semibold text-[#475569]">Test a preset college:</span>
                {report.suggestedColleges.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCollege(c.id)}
                    className="rounded-lg border border-[#0F172A]/15 bg-white px-3 py-1.5 font-semibold hover:bg-[#F3EDE2]"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
}: FitProps) {
  const report = useMemo(() => {
    const gpaNum = Number(coreGpa);
    const hasGpa = !Number.isNaN(gpaNum);
    const hasCustom = Boolean(state.customCollege) || selectedCollege.id === 'custom-college';
    const choseSpecificCollege =
      Boolean(state.selectedCollegeId) &&
      (hasCustom || !selectedCollege.id.toLowerCase().includes('general'));

    const filledCourses = state.courses.filter((c) => c.name.trim()).length;
    const rigorCourses = state.courses.filter((c) => c.level !== 'Regular').length;
    const filledActivities = state.activities.filter(
      (a) => a.role.trim() || a.organization.trim() || a.description.trim()
    );
    const strong150Count = filledActivities.filter(
      (a) => a.description.trim().length >= 40 && a.description.trim().length <= 150
    ).length;
    const totalHoursPerYear = filledActivities.reduce(
      (sum, a) => sum + (a.hoursPerWeek || 0) * (a.weeksPerYear || 0),
      0
    );
    const filledHonors = state.honors.filter((h) => h.title.trim()).length;

    let academicScore = 10;
    if (hasGpa) {
      if (gpaNum >= 4.0) academicScore = 30;
      else if (gpaNum >= 3.75) academicScore = 25;
      else if (gpaNum >= 3.4) academicScore = 19;
      else if (gpaNum >= 3.0) academicScore = 14;
      else academicScore = 9;
    }
    academicScore = Math.min(35, academicScore + Math.min(5, rigorCourses * 2));

    let activityScore = Math.min(20, filledActivities.length * 3);
    if (strong150Count >= 2) activityScore += 4;
    if (totalHoursPerYear >= 250) activityScore += 4;
    activityScore = Math.min(28, activityScore);

    const honorsScore = Math.min(12, filledHonors * 3);

    let essayScore = 0;
    if (essayWords >= 250 && essayWords <= 650) essayScore += 14;
    else if (essayWords >= 75 && essayWords <= 650) essayScore += 9;
    else if (essayWords > 650) essayScore += 4;

    if (suppWords > 0 && suppWords <= selectedCollege.supplementWordLimit) essayScore += 8;
    else if (suppWords > selectedCollege.supplementWordLimit) essayScore += 3;
    essayScore = Math.min(22, essayScore);

    const totalReadiness = Math.max(12, Math.min(94, academicScore + activityScore + honorsScore + essayScore));

    let policyModifier = 0;
    const policyNotes: string[] = [];
    if (selectedCollege.testPolicy.toLowerCase().includes('required')) {
      policyModifier -= 4;
      policyNotes.push('Test-Required policy means standardized scores carry direct weight alongside coursework.');
    } else if (selectedCollege.testPolicy.toLowerCase().includes('blind')) {
      policyModifier += 2;
      policyNotes.push('Test-Blind policy means admissions will not factor test scores into review.');
    } else {
      policyNotes.push('Test-Optional policy lets you decide whether test scores strengthen your overall profile.');
    }

    if (selectedCollege.usesSrar) {
      policyNotes.push('Uses SRAR/SSAR—double-check exact course titles and grade levels against your official transcript.');
    }
    if (selectedCollege.recalculatesCoreGpa) {
      policyNotes.push('Recalculates core academics—keep core classes and rigor consistent.');
    }

    const adjustedReadiness = Math.max(12, Math.min(94, totalReadiness + policyModifier));
    const stanceLabel =
      adjustedReadiness >= 75
        ? 'Competitive / Target Range'
        : adjustedReadiness >= 54
          ? 'Balanced / Toss-Up Range'
          : 'Reach / Early Building Stage';

    const actionItems: string[] = [];
    if (!hasGpa || filledCourses < 4) {
      actionItems.push('Add your core high school courses, levels, and grades in the Core GPA tab to sharpen your academic baseline.');
    }
    if (filledActivities.length < 3) {
      actionItems.push('Fill out at least 3–5 activities with concrete roles, hours/weeks, and crisp descriptions under 150 characters.');
    }
    if (essayWords < 250) {
      actionItems.push(`Expand your personal essay draft toward a fuller narrative (currently ${essayWords}/650 words).`);
    } else if (essayWords > 650) {
      actionItems.push(`Trim your personal essay by ${essayWords - 650} words so it fits within the 650-word cap.`);
    }
    if (suppWords === 0 && choseSpecificCollege) {
      actionItems.push(`Draft a response for ${selectedCollege.name}'s supplemental prompt (limit: ${selectedCollege.supplementWordLimit} words).`);
    } else if (suppWords > selectedCollege.supplementWordLimit) {
      actionItems.push(`Cut ${suppWords - selectedCollege.supplementWordLimit} words from your supplemental draft to meet the ${selectedCollege.supplementWordLimit}-word limit.`);
    }
    if (actionItems.length === 0) {
      actionItems.push('Your core academics, activities, and essay drafts are well-started—focus next on polishing specificity and verifying deadlines.');
    }

    const suggestedColleges = COLLEGES.filter((c) => c.id !== selectedCollege.id).slice(0, 4);

    return {
      choseSpecificCollege,
      academicScore,
      activityScore,
      honorsScore,
      essayScore,
      adjustedReadiness,
      stanceLabel,
      filledCourses,
      rigorCourses,
      filledActivitiesCount: filledActivities.length,
      totalHoursPerYear,
      filledHonors,
      policyNotes,
      actionItems,
      suggestedColleges,
    };
  }, [activeCount, coreGpa, essayWords, selectedCollege, state.courses, state.customCollege, state.honors, state.selectedCollegeId, suppWords]);

  return (
    <div className="space-y-5 rounded-3xl border border-[#0F172A]/12 bg-white p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F172A]/10 pb-5">
        <div className="max-w-2xl">
          <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-[11px] font-bold text-[#1E3A8A]">
            In-Depth Practice Breakdown • Non-Binding Self-Assessment
          </span>
          <h3 className="mt-2 font-editorial text-2xl font-semibold sm:text-3xl">
            {report.choseSpecificCollege
              ? `Admission Readiness & Chances Breakdown: ${selectedCollege.name}`
              : 'Best-Fit College Directions (No Specific College Selected Yet)'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
            {report.choseSpecificCollege
              ? `Evaluates your current Core GPA (${coreGpa}), course rigor, ${report.filledActivitiesCount} activities, honors, essay progress, and ${selectedCollege.name}'s stated policies (${selectedCollege.testPolicy}). Real college admissions also weigh school context, grades over time, recommendations, and institutional priorities.`
              : 'Because no specific college is selected yet, here is how to map out strong target, reach, and foundational college fits from your current profile—plus quick college presets you can test.'}
          </p>
        </div>

        {report.choseSpecificCollege && (
          <div className="rounded-2xl bg-[#0F172A] px-5 py-3.5 text-[#FAF7F2]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">Practice Readiness Index</div>
            <div className="font-mono-num mt-0.5 text-3xl font-bold">{report.adjustedReadiness}%</div>
            <div className="mt-0.5 text-xs font-semibold text-[#E2E8F0]">{report.stanceLabel}</div>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Academics & Rigor</div>
          <div className="font-mono-num mt-1 text-xl font-bold text-[#0F172A]">{report.academicScore} / 35</div>
          <p className="mt-1 text-xs text-[#475569]">
            GPA: <strong className="text-[#0F172A]">{coreGpa}</strong> • {report.filledCourses} courses ({report.rigorCourses} weighted)
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Activities & Time</div>
          <div className="font-mono-num mt-1 text-xl font-bold text-[#0F172A]">{report.activityScore} / 28</div>
          <p className="mt-1 text-xs text-[#475569]">
            {report.filledActivitiesCount} entries • ~{report.totalHoursPerYear} hrs/yr logged
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Honors & Recognition</div>
          <div className="font-mono-num mt-1 text-xl font-bold text-[#0F172A]">{report.honorsScore} / 12</div>
          <p className="mt-1 text-xs text-[#475569]">
            {report.filledHonors} of 5 honor slots completed
          </p>
        </div>

        <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
          <div className="text-[11px] font-bold uppercase text-[#64748B]">Essays & Limits</div>
          <div className="font-mono-num mt-1 text-xl font-bold text-[#0F172A]">{report.essayScore} / 22</div>
          <p className="mt-1 text-xs text-[#475569]">
            Personal: {essayWords}/650w • Supp: {suppWords}/{selectedCollege.supplementWordLimit}w
          </p>
        </div>
      </div>

      {report.choseSpecificCollege ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5 lg:col-span-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              How {selectedCollege.name}'s Rules Affect Your Chances
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#334155]">
              {report.policyNotes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
              {selectedCollege.tips.map((tip, i) => (
                <li key={`tip-${i}`}>• {tip}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5 lg:col-span-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              Highest-Leverage Next Steps to Strengthen Your Chances
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#334155]">
              {report.actionItems.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {BEST_FIT_CATEGORIES.map((cat) => (
              <div key={cat.title} className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">{cat.tier}</div>
                <div className="mt-1 text-sm font-bold text-[#0F172A]">{cat.title}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#334155]">{cat.fitWhen}</p>
                <p className="mt-2 text-[11px] leading-relaxed text-[#64748B]">
                  <strong className="text-[#0F172A]">Focus:</strong> {cat.whatToCheck}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-4">
            <div className="text-xs font-bold text-[#0F172A]">
              Next Steps While Your College Choice Is Open:
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
              {report.actionItems.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
            {onSelectCollege && report.suggestedColleges.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#0F172A]/10 pt-3 text-xs">
                <span className="font-semibold text-[#475569]">Test a preset college:</span>
                {report.suggestedColleges.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCollege(c.id)}
                    className="rounded-lg border border-[#0F172A]/15 bg-white px-3 py-1.5 font-semibold hover:bg-[#F3EDE2]"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CounselorAndFitPanel({ navTab }: CounselorProps) {
  if (navTab && navTab !== 'counselors') return null;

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
        <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
          Student self-serve practice for grades 9–12 remains free. A counselor or school license funds ongoing
          platform maintenance, structured advising workflows, and organized student review packets.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
          Detailed Breakdown: What the License Is For
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {LICENSE_PILLARS.map((pillar) => (
            <div key={pillar.area} className="rounded-xl border border-[#0F172A]/10 bg-white p-4">
              <div className="text-xs font-bold text-[#0F172A]">{pillar.area}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">{pillar.summary}</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#1E3A8A]">
                <strong>Why it helps:</strong> {pillar.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { id: 'counselor', name: 'Single Counselor', price: '$149/yr', desc: 'For an individual school counselor running workshops, advisory lessons, or 1-on-1 student prep.' },
          {
            id: 'department',
            name: 'School Department',
            price: `$${Math.max(499, seatCount * 3)}/yr`,
            desc: 'For a full counseling department or grade-level team coordinating standardized application rehearsals.',
          },
          {
            id: 'iec',
            name: 'Independent Consultant',
            price: '$299/yr',
            desc: 'For independent educational consultants organizing client drafts, constraints, and review packets.',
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
            <p className={`mt-2 text-xs leading-relaxed ${planTier === tier.id ? 'text-[#E2E8F0]' : 'text-[#475569]'}`}>
              {tier.desc}
            </p>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#0F172A]/12 bg-[#FAF7F2] p-5">
        <div className="text-sm font-bold">Request License — Est. ${estimatedAnnualPrice}/year</div>
        <p className="mt-1 text-xs text-[#475569]">
          Submitting opens your mail client with your school or practice details ready to send.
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
