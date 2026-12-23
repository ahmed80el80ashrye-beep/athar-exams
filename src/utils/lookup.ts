import {
  BacklogBlock,
  ExamEntry,
  LookupResult,
  SeatAllocation,
  StudentNameStatus,
  StudentRecord,
} from '../types';
import { formatStudentName } from './formatStudentName';

interface ScheduleDataset {
  meta: {
    project: string;
    institute: string;
    academicYear: string;
    semester: string;
  };
  allocations: SeatAllocation[];
  exams: ExamEntry[];
  backlogBlocks?: BacklogBlock[];
}

export class SeatNotFoundError extends Error {
  seatNo: number;
  backlogBlocks: BacklogBlock[];
  studentName?: string;

  constructor(seatNo: number, backlogBlocks: BacklogBlock[], studentName?: string) {
    super(`الرقم (${seatNo}) مش موجود في جداول المعهد.`);
    this.name = 'SeatNotFoundError';
    this.seatNo = seatNo;
    this.backlogBlocks = backlogBlocks;
    this.studentName = studentName;
  }
}

type YearShard = 'y1' | 'y2' | 'y3' | 'y4';

interface DeptBand {
  yearKey: 'year1' | 'year2' | 'year3' | 'year4';
  year: string;
  deptKey: 'general' | 'mis' | 'marketing' | 'edu' | 'mgmt' | 'econ';
  department: string;
  minSeat: number;
  maxSeat: number;
}

const DEPT_BANDS: DeptBand[] = [
  { yearKey: 'year4', year: 'الفرقة الرابعة', deptKey: 'mis', department: 'شعبة نظم معلومات', minSeat: 1, maxSeat: 2050 },
  { yearKey: 'year4', year: 'الفرقة الرابعة', deptKey: 'marketing', department: 'شعبة تسويق دولي', minSeat: 3001, maxSeat: 4652 },
  { yearKey: 'year4', year: 'الفرقة الرابعة', deptKey: 'edu', department: 'شعبة تربوي', minSeat: 5001, maxSeat: 7045 },
  { yearKey: 'year4', year: 'الفرقة الرابعة', deptKey: 'mgmt', department: 'شعبة إدارة مشروعات', minSeat: 8001, maxSeat: 10348 },
  { yearKey: 'year4', year: 'الفرقة الرابعة', deptKey: 'econ', department: 'شعبة اقتصاد زراعي', minSeat: 11001, maxSeat: 13422 },
  { yearKey: 'year3', year: 'الفرقة الثالثة', deptKey: 'mis', department: 'شعبة نظم معلومات', minSeat: 14001, maxSeat: 14707 },
  { yearKey: 'year3', year: 'الفرقة الثالثة', deptKey: 'marketing', department: 'شعبة تسويق دولي', minSeat: 15001, maxSeat: 15609 },
  { yearKey: 'year3', year: 'الفرقة الثالثة', deptKey: 'edu', department: 'شعبة تربوي', minSeat: 16001, maxSeat: 17813 },
  { yearKey: 'year3', year: 'الفرقة الثالثة', deptKey: 'mgmt', department: 'شعبة إدارة مشروعات', minSeat: 18001, maxSeat: 20113 },
  { yearKey: 'year3', year: 'الفرقة الثالثة', deptKey: 'econ', department: 'شعبة اقتصاد زراعي', minSeat: 21001, maxSeat: 23334 },
  { yearKey: 'year2', year: 'الفرقة الثانية', deptKey: 'mis', department: 'شعبة نظم معلومات', minSeat: 24001, maxSeat: 24442 },
  { yearKey: 'year2', year: 'الفرقة الثانية', deptKey: 'marketing', department: 'شعبة تسويق دولي', minSeat: 25001, maxSeat: 25338 },
  { yearKey: 'year2', year: 'الفرقة الثانية', deptKey: 'edu', department: 'شعبة تربوي', minSeat: 26001, maxSeat: 27848 },
  { yearKey: 'year2', year: 'الفرقة الثانية', deptKey: 'general', department: 'شعبة عامة', minSeat: 28001, maxSeat: 31867 },
  { yearKey: 'year1', year: 'الفرقة الأولى', deptKey: 'mis', department: 'شعبة نظم معلومات', minSeat: 32001, maxSeat: 32461 },
  { yearKey: 'year1', year: 'الفرقة الأولى', deptKey: 'marketing', department: 'شعبة تسويق دولي', minSeat: 33001, maxSeat: 33463 },
  { yearKey: 'year1', year: 'الفرقة الأولى', deptKey: 'edu', department: 'شعبة تربوي', minSeat: 34001, maxSeat: 36780 },
  { yearKey: 'year1', year: 'الفرقة الأولى', deptKey: 'general', department: 'شعبة عامة', minSeat: 37001, maxSeat: 41651 },
];

let cachedDataset: ScheduleDataset | null = null;
let loadingPromise: Promise<ScheduleDataset> | null = null;
const cachedStudentMaps: Partial<Record<YearShard, Record<string, StudentRecord | string>>> = {};
const studentLoadingPromises: Partial<
  Record<YearShard, Promise<Record<string, StudentRecord | string>>>
> = {};

function shardForYearKey(yearKey: string): YearShard {
  if (yearKey === 'year1') return 'y1';
  if (yearKey === 'year2') return 'y2';
  if (yearKey === 'year3') return 'y3';
  return 'y4';
}

function normalizeDigits(input: string): string {
  const map: Record<string, string> = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  };
  return input.replace(/[٠-٩۰-۹]/g, ch => map[ch] ?? ch).trim();
}

function parseTimeSort(timeFrom: string): number {
  const [hStr, mStr] = timeFrom.split('.');
  let h = Number(hStr || 0);
  const m = Number(mStr || 0);
  if (h >= 1 && h <= 6) h += 12;
  return h * 60 + m;
}

async function loadDataset(): Promise<ScheduleDataset> {
  if (cachedDataset) return cachedDataset;
  if (!loadingPromise) {
    loadingPromise = fetch('/data/schedule.json', { cache: 'force-cache' })
      .then(async (res) => {
        if (!res.ok) throw new Error('تعذر تحميل بيانات الجداول حالياً.');
        const data = (await res.json()) as ScheduleDataset;
        cachedDataset = data;
        return data;
      })
      .catch((err) => {
        loadingPromise = null;
        throw err;
      });
  }
  return loadingPromise;
}

const BLOCKED_NAME_STATUSES = new Set([
  'needs_review',
  'unresolved',
  'seat_unresolved',
  'not_in_site',
  'unreadable_seat',
]);

function resolveStudentRecord(entry: StudentRecord | string | undefined): {
  studentName?: string;
  studentNameStatus?: StudentNameStatus;
} {
  if (!entry) return {};
  if (typeof entry === 'string') {
    const trimmed = formatStudentName(entry);
    return trimmed ? { studentName: trimmed, studentNameStatus: 'confirmed' } : {};
  }

  const rawStatus = entry.status?.trim() ?? '';
  const rawName = formatStudentName(entry.name);

  if (BLOCKED_NAME_STATUSES.has(rawStatus)) {
    return {
      studentNameStatus: rawStatus as StudentNameStatus,
    };
  }

  if (rawName) {
    return {
      studentName: rawName,
      studentNameStatus:
        rawStatus === 'corrected' || rawStatus === 'corrected_lexicon' ? 'corrected' : 'confirmed',
    };
  }

  return {};
}

async function loadStudentInfo(
  seatNum: number,
  shard: YearShard | null
): Promise<{
  studentName?: string;
  studentNameStatus?: StudentNameStatus;
  existsInFile: boolean;
  loaded: boolean;
}> {
  if (!shard) return { existsInFile: false, loaded: false };
  if (!cachedStudentMaps[shard]) {
    if (!studentLoadingPromises[shard]) {
      studentLoadingPromises[shard] = fetch(`/data/students/${shard}.json`, { cache: 'force-cache' })
        .then(async (res) => {
          if (!res.ok) return {};
          const map = (await res.json()) as Record<string, StudentRecord | string>;
          cachedStudentMaps[shard] = map;
          return map;
        })
        .catch(() => {
          delete studentLoadingPromises[shard];
          return {};
        });
    }
    const loadedMap = await studentLoadingPromises[shard];
    const hasLoaded = Boolean(cachedStudentMaps[shard]);
    const entry = loadedMap?.[String(seatNum)];
    return {
      ...resolveStudentRecord(entry),
      existsInFile: Boolean(entry),
      loaded: hasLoaded,
    };
  }
  const entry = cachedStudentMaps[shard]?.[String(seatNum)];
  return {
    ...resolveStudentRecord(entry),
    existsInFile: Boolean(entry),
    loaded: true,
  };
}

export async function lookupSeat(rawSeatNo: string): Promise<LookupResult> {
  const normalized = normalizeDigits(rawSeatNo);
  if (!/^\d+$/.test(normalized)) {
    throw new Error('أدخل رقم جلوس صحيح مكون من أرقام فقط.');
  }

  const seatNum = Number(normalized);
  const db = await loadDataset();
  const match = db.allocations.find(a => seatNum >= a.fromSeat && seatNum <= a.toSeat);

  if (match) {
    const { studentName, studentNameStatus, existsInFile } = await loadStudentInfo(
      seatNum,
      shardForYearKey(match.yearKey)
    );
    const exams = db.exams
      .filter(e => e.yearKey === match.yearKey && e.deptKeys.includes(match.deptKey))
      .sort((a, b) => {
        if (a.isoDate !== b.isoDate) return a.isoDate.localeCompare(b.isoDate);
        return parseTimeSort(a.timeFrom) - parseTimeSort(b.timeFrom);
      });

    return {
      seatNo: seatNum,
      studentName,
      studentNameStatus: existsInFile ? studentNameStatus : 'not_in_site',
      year: match.year,
      yearKey: match.yearKey,
      department: match.department,
      deptKey: match.deptKey,
      enrollmentStatus: match.enrollmentStatus,
      committeeNo: match.committeeNo,
      committeeLabel: match.committeeLabel,
      sectionNo: match.sectionNo,
      location: match.location,
      periodLabel: match.periodLabel,
      allocationNote: match.note,
      academicYear: db.meta.academicYear,
      semester: db.meta.semester,
      exams,
    };
  }

  const band = DEPT_BANDS.find(b => seatNum >= b.minSeat && seatNum <= b.maxSeat);
  if (band) {
    const { studentName, studentNameStatus, existsInFile } = await loadStudentInfo(
      seatNum,
      shardForYearKey(band.yearKey)
    );
    const backlogBlock = (db.backlogBlocks ?? []).find(
      b => b.yearKey === band.yearKey && b.departments.some(d => d.trim() === band.department.trim())
    );

    if (backlogBlock) {
      const committeeDigits = backlogBlock.committeeRange.match(/\d+/);
      const committeeNo = committeeDigits ? Number(committeeDigits[0]) : 8;
      const exams = db.exams
        .filter(e => e.yearKey === band.yearKey && e.deptKeys.includes(band.deptKey))
        .sort((a, b) => {
          if (a.isoDate !== b.isoDate) return a.isoDate.localeCompare(b.isoDate);
          return parseTimeSort(a.timeFrom) - parseTimeSort(b.timeFrom);
        });

      return {
        seatNo: seatNum,
        studentName,
        studentNameStatus: existsInFile ? studentNameStatus : 'not_in_site',
        isGroupBacklog: true,
        sectionRangeLabel: `${backlogBlock.sectionFrom} – ${backlogBlock.sectionTo}`,
        year: band.year,
        yearKey: band.yearKey,
        department: band.department,
        deptKey: band.deptKey,
        enrollmentStatus: '',
        committeeNo,
        committeeLabel: backlogBlock.committeeRange,
        sectionNo: backlogBlock.sectionFrom,
        location: backlogBlock.locationSummary,
        periodLabel: backlogBlock.periodLabel,
        allocationNote: backlogBlock.label,
        academicYear: db.meta.academicYear,
        semester: db.meta.semester,
        exams,
      };
    }
  }

  throw new SeatNotFoundError(seatNum, db.backlogBlocks ?? []);
}

export function preloadAllData() {
  loadDataset().catch(() => {});
  (['y1', 'y2', 'y3', 'y4'] as YearShard[]).forEach((shard) => {
    loadStudentInfo(0, shard).catch(() => {});
  });
}
