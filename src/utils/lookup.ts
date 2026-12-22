import { BacklogBlock, ExamEntry, LookupResult, SeatAllocation } from '../types';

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

  constructor(seatNo: number, backlogBlocks: BacklogBlock[]) {
    super(`رقم الجلوس (${seatNo}) غير مدرج في الجداول الرقمية المسجلة حالياً.`);
    this.name = 'SeatNotFoundError';
    this.seatNo = seatNo;
    this.backlogBlocks = backlogBlocks;
  }
}

let cachedDataset: ScheduleDataset | null = null;
let loadingPromise: Promise<ScheduleDataset> | null = null;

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

export async function lookupSeat(rawSeatNo: string): Promise<LookupResult> {
  const normalized = normalizeDigits(rawSeatNo);
  if (!/^\d+$/.test(normalized)) {
    throw new Error('أدخل رقم جلوس صحيح مكون من أرقام فقط.');
  }

  const seatNum = Number(normalized);
  const db = await loadDataset();
  const match = db.allocations.find(a => seatNum >= a.fromSeat && seatNum <= a.toSeat);

  if (!match) {
    throw new SeatNotFoundError(seatNum, db.backlogBlocks ?? []);
  }

  const exams = db.exams
    .filter(e => e.yearKey === match.yearKey && e.deptKeys.includes(match.deptKey))
    .sort((a, b) => {
      if (a.isoDate !== b.isoDate) return a.isoDate.localeCompare(b.isoDate);
      return parseTimeSort(a.timeFrom) - parseTimeSort(b.timeFrom);
    });

  return {
    seatNo: seatNum,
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
