export type YearKey = 'year1' | 'year2' | 'year3' | 'year4';
export type DeptKey = 'general' | 'mis' | 'marketing' | 'edu' | 'mgmt' | 'econ';

export interface ExamEntry {
  id: string;
  year: string;
  yearKey: YearKey;
  deptKeys: DeptKey[];
  day: string;
  date: string;
  isoDate: string;
  timeFrom: string;
  timeTo: string;
  timeLabel: string;
  courseName: string;
  audienceText: string;
  periodOverrideNote?: string;
  sourceDateRaw?: string;
}

export interface SeatAllocation {
  id: string;
  year: string;
  yearKey: YearKey;
  department: string;
  deptKey: DeptKey;
  enrollmentStatus: string;
  periodLabel: string;
  fromSeat: number;
  toSeat: number;
  count: number;
  sectionNo: number;
  committeeNo: number;
  committeeLabel: string;
  location: string;
  note?: string;
}

export interface BacklogBlock {
  year: string;
  yearKey: YearKey;
  label: string;
  departments: string[];
  sectionFrom: number;
  sectionTo: number;
  committeeRange: string;
  locationSummary: string;
  periodLabel: string;
}

export interface ReviewNote {
  source: string;
  issue: string;
  detail: string;
}

export type StudentNameStatus =
  | 'confirmed'
  | 'corrected'
  | 'needs_review'
  | 'unresolved'
  | 'seat_unresolved'
  | 'unreadable_seat'
  | 'not_in_site';

export interface StudentRecord {
  name: string;
  code: string;
  status: string;
}

export interface LookupResult {
  seatNo: number;
  studentName?: string;
  studentNameStatus?: StudentNameStatus;
  isGroupBacklog?: boolean;
  sectionRangeLabel?: string;
  year: string;
  yearKey: YearKey;
  department: string;
  deptKey: DeptKey;
  enrollmentStatus: string;
  committeeNo: number;
  committeeLabel: string;
  sectionNo: number;
  location: string;
  periodLabel: string;
  allocationNote?: string;
  academicYear: string;
  semester: string;
  exams: ExamEntry[];
}

export interface AdminOverview {
  meta: {
    project: string;
    institute: string;
    academicYear: string;
    semester: string;
    sources: { year: string; fileId: string; url: string; pages: number }[];
    totalMappedSeats: number;
    totalAllocations: number;
    totalExams: number;
  };
  yearStats: {
    yearKey: YearKey;
    year: string;
    seats: number;
    allocationsCount: number;
    examsCount: number;
    paused: boolean;
  }[];
  pausedYears: string[];
  exams: ExamEntry[];
  allocations: SeatAllocation[];
  backlogBlocks: BacklogBlock[];
  reviewNotes: ReviewNote[];
}
