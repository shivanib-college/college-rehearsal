import type { Metadata } from 'next';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'DressRehearsal — College Application Practice for Grades 9–12',
  description:
    'Free college application rehearsal for students in grades 9–12, plus licensing for school counselors. Practice Core GPA, 150-character activities, essays, and any U.S. college with zero AI grading.',
  openGraph: {
    title: 'DressRehearsal — College Application Practice for Grades 9–12',
    description:
      'Rehearse college applications before senior year. Free for students in grades 9–12; school & counselor licenses available.',
    url: 'https://college-rehearsal.vercel.app',
    siteName: 'DressRehearsal',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${jakarta.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased bg-[#FAF7F2] text-[#0F172A] selection:bg-[#1E3A8A]/15 selection:text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
