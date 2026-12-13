export type GradeLevel = '9th' | '10th' | '11th' | '12th';

export interface CollegeProfile {
  id: string;
  name: string;
  location: string;
  platform: 'Common App' | 'Coalition / Common App' | 'UC Application' | 'Institutional Portal';
  testPolicy: 'Test-Required (ACT/SAT)' | 'Test-Optional' | 'Test-Blind';
  usesSrar: boolean;
  recalculatesCoreGpa: boolean;
  supplementPrompt: string;
  supplementWordLimit: number;
  tips: string[];
}

export interface Course {
  id: string;
  name: string;
  subject: 'English' | 'Math' | 'Science' | 'Social Studies' | 'Foreign Language' | 'Elective';
  level: 'Regular' | 'Honors' | 'AP/IB/Dual Enrollment';
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface Activity {
  id: string;
  role: string;
  organization: string;
  description: string;
  hoursPerWeek: number;
  weeksPerYear: number;
  activeVerbChecked: boolean;
  impactMetricChecked: boolean;
  outsiderClearChecked: boolean;
}

export interface Honor {
  id: string;
  title: string;
  gradeLevel: string;
  level: 'School' | 'State/Regional' | 'National' | 'International';
}

export interface RehearsalState {
  snapshotLabel: string;
  currentGrade: GradeLevel;
  selectedCollegeId: string;
  customCollege: CollegeProfile | null;
  courses: Course[];
  activities: Activity[];
  honors: Honor[];
  personalEssay: string;
  supplementEssay: string;
  checklist: Record<string, boolean>;
}
