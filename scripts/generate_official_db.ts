import fs from 'fs';
import path from 'path';

export interface CommitteeRoom {
  sectionNo: number;
  committeeNo: number;
  committeeLabel: string;
  location: string;
  capacity: number;
}

export interface SeatAllocation {
  id: string;
  year: string;
  yearKey: 'year1' | 'year2' | 'year3' | 'year4';
  department: string;
  deptKey: 'general' | 'mis' | 'marketing' | 'edu' | 'mgmt' | 'econ';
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
  yearKey: 'year1' | 'year2' | 'year3' | 'year4';
  label: string;
  departments: string[];
  sectionFrom: number;
  sectionTo: number;
  committeeRange: string;
  locationSummary: string;
  periodLabel: string;
}

export interface ExamEntry {
  id: string;
  year: string;
  yearKey: 'year1' | 'year2' | 'year3' | 'year4';
  deptKeys: ('general' | 'mis' | 'marketing' | 'edu' | 'mgmt' | 'econ')[];
  day: string;
  date: string;       // Display DD-MM-YYYY
  isoDate: string;    // Sortable YYYY-MM-DD
  timeFrom: string;
  timeTo: string;
  timeLabel: string;
  courseName: string;
  audienceText: string;
  periodOverrideNote?: string;
  sourceDateRaw?: string;
}

export interface ReviewNote {
  source: string;
  issue: string;
  detail: string;
}

export interface OfficialDatabase {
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
  rooms: CommitteeRoom[];
  allocations: SeatAllocation[];
  backlogBlocks: BacklogBlock[];
  exams: ExamEntry[];
  reviewNotes: ReviewNote[];
  adminPassword: string;
  pausedYears: string[];
}

// 107 identical rooms across all 9 official committee distribution maps
const ROOMS: CommitteeRoom[] = [
  // لجنة (1)
  { sectionNo: 1, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'مدرج ( 1 ) ايمن امامي', capacity: 33 },
  { sectionNo: 2, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'مدرج ( 1 ) ايمن خلفي', capacity: 33 },
  { sectionNo: 3, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'مدرج ( 1 ) وسط امامي', capacity: 32 },
  { sectionNo: 4, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'مدرج ( 1 ) وسط خلفي', capacity: 32 },
  { sectionNo: 5, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'مدرج ( 1 ) ايسر امامي', capacity: 33 },
  { sectionNo: 6, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'مدرج ( 1 ) ايسر خلفي', capacity: 33 },
  { sectionNo: 7, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'مدرج ( 1 ) مسرح', capacity: 25 },
  { sectionNo: 8, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 7', capacity: 40 },
  { sectionNo: 9, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 5 بحثية', capacity: 32 },
  { sectionNo: 10, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 6 بحثية', capacity: 32 },
  { sectionNo: 11, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 7 بحثية', capacity: 25 },
  { sectionNo: 12, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 8 بحثية', capacity: 25 },
  { sectionNo: 13, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 9 بحثية', capacity: 25 },
  { sectionNo: 14, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 10 بحثية', capacity: 25 },
  { sectionNo: 15, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 9', capacity: 25 },
  { sectionNo: 16, committeeNo: 1, committeeLabel: 'لجنة (1)', location: 'قاعة 9', capacity: 40 },
  // لجنة (2)
  { sectionNo: 17, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'مدرج ( 2 ) ايمن امامي', capacity: 33 },
  { sectionNo: 18, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'مدرج ( 2 ) ايمن خلفي', capacity: 33 },
  { sectionNo: 19, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'مدرج ( 2 ) وسط امامي', capacity: 32 },
  { sectionNo: 20, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'مدرج ( 2 ) وسط خلفي', capacity: 32 },
  { sectionNo: 21, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'مدرج ( 2 ) ايسر امامي', capacity: 33 },
  { sectionNo: 22, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'مدرج ( 2 ) ايسر خلفي', capacity: 33 },
  { sectionNo: 23, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'مدرج ( 2 ) مسرح', capacity: 25 },
  { sectionNo: 24, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'قاعة 8', capacity: 40 },
  { sectionNo: 25, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'قاعة (1) حاسب', capacity: 35 },
  { sectionNo: 26, committeeNo: 2, committeeLabel: 'لجنة (2)', location: 'قاعة (2) حاسب', capacity: 25 },
  // لجنة (3)
  { sectionNo: 27, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'بلكون مدرج (1) ايمن', capacity: 30 },
  { sectionNo: 28, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'بلكون مدرج (1) وسط', capacity: 30 },
  { sectionNo: 29, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'بلكون مدرج (1) ايسر', capacity: 30 },
  { sectionNo: 30, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'مدرج (3) قسم 1', capacity: 23 },
  { sectionNo: 31, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'مدرج (3) قسم 2', capacity: 23 },
  { sectionNo: 32, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'مدرج (3) قسم 3', capacity: 23 },
  { sectionNo: 33, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'مدرج (3) قسم 4', capacity: 23 },
  { sectionNo: 34, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'بلكون مدرج (2) ايمن', capacity: 30 },
  { sectionNo: 35, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'بلكون مدرج (2) وسط', capacity: 30 },
  { sectionNo: 36, committeeNo: 3, committeeLabel: 'لجنة (3)', location: 'بلكون مدرج (2) ايسر', capacity: 30 },
  // لجنة (4)
  { sectionNo: 37, committeeNo: 4, committeeLabel: 'لجنة (4)', location: 'مدرج (4) امامي', capacity: 31 },
  { sectionNo: 38, committeeNo: 4, committeeLabel: 'لجنة (4)', location: 'مدرج (4) خلفي', capacity: 33 },
  { sectionNo: 39, committeeNo: 4, committeeLabel: 'لجنة (4)', location: 'قاعة (3) حاسب 1', capacity: 26 },
  { sectionNo: 40, committeeNo: 4, committeeLabel: 'لجنة (4)', location: 'قاعة (3) حاسب 2', capacity: 26 },
  { sectionNo: 41, committeeNo: 4, committeeLabel: 'لجنة (4)', location: 'قاعة (4) حاسب 1', capacity: 26 },
  { sectionNo: 42, committeeNo: 4, committeeLabel: 'لجنة (4)', location: 'قاعة (4) حاسب 2', capacity: 26 },
  // لجنة (5)
  { sectionNo: 43, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (1) ايمن', capacity: 40 },
  { sectionNo: 44, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (1) ايسر', capacity: 35 },
  { sectionNo: 45, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (2) ايمن', capacity: 40 },
  { sectionNo: 46, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (2) ايسر', capacity: 35 },
  { sectionNo: 47, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (3) ايمن', capacity: 45 },
  { sectionNo: 48, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (3) ايسر', capacity: 45 },
  { sectionNo: 49, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (4) ايمن', capacity: 45 },
  { sectionNo: 50, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'معمل (4) ايسر', capacity: 45 },
  { sectionNo: 51, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'مدرج (5) ايمن', capacity: 37 },
  { sectionNo: 52, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'مدرج (5) وسط', capacity: 34 },
  { sectionNo: 53, committeeNo: 5, committeeLabel: 'لجنة (5)', location: 'مدرج (5) ايسر', capacity: 35 },
  // لجنة (6): 54..71
  ...Array.from({ length: 18 }, (_, i) => ({
    sectionNo: 54 + i,
    committeeNo: 6,
    committeeLabel: 'لجنة (6)',
    location: 'خيمة (1) لجنة 6',
    capacity: 40,
  })),
  // لجنة (7): 72..89
  ...Array.from({ length: 18 }, (_, i) => ({
    sectionNo: 72 + i,
    committeeNo: 7,
    committeeLabel: 'لجنة (7)',
    location: 'خيمة (2) لجنة 7',
    capacity: 40,
  })),
  // لجنة (8): 90..107
  ...Array.from({ length: 18 }, (_, i) => ({
    sectionNo: 90 + i,
    committeeNo: 8,
    committeeLabel: 'لجنة (8)',
    location: 'خيمة (3) لجنة 8',
    capacity: 40,
  })),
];

function getRoom(sectionNo: number): CommitteeRoom {
  const room = ROOMS.find(r => r.sectionNo === sectionNo);
  if (!room) throw new Error(`Unknown section ${sectionNo}`);
  return room;
}

const allocations: SeatAllocation[] = [];

function addRange(params: {
  year: string;
  yearKey: 'year1' | 'year2' | 'year3' | 'year4';
  department: string;
  deptKey: 'general' | 'mis' | 'marketing' | 'edu' | 'mgmt' | 'econ';
  enrollmentStatus: string;
  periodLabel: string;
  startSeat: number;
  startSection: number;
  endSection: number;
  lastSectionCount?: number;
  overrideRow?: { sectionNo: number; from: number; to: number; count: number; note?: string };
}) {
  let cursor = params.startSeat;
  for (let sec = params.startSection; sec <= params.endSection; sec++) {
    const room = getRoom(sec);
    let from = cursor;
    let count = sec === params.endSection && params.lastSectionCount !== undefined
      ? params.lastSectionCount
      : room.capacity;
    let to = from + count - 1;
    let note: string | undefined;

    if (params.overrideRow && sec === params.overrideRow.sectionNo) {
      from = params.overrideRow.from;
      to = params.overrideRow.to;
      count = params.overrideRow.count;
      note = params.overrideRow.note;
      cursor = to + 1;
    } else {
      cursor = to + 1;
    }

    allocations.push({
      id: `${params.yearKey}-${params.deptKey}-${sec}`,
      year: params.year,
      yearKey: params.yearKey,
      department: params.department,
      deptKey: params.deptKey,
      enrollmentStatus: params.enrollmentStatus,
      periodLabel: params.periodLabel,
      fromSeat: from,
      toSeat: to,
      count,
      sectionNo: sec,
      committeeNo: room.committeeNo,
      committeeLabel: room.committeeLabel,
      location: room.location,
      note,
    });
  }
}

// ======================================================
// YEAR 1 (الفرقة الأولى)
// ======================================================
addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة عامة',
  deptKey: 'general',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الأولى (09:30 صباحاً إلى 11:00 صباحاً)',
  startSeat: 37001,
  startSection: 1,
  endSection: 96,
});
addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة عامة',
  deptKey: 'general',
  enrollmentStatus: 'فرصة واحدة',
  periodLabel: 'الفترة الأولى (09:30 صباحاً إلى 11:00 صباحاً)',
  startSeat: 41001,
  startSection: 97,
  endSection: 106,
  lastSectionCount: 3,
  overrideRow: { sectionNo: 97, from: 41001, to: 41017, count: 17 },
});
// Wait - verify section 98..105 capacity (40 each) after overrideRow S97!
// We'll double check last seat === 41340 right below!

addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة نظم معلومات',
  deptKey: 'mis',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 32001,
  startSection: 1,
  endSection: 10,
  lastSectionCount: 27,
});
addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة نظم معلومات',
  deptKey: 'mis',
  enrollmentStatus: 'فرصة واحدة',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 32401,
  startSection: 11,
  endSection: 12,
});
addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة تسويق دولي',
  deptKey: 'marketing',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 33001,
  startSection: 17,
  endSection: 25,
});
addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة تسويق دولي',
  deptKey: 'marketing',
  enrollmentStatus: 'فرصة واحدة',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 33401,
  startSection: 26,
  endSection: 26,
});
// تربوي مستجد: S37..S87 (with literal PDF note on S85: 35845..35885 while printed count=40)
addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة تربوي',
  deptKey: 'edu',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 34001,
  startSection: 37,
  endSection: 87,
  overrideRow: {
    sectionNo: 85,
    from: 35845,
    to: 35885,
    count: 40,
    note: 'في ملف الفرقة الأولى الأصلي (صفحة 3، قسم 85): المدى المطبوع 35845–35885 (41 رقماً شاملاً الحدين) بينما خانة العدد المطبوعة 40.',
  },
});
addRange({
  year: 'الفرقة الأولى',
  yearKey: 'year1',
  department: 'شعبة تربوي',
  deptKey: 'edu',
  enrollmentStatus: 'فرصة واحدة',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 36501,
  startSection: 88,
  endSection: 92,
});

// ======================================================
// YEAR 2 (الفرقة الثانية)
// ======================================================
addRange({
  year: 'الفرقة الثانية',
  yearKey: 'year2',
  department: 'شعبة عامة',
  deptKey: 'general',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الأولى (09:30 صباحاً إلى 11:00 صباحاً)',
  startSeat: 28001,
  startSection: 1,
  endSection: 95,
  lastSectionCount: 7,
});
addRange({
  year: 'الفرقة الثانية',
  yearKey: 'year2',
  department: 'شعبة نظم معلومات',
  deptKey: 'mis',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 24001,
  startSection: 1,
  endSection: 9,
  lastSectionCount: 31,
});
addRange({
  year: 'الفرقة الثانية',
  yearKey: 'year2',
  department: 'شعبة تسويق دولي',
  deptKey: 'marketing',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 25001,
  startSection: 17,
  endSection: 23,
  lastSectionCount: 1,
});
addRange({
  year: 'الفرقة الثانية',
  yearKey: 'year2',
  department: 'شعبة تربوي',
  deptKey: 'edu',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 26001,
  startSection: 27,
  endSection: 74,
  lastSectionCount: 8,
});

// ======================================================
// YEAR 3 (الفرقة الثالثة)
// ======================================================
addRange({
  year: 'الفرقة الثالثة',
  yearKey: 'year3',
  department: 'شعبة نظم معلومات',
  deptKey: 'mis',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  startSeat: 14001,
  startSection: 1,
  endSection: 13,
  lastSectionCount: 10,
});
addRange({
  year: 'الفرقة الثالثة',
  yearKey: 'year3',
  department: 'شعبة تسويق دولي',
  deptKey: 'marketing',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  startSeat: 15001,
  startSection: 17,
  endSection: 23,
  lastSectionCount: 15,
});
addRange({
  year: 'الفرقة الثالثة',
  yearKey: 'year3',
  department: 'شعبة إدارة مشروعات',
  deptKey: 'mgmt',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  startSeat: 18001,
  startSection: 27,
  endSection: 74,
});
addRange({
  year: 'الفرقة الثالثة',
  yearKey: 'year3',
  department: 'شعبة تربوي',
  deptKey: 'edu',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  startSeat: 16001,
  startSection: 1,
  endSection: 47,
  lastSectionCount: 30,
});
addRange({
  year: 'الفرقة الثالثة',
  yearKey: 'year3',
  department: 'شعبة اقتصاد زراعي',
  deptKey: 'econ',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  startSeat: 21001,
  startSection: 54,
  endSection: 97,
  lastSectionCount: 9,
});

// ======================================================
// YEAR 4 (الفرقة الرابعة)
// ======================================================
addRange({
  year: 'الفرقة الرابعة',
  yearKey: 'year4',
  department: 'شعبة تربوي',
  deptKey: 'edu',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الأولى (09:30 صباحاً إلى 11:00 صباحاً)',
  startSeat: 5001,
  startSection: 1,
  endSection: 48,
  lastSectionCount: 39,
});
addRange({
  year: 'الفرقة الرابعة',
  yearKey: 'year4',
  department: 'شعبة إدارة مشروعات',
  deptKey: 'mgmt',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الأولى (09:30 صباحاً إلى 11:00 صباحاً)',
  startSeat: 8001,
  startSection: 54,
  endSection: 98,
  lastSectionCount: 32,
});
addRange({
  year: 'الفرقة الرابعة',
  yearKey: 'year4',
  department: 'شعبة تسويق دولي',
  deptKey: 'marketing',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 3001,
  startSection: 1,
  endSection: 35,
  lastSectionCount: 23,
});
addRange({
  year: 'الفرقة الرابعة',
  yearKey: 'year4',
  department: 'شعبة اقتصاد زراعي',
  deptKey: 'econ',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  startSeat: 11001,
  startSection: 37,
  endSection: 83,
  lastSectionCount: 9,
});
addRange({
  year: 'الفرقة الرابعة',
  yearKey: 'year4',
  department: 'شعبة نظم معلومات',
  deptKey: 'mis',
  enrollmentStatus: 'مستجد',
  periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  startSeat: 1,
  startSection: 1,
  endSection: 48,
  lastSectionCount: 11,
});

// ======================================================
// VERIFY EVERY BOUNDARY & CHECK FOR OVERLAPS
// ======================================================
const expectedEndByGroup: { label: string; yearKey: string; deptKey: string; status: string; expectedEnd: number }[] = [
  { label: 'Y1 general مستجد', yearKey: 'year1', deptKey: 'general', status: 'مستجد', expectedEnd: 40407 },
  { label: 'Y1 general فرصة واحدة', yearKey: 'year1', deptKey: 'general', status: 'فرصة واحدة', expectedEnd: 41340 },
  { label: 'Y1 mis مستجد', yearKey: 'year1', deptKey: 'mis', status: 'مستجد', expectedEnd: 32320 },
  { label: 'Y1 mis فرصة واحدة', yearKey: 'year1', deptKey: 'mis', status: 'فرصة واحدة', expectedEnd: 32450 },
  { label: 'Y1 marketing مستجد', yearKey: 'year1', deptKey: 'marketing', status: 'مستجد', expectedEnd: 33296 },
  { label: 'Y1 marketing فرصة واحدة', yearKey: 'year1', deptKey: 'marketing', status: 'فرصة واحدة', expectedEnd: 33425 },
  { label: 'Y1 edu مستجد', yearKey: 'year1', deptKey: 'edu', status: 'مستجد', expectedEnd: 35965 },
  { label: 'Y1 edu فرصة واحدة', yearKey: 'year1', deptKey: 'edu', status: 'فرصة واحدة', expectedEnd: 36700 },
  { label: 'Y2 general مستجد', yearKey: 'year2', deptKey: 'general', status: 'مستجد', expectedEnd: 31334 },
  { label: 'Y2 mis مستجد', yearKey: 'year2', deptKey: 'mis', status: 'مستجد', expectedEnd: 24292 },
  { label: 'Y2 marketing مستجد', yearKey: 'year2', deptKey: 'marketing', status: 'مستجد', expectedEnd: 25197 },
  { label: 'Y2 edu مستجد', yearKey: 'year2', deptKey: 'edu', status: 'مستجد', expectedEnd: 27684 },
  { label: 'Y3 mis مستجد', yearKey: 'year3', deptKey: 'mis', status: 'مستجد', expectedEnd: 14385 },
  { label: 'Y3 marketing مستجد', yearKey: 'year3', deptKey: 'marketing', status: 'مستجد', expectedEnd: 15211 },
  { label: 'Y3 mgmt مستجد', yearKey: 'year3', deptKey: 'mgmt', status: 'مستجد', expectedEnd: 19716 },
  { label: 'Y3 edu مستجد', yearKey: 'year3', deptKey: 'edu', status: 'مستجد', expectedEnd: 17431 },
  { label: 'Y3 econ مستجد', yearKey: 'year3', deptKey: 'econ', status: 'مستجد', expectedEnd: 22729 },
  { label: 'Y4 edu مستجد', yearKey: 'year4', deptKey: 'edu', status: 'مستجد', expectedEnd: 6485 },
  { label: 'Y4 mgmt مستجد', yearKey: 'year4', deptKey: 'mgmt', status: 'مستجد', expectedEnd: 9792 },
  { label: 'Y4 marketing مستجد', yearKey: 'year4', deptKey: 'marketing', status: 'مستجد', expectedEnd: 4046 },
  { label: 'Y4 econ مستجد', yearKey: 'year4', deptKey: 'econ', status: 'مستجد', expectedEnd: 12773 },
  { label: 'Y4 mis مستجد', yearKey: 'year4', deptKey: 'mis', status: 'مستجد', expectedEnd: 1457 },
];

for (const check of expectedEndByGroup) {
  const rows = allocations.filter(
    a => a.yearKey === check.yearKey && a.deptKey === check.deptKey && a.enrollmentStatus === check.status
  );
  const maxTo = Math.max(...rows.map(r => r.toSeat));
  if (maxTo !== check.expectedEnd) {
    throw new Error(`CHECK FAILED for ${check.label}: got ${maxTo}, expected ${check.expectedEnd}`);
  }
}

// Verify zero overlaps across ALL seat allocations globally
const sorted = [...allocations].sort((a, b) => a.fromSeat - b.fromSeat);
for (let i = 1; i < sorted.length; i++) {
  if (sorted[i].fromSeat <= sorted[i - 1].toSeat) {
    throw new Error(
      `OVERLAP DETECTED between ${sorted[i - 1].id} (${sorted[i - 1].fromSeat}-${sorted[i - 1].toSeat}) and ${sorted[i].id} (${sorted[i].fromSeat}-${sorted[i].toSeat})`
    );
  }
}

const totalMappedSeats = allocations.reduce((sum, a) => sum + (a.toSeat - a.fromSeat + 1), 0);

// ======================================================
// BACKLOG / REPEATERS BLOCKS (without individual seat numbers in PDFs)
// ======================================================
const backlogBlocks: BacklogBlock[] = [
  {
    year: 'الفرقة الأولى',
    yearKey: 'year1',
    label: 'الباقون للإعادة والتخلفات (نظم - تسويق - تربوي)',
    departments: ['شعبة نظم معلومات', 'شعبة تسويق دولي', 'شعبة تربوي'],
    sectionFrom: 27,
    sectionTo: 36,
    committeeRange: 'لجنة (3)',
    locationSummary: 'بلكون مدرج (1) يمين/وسط/يسار، مدرج (3) أقسام 1–4، بلكون مدرج (2) يمين/وسط/يسار',
    periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  },
  {
    year: 'الفرقة الأولى',
    yearKey: 'year1',
    label: 'الباقون للإعادة والتخلفات شعبة عامة (اقتصاد - إدارة)',
    departments: ['شعبة عامة'],
    sectionFrom: 93,
    sectionTo: 107,
    committeeRange: 'لجنة (8)',
    locationSummary: 'خيمة (3) لجنة 8 (أقسام 93 إلى 107)',
    periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  },
  {
    year: 'الفرقة الثانية',
    yearKey: 'year2',
    label: 'الباقون للإعادة والتخلفات جميع الشعب',
    departments: ['شعبة عامة', 'شعبة نظم معلومات', 'شعبة تسويق دولي', 'شعبة تربوي'],
    sectionFrom: 90,
    sectionTo: 107,
    committeeRange: 'لجنة (8)',
    locationSummary: 'خيمة (3) لجنة 8 (أقسام 90 إلى 107)',
    periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  },
  {
    year: 'الفرقة الثالثة',
    yearKey: 'year3',
    label: 'الباقون للإعادة والتخلفات (نظم - تسويق - إدارة)',
    departments: ['شعبة نظم معلومات', 'شعبة تسويق دولي', 'شعبة إدارة مشروعات'],
    sectionFrom: 90,
    sectionTo: 107,
    committeeRange: 'لجنة (8)',
    locationSummary: 'خيمة (3) لجنة 8 (أقسام 90 إلى 107)',
    periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  },
  {
    year: 'الفرقة الثالثة',
    yearKey: 'year3',
    label: 'الباقون للإعادة والتخلفات شعبة تربوي',
    departments: ['شعبة تربوي'],
    sectionFrom: 48,
    sectionTo: 53,
    committeeRange: 'لجنة (5)',
    locationSummary: 'معمل (3) ايسر، معمل (4) ايمن/ايسر، مدرج (5) ايمن/وسط/ايسر',
    periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  },
  {
    year: 'الفرقة الثالثة',
    yearKey: 'year3',
    label: 'الباقون للإعادة والتخلفات شعبة اقتصاد',
    departments: ['شعبة اقتصاد زراعي'],
    sectionFrom: 98,
    sectionTo: 107,
    committeeRange: 'لجنة (8)',
    locationSummary: 'خيمة (3) لجنة 8 (أقسام 98 إلى 107)',
    periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  },
  {
    year: 'الفرقة الرابعة',
    yearKey: 'year4',
    label: 'الباقون للإعادة شعبة تربوي',
    departments: ['شعبة تربوي'],
    sectionFrom: 51,
    sectionTo: 53,
    committeeRange: 'لجنة (5)',
    locationSummary: 'مدرج (5) ايمن / وسط / ايسر',
    periodLabel: 'الفترة الأولى (09:30 صباحاً إلى 11:00 صباحاً)',
  },
  {
    year: 'الفرقة الرابعة',
    yearKey: 'year4',
    label: 'الباقون للإعادة شعبة إدارة مشروعات',
    departments: ['شعبة إدارة مشروعات'],
    sectionFrom: 100,
    sectionTo: 102,
    committeeRange: 'لجنة (8)',
    locationSummary: 'خيمة (3) لجنة 8 (أقسام 100 إلى 102)',
    periodLabel: 'الفترة الأولى (09:30 صباحاً إلى 11:00 صباحاً)',
  },
  {
    year: 'الفرقة الرابعة',
    yearKey: 'year4',
    label: 'الباقون للإعادة شعبة اقتصاد',
    departments: ['شعبة اقتصاد زراعي'],
    sectionFrom: 85,
    sectionTo: 87,
    committeeRange: 'لجنة (7)',
    locationSummary: 'خيمة (2) لجنة 7 (أقسام 85 إلى 87)',
    periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  },
  {
    year: 'الفرقة الرابعة',
    yearKey: 'year4',
    label: 'الباقون للإعادة شعبة تسويق',
    departments: ['شعبة تسويق دولي'],
    sectionFrom: 88,
    sectionTo: 89,
    committeeRange: 'لجنة (7)',
    locationSummary: 'خيمة (2) لجنة 7 (أقسام 88 إلى 89)',
    periodLabel: 'الفترة الثانية (11:30 صباحاً إلى 01:00 مساءً)',
  },
  {
    year: 'الفرقة الرابعة',
    yearKey: 'year4',
    label: 'الباقون للإعادة شعبة نظم',
    departments: ['شعبة نظم معلومات'],
    sectionFrom: 49,
    sectionTo: 50,
    committeeRange: 'لجنة (5)',
    locationSummary: 'معمل (4) ايمن / ايسر',
    periodLabel: 'الفترة الثالثة (01:30 مساءً إلى 03:00 مساءً)',
  },
];

// ======================================================
// OFFICIAL EXAM SCHEDULES (VERBATIM FROM PAGE 1 OF EACH PDF)
// ======================================================
const exams: ExamEntry[] = [
  // ---- الفرقة الأولى ----
  {
    id: 'y1-1', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['general'],
    day: 'الإثنين', date: '28-12-2026', isoDate: '2026-12-28',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'تاريخ فكر اقتصادي',
    audienceText: 'شعبة عامة (مستجد - فرصة واحدة)',
  },
  {
    id: 'y1-2', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'الإثنين', date: '28-12-2026', isoDate: '2026-12-28',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'تاريخ فكر اقتصادي',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - فرصة واحدة - باقون وتخلفات جميع الشعب',
  },
  {
    id: 'y1-3', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['general'],
    day: 'الخميس', date: '31-12-2026', isoDate: '2026-12-31',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'حيوان زراعي',
    audienceText: 'شعبة عامة (مستجد - فرصة واحدة)',
    sourceDateRaw: '31-122026',
  },
  {
    id: 'y1-4', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'الخميس', date: '31-12-2026', isoDate: '2026-12-31',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'حيوان زراعي',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - فرصة واحدة - باقون وتخلفات جميع الشعب',
    sourceDateRaw: '31-122026',
  },
  {
    id: 'y1-5', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['general'],
    day: 'الإثنين', date: '4-1-2027', isoDate: '2027-01-04',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'كيمياء غير عضوية',
    audienceText: 'شعبة عامة (مستجد - فرصة واحدة)',
  },
  {
    id: 'y1-6', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'الإثنين', date: '4-1-2027', isoDate: '2027-01-04',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'كيمياء غير عضوية',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - فرصة واحدة - باقون وتخلفات جميع الشعب',
  },
  {
    id: 'y1-7', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['general'],
    day: 'السبت', date: '9-1-2027', isoDate: '2027-01-09',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'رياضة',
    audienceText: 'شعبة عامة (مستجد - فرصة واحدة)',
  },
  {
    id: 'y1-8', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'السبت', date: '9-1-2027', isoDate: '2027-01-09',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'رياضة',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - فرصة واحدة - باقون وتخلفات جميع الشعب',
  },
  {
    id: 'y1-9', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['general'],
    day: 'الثلاثاء', date: '12-1-2027', isoDate: '2027-01-12',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'مبادئ اجتماع ومجتمع ريفي',
    audienceText: 'شعبة عامة (مستجد - فرصة واحدة)',
  },
  {
    id: 'y1-10', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['mis'],
    day: 'الثلاثاء', date: '12-1-2027', isoDate: '2027-01-12',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'أساسيات نظم معلومات',
    audienceText: 'شعبة نظم معلومات (مستجد وفرصة واحدة وباقون وتخلفات)',
  },
  {
    id: 'y1-11', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['marketing'],
    day: 'الثلاثاء', date: '12-1-2027', isoDate: '2027-01-12',
    timeFrom: '11.30', timeTo: '1.30', timeLabel: '11:30 صباحاً – 01:30 مساءً',
    courseName: 'مبادئ اجتماع ومجتمع ريفي',
    audienceText: 'شعبة تسويق دولي (مستجد وفرصة واحدة وباقون وتخلفات + عامة باقون وتخلفات)',
  },
  {
    id: 'y1-12', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['edu'],
    day: 'الثلاثاء', date: '12-1-2027', isoDate: '2027-01-12',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'أصول نظريات التربية',
    audienceText: 'شعبة تربوي (مستجد وفرصة واحدة وباقون وتخلفات)',
  },
  {
    id: 'y1-13', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['general'],
    day: 'السبت', date: '16-1-2027', isoDate: '2027-01-16',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'نبات مورفولوجي وتشريح',
    audienceText: 'شعبة عامة (مستجد - فرصة واحدة)',
    periodOverrideNote: 'تنبيه: في هذا اليوم فقط تم تبديل موعد شعبة عامة إلى الفترة الثانية (11:30–01:00 مساءً).',
  },
  {
    id: 'y1-14', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'السبت', date: '16-1-2027', isoDate: '2027-01-16',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'نبات مورفولوجي وتشريح',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - فرصة واحدة - باقون وتخلفات جميع الشعب',
    periodOverrideNote: 'تنبيه: في هذا اليوم فقط تم تبديل موعد هذه الشعب إلى الفترة الأولى (09:30–11:00 صباحاً).',
  },
  {
    id: 'y1-15', year: 'الفرقة الأولى', yearKey: 'year1', deptKeys: ['mis'],
    day: 'الأربعاء', date: '20-1-2027', isoDate: '2027-01-20',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'مقدمة في الحاسب الآلي',
    audienceText: 'شعبة نظم معلومات (مستجد وفرصة واحدة وباقون وتخلفات)',
  },

  // ---- الفرقة الثانية ----
  {
    id: 'y2-1', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['general'],
    day: 'الأحد', date: '27-12-2026', isoDate: '2026-12-27',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'أساسيات ميكروبيولوجي',
    audienceText: 'شعبة عامة مستجد',
  },
  {
    id: 'y2-2', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'الأحد', date: '27-12-2026', isoDate: '2026-12-27',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'أساسيات ميكروبيولوجي',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - باقون وتخلفات جميع الشعب',
  },
  {
    id: 'y2-3', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['general'],
    day: 'الأربعاء', date: '30-12-2026', isoDate: '2026-12-30',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'أساسيات بساتين',
    audienceText: 'شعبة عامة مستجد',
  },
  {
    id: 'y2-4', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'الأربعاء', date: '30-12-2026', isoDate: '2026-12-30',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'أساسيات بساتين',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - باقون وتخلفات جميع الشعب',
  },
  {
    id: 'y2-5', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['general'],
    day: 'الأحد', date: '3-1-2027', isoDate: '2027-01-03',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'نبات فسيولوجي',
    audienceText: 'شعبة عامة مستجد',
  },
  {
    id: 'y2-6', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'الأحد', date: '3-1-2027', isoDate: '2027-01-03',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'نبات فسيولوجي',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - باقون وتخلفات جميع الشعب',
  },
  {
    id: 'y2-7', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['general'],
    day: 'الأربعاء', date: '6-1-2027', isoDate: '2027-01-06',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'نظرية اقتصادية (ب)',
    audienceText: 'شعبة عامة مستجد',
  },
  {
    id: 'y2-8', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['mis', 'marketing', 'edu'],
    day: 'الأربعاء', date: '6-1-2027', isoDate: '2027-01-06',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'نظرية اقتصادية (ب)',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - تربوي) مستجد - باقون وتخلفات جميع الشعب',
  },
  {
    id: 'y2-9', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['general'],
    day: 'الإثنين', date: '11-1-2027', isoDate: '2027-01-11',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'أساسيات تسويق',
    audienceText: 'شعبة عامة مستجد',
  },
  {
    id: 'y2-10', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['mis', 'edu'],
    day: 'الإثنين', date: '11-1-2027', isoDate: '2027-01-11',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'مبادئ اجتماع ومجتمع ريفي',
    audienceText: 'شعبتي (نظم معلومات - تربوي) مستجد وباقون وتخلفات',
  },
  {
    id: 'y2-11', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['marketing'],
    day: 'الإثنين', date: '11-1-2027', isoDate: '2027-01-11',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'أساسيات تسويق',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون وتخلفات + باقون وتخلفات عامة)',
  },
  {
    id: 'y2-12', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['general'],
    day: 'الخميس', date: '14-1-2027', isoDate: '2027-01-14',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'منظمات اقتصادية',
    audienceText: 'شعبة عامة مستجد',
  },
  {
    id: 'y2-13', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['mis'],
    day: 'الخميس', date: '14-1-2027', isoDate: '2027-01-14',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'تحليل معلوماتية زراعية',
    audienceText: 'شعبة نظم معلومات (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y2-14', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['marketing'],
    day: 'الخميس', date: '14-1-2027', isoDate: '2027-01-14',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'منظمات اقتصادية',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون وتخلفات + باقون وتخلفات عامة)',
  },
  {
    id: 'y2-15', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['edu'],
    day: 'الخميس', date: '14-1-2027', isoDate: '2027-01-14',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'تاريخ تربية ونظم تعليم',
    audienceText: 'شعبة تربوي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y2-16', year: 'الفرقة الثانية', yearKey: 'year2', deptKeys: ['mis'],
    day: 'الإثنين', date: '18-1-2027', isoDate: '2027-01-18',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'تحليل إحصائي (إحصاء 2)',
    audienceText: 'شعبة نظم معلومات (مستجد وباقون وتخلفات)',
  },

  // ---- الفرقة الثالثة ----
  {
    id: 'y3-1', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mis', 'marketing', 'mgmt'],
    day: 'الأحد', date: '27-12-2026', isoDate: '2026-12-27',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إنتاج حيواني',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - إدارة مشروعات) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-2', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['edu', 'econ'],
    day: 'الإثنين', date: '28-12-2026', isoDate: '2026-12-28',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إنتاج حيواني',
    audienceText: 'شعبتي (تربوي - اقتصاد زراعي) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-3', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mis', 'marketing', 'mgmt'],
    day: 'الأربعاء', date: '30-12-2026', isoDate: '2026-12-30',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إنتاج محاصيل',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - إدارة مشروعات) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-4', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['edu'],
    day: 'الخميس', date: '31-12-2026', isoDate: '2026-12-31',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'مناهج وطرق تدريس',
    audienceText: 'شعبة تربوي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-5', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['econ'],
    day: 'الخميس', date: '31-12-2026', isoDate: '2026-12-31',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إنتاج محاصيل',
    audienceText: 'شعبة اقتصاد زراعي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-6', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mis', 'marketing', 'mgmt'],
    day: 'الأحد', date: '3-1-2027', isoDate: '2027-01-03',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'تشريعات زراعية وتعاونية',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - إدارة مشروعات) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-7', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['edu', 'econ'],
    day: 'الإثنين', date: '4-1-2027', isoDate: '2027-01-04',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'تشريعات زراعية وتعاونية',
    audienceText: 'شعبتي (تربوي - اقتصاد زراعي) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-8', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mis', 'marketing', 'mgmt'],
    day: 'الأربعاء', date: '6-1-2027', isoDate: '2027-01-06',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إنتاج فاكهة',
    audienceText: 'شعب (نظم معلومات - تسويق دولي - إدارة مشروعات) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-9', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['edu', 'econ'],
    day: 'السبت', date: '9-1-2027', isoDate: '2027-01-09',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إنتاج فاكهة',
    audienceText: 'شعبتي (تربوي - اقتصاد زراعي) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-10', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mis'],
    day: 'الإثنين', date: '11-1-2027', isoDate: '2027-01-11',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'نظم معلومات زراعية (1)',
    audienceText: 'شعبة نظم المعلومات (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-11', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['marketing'],
    day: 'الإثنين', date: '11-1-2027', isoDate: '2027-01-11',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'سياسة تجارية',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-12', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mgmt'],
    day: 'الإثنين', date: '11-1-2027', isoDate: '2027-01-11',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'استصلاح أراضي',
    audienceText: 'شعبة إدارة مشروعات (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-13', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['edu', 'econ'],
    day: 'الثلاثاء', date: '12-1-2027', isoDate: '2027-01-12',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'أمراض نبات',
    audienceText: 'شعبتي (تربوي - اقتصاد زراعي) مستجد - باقون وتخلفات',
  },
  {
    id: 'y3-14', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mis', 'mgmt'],
    day: 'الخميس', date: '14-1-2027', isoDate: '2027-01-14',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'اقتصاديات موارد زراعية',
    audienceText: 'شعبتي (نظم معلومات - إدارة مشروعات) مستجد وباقون وتخلفات',
  },
  {
    id: 'y3-15', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['marketing'],
    day: 'الخميس', date: '14-1-2027', isoDate: '2027-01-14',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إحصاء (2)',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-16', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['edu'],
    day: 'السبت', date: '16-1-2027', isoDate: '2027-01-16',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'إنتاج دواجن',
    audienceText: 'شعبة تربوي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-17', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['econ'],
    day: 'السبت', date: '16-1-2027', isoDate: '2027-01-16',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'اقتصاديات موارد زراعية',
    audienceText: 'شعبة اقتصاد زراعي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-18', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mis'],
    day: 'الإثنين', date: '18-1-2027', isoDate: '2027-01-18',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'أساسيات قواعد بيانات',
    audienceText: 'شعبة نظم معلومات (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-19', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['marketing'],
    day: 'الإثنين', date: '18-1-2027', isoDate: '2027-01-18',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'البيئة المحلية',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-20', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['mgmt'],
    day: 'الإثنين', date: '18-1-2027', isoDate: '2027-01-18',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'مبادئ تنظيم وإدارة',
    audienceText: 'شعبة إدارة مشروعات (مستجد وباقون وتخلفات)',
  },
  {
    id: 'y3-21', year: 'الفرقة الثالثة', yearKey: 'year3', deptKeys: ['edu', 'econ'],
    day: 'الأربعاء', date: '20-1-2027', isoDate: '2027-01-20',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'تحليل أسعار',
    audienceText: 'شعبتي (تربوي - اقتصاد زراعي) مستجد - باقون وتخلفات',
  },

  // ---- الفرقة الرابعة ----
  {
    id: 'y4-1', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['edu', 'mgmt'],
    day: 'السبت', date: '26-12-2026', isoDate: '2026-12-26',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'نباتات زينة وطبية وعطرية',
    audienceText: 'شعبتي (تربوي - إدارة مشروعات) مستجد وباقون',
  },
  {
    id: 'y4-2', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['marketing', 'econ'],
    day: 'السبت', date: '26-12-2026', isoDate: '2026-12-26',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'نباتات زينة وطبية وعطرية',
    audienceText: 'شعبتي (تسويق دولي - اقتصاد زراعي) مستجد وباقون',
  },
  {
    id: 'y4-3', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mis'],
    day: 'السبت', date: '26-12-2026', isoDate: '2026-12-26',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'نباتات زينة وطبية وعطرية',
    audienceText: 'شعبة نظم المعلومات (مستجد وباقون)',
  },
  {
    id: 'y4-4', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['edu', 'mgmt'],
    day: 'الثلاثاء', date: '29-12-2026', isoDate: '2026-12-29',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'تخطيط اقتصادي',
    audienceText: 'شعبتي (تربوي - إدارة مشروعات) مستجد وباقون',
  },
  {
    id: 'y4-5', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['marketing'],
    day: 'الثلاثاء', date: '29-12-2026', isoDate: '2026-12-29',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'ترويج دولي',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون)',
  },
  {
    id: 'y4-6', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['econ'],
    day: 'الثلاثاء', date: '29-12-2026', isoDate: '2026-12-29',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'تخطيط اقتصادي',
    audienceText: 'شعبة اقتصاد زراعي (مستجد وباقون)',
  },
  {
    id: 'y4-7', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mis'],
    day: 'الثلاثاء', date: '29-12-2026', isoDate: '2026-12-29',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'تخطيط اقتصادي',
    audienceText: 'شعبة نظم المعلومات (مستجد وباقون)',
  },
  {
    id: 'y4-8', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['edu'],
    day: 'السبت', date: '2-1-2027', isoDate: '2027-01-02',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'تنمية ثروة سمكية',
    audienceText: 'شعبة تربوي (مستجد وباقون)',
  },
  {
    id: 'y4-9', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mgmt'],
    day: 'السبت', date: '2-1-2027', isoDate: '2027-01-02',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'محاسبة تكاليف',
    audienceText: 'شعبة إدارة مشروعات (مستجد وباقون)',
  },
  {
    id: 'y4-10', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['marketing', 'econ'],
    day: 'السبت', date: '2-1-2027', isoDate: '2027-01-02',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'محاسبة تكاليف',
    audienceText: 'شعبتي (تسويق دولي - اقتصاد زراعي) مستجد وباقون',
  },
  {
    id: 'y4-11', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mis'],
    day: 'السبت', date: '2-1-2027', isoDate: '2027-01-02',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'محاسبة تكاليف',
    audienceText: 'شعبة نظم المعلومات (مستجد وباقون)',
  },
  {
    id: 'y4-12', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['edu', 'mgmt'],
    day: 'الثلاثاء', date: '5-1-2027', isoDate: '2027-01-05',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'إدارة مياه ونظم ري',
    audienceText: 'شعبتي (تربوي - إدارة مشروعات) مستجد وباقون',
  },
  {
    id: 'y4-13', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['marketing'],
    day: 'الثلاثاء', date: '5-1-2027', isoDate: '2027-01-05',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'السياسة الاقتصادية',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون)',
  },
  {
    id: 'y4-14', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['econ'],
    day: 'الثلاثاء', date: '5-1-2027', isoDate: '2027-01-05',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'إدارة مياه ونظم ري',
    audienceText: 'شعبة اقتصاد زراعي (مستجد وباقون)',
  },
  {
    id: 'y4-15', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mis'],
    day: 'الثلاثاء', date: '5-1-2027', isoDate: '2027-01-05',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'النظم الخبيرة',
    audienceText: 'شعبة نظم المعلومات (مستجد وباقون)',
  },
  {
    id: 'y4-16', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['edu'],
    day: 'الأحد', date: '10-1-2027', isoDate: '2027-01-10',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'صحة نفسية',
    audienceText: 'شعبة تربوي (مستجد وباقون)',
  },
  {
    id: 'y4-17', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mgmt'],
    day: 'الأحد', date: '10-1-2027', isoDate: '2027-01-10',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'قيادة ريفية',
    audienceText: 'شعبة إدارة مشروعات (مستجد وباقون)',
  },
  {
    id: 'y4-18', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['marketing'],
    day: 'الأحد', date: '10-1-2027', isoDate: '2027-01-10',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'أمراض نبات ومقاومة',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون)',
  },
  {
    id: 'y4-19', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['econ'],
    day: 'الأحد', date: '10-1-2027', isoDate: '2027-01-10',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'قيادة ريفية',
    audienceText: 'شعبة اقتصاد زراعي (مستجد وباقون)',
  },
  {
    id: 'y4-20', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mis'],
    day: 'الأحد', date: '10-1-2027', isoDate: '2027-01-10',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'نظم معلومات جغرافية',
    audienceText: 'شعبة نظم المعلومات (مستجد وباقون)',
  },
  {
    id: 'y4-21', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['edu'],
    day: 'الأربعاء', date: '13-1-2027', isoDate: '2027-01-13',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'إنتاج محاصيل حبوب وعلف',
    audienceText: 'شعبة تربوي (مستجد وباقون)',
  },
  {
    id: 'y4-22', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mgmt'],
    day: 'الأربعاء', date: '13-1-2027', isoDate: '2027-01-13',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'أسواق منتجات زراعية',
    audienceText: 'شعبة إدارة مشروعات (مستجد وباقون)',
  },
  {
    id: 'y4-23', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['marketing'],
    day: 'الأربعاء', date: '13-1-2027', isoDate: '2027-01-13',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'دراسات بحوث أسواق',
    audienceText: 'شعبة تسويق دولي (مستجد وباقون)',
  },
  {
    id: 'y4-24', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['econ'],
    day: 'الأربعاء', date: '13-1-2027', isoDate: '2027-01-13',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'تعاون زراعي مقارن',
    audienceText: 'شعبة اقتصاد زراعي (مستجد وباقون)',
  },
  {
    id: 'y4-25', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mis'],
    day: 'الأربعاء', date: '13-1-2027', isoDate: '2027-01-13',
    timeFrom: '1.30', timeTo: '3.00', timeLabel: '01:30 مساءً – 03:00 مساءً',
    courseName: 'أسواق منتجات زراعية',
    audienceText: 'شعبة نظم المعلومات (مستجد وباقون)',
  },
  {
    id: 'y4-26', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['mgmt'],
    day: 'الأحد', date: '17-1-2027', isoDate: '2027-01-17',
    timeFrom: '9.30', timeTo: '11.00', timeLabel: '09:30 صباحاً – 11:00 صباحاً',
    courseName: 'اقتصاد قياسي',
    audienceText: 'شعبة إدارة مشروعات (مستجد وباقون)',
  },
  {
    id: 'y4-27', year: 'الفرقة الرابعة', yearKey: 'year4', deptKeys: ['marketing', 'econ'],
    day: 'الأحد', date: '17-1-2027', isoDate: '2027-01-17',
    timeFrom: '11.30', timeTo: '1.00', timeLabel: '11:30 صباحاً – 01:00 مساءً',
    courseName: 'اقتصاد قياسي',
    audienceText: 'شعبتي (تسويق دولي - اقتصاد زراعي) مستجد وباقون',
  },
];

const reviewNotes: ReviewNote[] = [
  {
    source: 'الفرقة الأولى — صفحة 1',
    issue: 'تنسيق تاريخ يوم الخميس',
    detail: 'التاريخ مطبوع في المصدر الأصلي بصيغة «31-122026» (بدون شرطة بين الشهر والسنة)، وتم عرضه كـ 31-12-2026.',
  },
  {
    source: 'الفرقة الأولى — صفحة 3 (قسم 85، خيمة 2 لجنة 7)',
    issue: 'فارق رقم واحد في خانة العدد',
    detail: 'المدى المطبوع لأرقام الجلوس في قسم 85 (شعبة تربوي مستجد) هو 35845 إلى 35885 (41 رقماً شاملاً الحدين)، بينما خانة العدد المطبوعة 40.',
  },
  {
    source: 'الفرقة الأولى — صفحة 1 (السبت 16-1-2027)',
    issue: 'تبديل الفترتين الزمنيتين',
    detail: 'مقرر «نبات مورفولوجي وتشريح» لشعبة عامة يكون من 11:30 إلى 1:00 مساءً، ولشعب (نظم/تسويق/تربوي) من 9:30 إلى 11:00 صباحاً.',
  },
  {
    source: 'الفرقة الأولى — صفحة 1 (الثلاثاء 12-1-2027)',
    issue: 'زمن مختلف لشعبة تسويق دولي',
    detail: 'امتحان «مبادئ اجتماع ومجتمع ريفي» لشعبة تسويق دولي يمتد من 11:30 إلى 1:30 مساءً (ساعتان)، بخلاف باقي الشعب حتى 1:00 مساءً.',
  },
  {
    source: 'جميع الفرق الأربعة',
    issue: 'أسماء الطلاب وأرقام جلوس الباقين للإعادة والتخلفات',
    detail: 'ملفات PDF الرسمية لا تحتوي على أسماء الطلاب الفردية ولا على أرقام جلوس الباقين للإعادة والتخلفات، بل تحدد لهم أقسام ولجان مجمّعة فقط — لم يتم اختراع أي أسماء أو أرقام غير موجودة بالمصدر.',
  },
];

const db: OfficialDatabase = {
  meta: {
    project: 'أثر | نظام الاستعلام عن جداول الامتحانات',
    institute: 'المعهد العالي للتعاون الزراعي بشبرا الخيمة',
    academicYear: '2026/2027',
    semester: 'الفصل الدراسي الأول',
    sources: [
      { year: 'الفرقة الأولى', fileId: '1RcOJHYVwbUvdX3sUZwz5mNMMnBw5PO0F', url: 'https://drive.google.com/file/d/1RcOJHYVwbUvdX3sUZwz5mNMMnBw5PO0F/view', pages: 3 },
      { year: 'الفرقة الثانية', fileId: '1bOwjBYzl68bTRMuHlqvRSsSwdCpYVf6d', url: 'https://drive.google.com/file/d/1bOwjBYzl68bTRMuHlqvRSsSwdCpYVf6d/view', pages: 3 },
      { year: 'الفرقة الثالثة', fileId: '1kodiAHRFFIyiIdSDR00UCF9fnXXYX5kq', url: 'https://drive.google.com/file/d/1kodiAHRFFIyiIdSDR00UCF9fnXXYX5kq/view', pages: 3 },
      { year: 'الفرقة الرابعة', fileId: '1E2X9C6-pbow42HXkfu6etFyZSQXkJefj', url: 'https://drive.google.com/file/d/1E2X9C6-pbow42HXkfu6etFyZSQXkJefj/view', pages: 4 },
    ],
    totalMappedSeats,
    totalAllocations: allocations.length,
    totalExams: exams.length,
  },
  rooms: ROOMS,
  allocations,
  backlogBlocks,
  exams,
  reviewNotes,
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  pausedYears: [],
};

const outDir = path.resolve('data');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'official_db.json'), JSON.stringify(db, null, 2), 'utf-8');

console.log('VERIFICATION PASSED!');
console.log(`Total Allocations (sections): ${allocations.length}`);
console.log(`Total Official Seats Mapped: ${totalMappedSeats}`);
console.log(`Total Official Exam Rows: ${exams.length}`);
console.log(`Total Backlog Blocks: ${backlogBlocks.length}`);
console.log(`Zero Overlaps Confirmed across all 4 years!`);
