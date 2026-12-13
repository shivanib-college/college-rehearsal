'use client';

import React, { useState } from 'react';

export default function CounselorLicenseSection() {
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

    window.location.href = `mailto:crazyhouse806@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-6 rounded-3xl border border-[#0F172A]/12 bg-white p-6 sm:p-8">
      <div>
        <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-bold text-[#1E3A8A]">
          Grades 9–12 Students Stay Free • Counselor Licensing
        </span>
        <h1 className="mt-2 font-editorial text-3xl font-semibold">Counselor & School Licenses</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Student self-serve practice for grades 9–12 stays free. Paid licenses cover structured counselor
          workflows, cohort planning, and review packets.
        </p>
      </div>

      <div className="rounded-2xl border border-[#0F172A]/10 bg-[#FAF7F2] p-5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">What Counselors Pay For</div>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#334155]">
          <li>
            <strong className="text-[#0F172A]">Structured Rehearsal Workflows:</strong> Consistent Core GPA,
            150-character activity cap, and essay-limit practice across advisories or student caseloads.
          </li>
          <li>
            <strong className="text-[#0F172A]">College & Policy Alignment:</strong> Side-by-side practice with
            SRAR/SSAR rules, testing policies, and custom school profiles.
          </li>
          <li>
            <strong className="text-[#0F172A]">Exportable Review Packets:</strong> Clean JSON and PDF snapshots
            students can bring to counselor check-ins without AI essay grading.
          </li>
        </ul>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { id: 'counselor', name: 'Single Counselor', price: '$149/yr', desc: 'Individual counselor workshops & prep.' },
          {
            id: 'department',
            name: 'School Department',
            price: `$${Math.max(499, seatCount * 3)}/yr`,
            desc: 'Full counseling team & cohort rollout.',
          },
          {
            id: 'iec',
            name: 'Independent Consultant',
            price: '$299/yr',
            desc: 'Client rehearsal & packet workflows.',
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
          Submitting opens your mail client addressed to <strong className="text-[#0F172A]">crazyhouse806@gmail.com</strong> with your license request details.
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
          Send License Request to crazyhouse806@gmail.com
        </button>
        {submitted && (
          <p className="mt-3 text-xs font-semibold text-emerald-700">
            Prepared license request to crazyhouse806@gmail.com for {schoolName || 'your school'} (${estimatedAnnualPrice}/yr).
          </p>
        )}
      </form>
    </div>
  );
}
