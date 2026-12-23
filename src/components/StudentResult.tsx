import React, { useRef, useState } from 'react';
import { LookupResult } from '../types';
import {
  FileDown,
  Printer,
  ArrowRight,
  Share2,
  Check,
  MapPin,
  Calendar,
  Clock,
  Loader2,
} from 'lucide-react';
import { formatLocationLabel } from '../utils/formatLocation';
import { downloadResultPdf } from '../utils/exportResultPdf';

interface StudentResultProps {
  result: LookupResult;
  onResetSearch: () => void;
}

function formatCompactTime(label: string): string {
  return label
    .replace(/صباحاً/g, 'ص')
    .replace(/مساءً/g, 'م')
    .replace(/0(\d):/g, '$1:');
}

export const StudentResult: React.FC<StudentResultProps> = ({
  result,
  onResetSearch,
}) => {
  const [copied, setCopied] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const resultRootRef = useRef<HTMLDivElement>(null);

  const locationLabel = formatLocationLabel(result.location);

  const handleDownloadPdf = async () => {
    if (!resultRootRef.current || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadResultPdf(resultRootRef.current, result.seatNo);
    } catch {
      window.print();
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?seat=${encodeURIComponent(String(result.seatNo))}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `جدول رقم جلوس ${result.seatNo}`,
          text: `${result.studentName ? `${result.studentName} · ` : ''}${result.year} · ${result.department} · ${result.committeeLabel} (${locationLabel})`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sectionText = result.sectionRangeLabel ?? String(result.sectionNo);

  return (
    <div ref={resultRootRef} className="w-full print-result-root">
      <div className="w-full print-main-wrap">
        <div className="contents print-thead">
          <div className="contents print-tr">
            <div className="contents print-td">
              {/* Clean Bright Luminous Header with Deep 3D Animated Background */}
              <header className="print-site-header relative overflow-hidden athar-header-bright text-[#082D1E] border-b-[3px] border-[#C89F3F]/75 print:bg-white print:text-[#082D1E] print:border-b-2 print:border-[#C89F3F]">
                <div aria-hidden="true" className="athar-3d-stage no-print">
                  <div className="athar-3d-grid-plane-header" />
                  <div className="athar-3d-ring athar-3d-ring-hdr" />
                  <div className="athar-3d-orb athar-3d-orb-1" />
                  <div className="athar-3d-orb athar-3d-orb-2" />
                </div>
                <div className="print-header-inner relative z-10 max-w-3xl mx-auto px-5 pt-4 pb-6 sm:pt-5 sm:pb-7">
                  {/* Top Action Row */}
                  <div className="flex items-center justify-end mb-2 no-print">
                    <button
                      type="button"
                      onClick={onResetSearch}
                      className="btn-3d-gold-pair inline-flex items-center gap-2 font-extrabold text-sm px-4 py-2 rounded-xl cursor-pointer min-h-[42px]"
                    >
                      <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                      <span>بحث آخر</span>
                    </button>
                  </div>

                  {/* Centered Brand Identity (Horizontal clean banner in print) */}
                  <div className="print-brand-row flex flex-col items-center text-center gap-3">
                    <div className="print-logo-wrap rounded-full drop-shadow-[0_8px_18px_rgba(11,104,65,0.18)]">
                      <div className="print-logo-circle w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-white">
                        <img
                          src="/assets/aistudio/LargeTile.scale-400_4deaf98a.png"
                          alt="شعار أثر"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover scale-[1.27] rounded-full"
                        />
                      </div>
                    </div>

                    <div className="print-brand-text space-y-1">
                      <h1 className="print-institute-title text-[19px] sm:text-[23px] font-extrabold text-[#0B6841] leading-snug">
                        المعهد العالي للتعاون الزراعي بشبرا الخيمة
                      </h1>
                      <p className="print-semester-text text-[15px] sm:text-base font-semibold text-[#475F53]">
                        {result.semester}{' '}
                        <span className="text-[#C89F3F] mx-1">·</span>{' '}
                        <span dir="ltr" className="inline-block tabular-nums font-bold text-[#9E761F]">
                          {result.academicYear}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </header>
            </div>
          </div>
        </div>

        <div className="contents print-tbody">
          <div className="contents print-tr">
            <div className="contents print-td">
              {/* Main Content Container */}
              <div className="print-content-container max-w-3xl mx-auto px-4 sm:px-5 pt-6 pb-6 space-y-8">
        {/* Group Backlog Clarification Banner when seat isn't individually listed in the committee map */}
        {result.isGroupBacklog && (
          <aside className="print-backlog-aside p-4 sm:p-5 bg-[#FFFBF2] border border-[#E6CFA0] rounded-2xl space-y-1.5 print-break-inside-avoid">
            <p className="text-[14px] sm:text-[15px] font-extrabold text-[#082D1E]">
              رقم الجلوس{' '}
              <span className="font-mono-num text-[#96701E]">({result.seatNo})</span>{' '}
              مش مدرج في خريطة اللجان المنشورة بشكل فردي.
            </p>
            <p className="text-[13px] sm:text-[14px] text-[#3F5349] leading-relaxed">
              ده مش معناه إن الرقم غلط. الطلبة اللي مش مدرجين بأرقام فردية في الخريطة — الباقون للإعادة والتخلفات، وطلبة من الخارج أول فرصة — بيتجمعوا لهذه الفرقة والشعبة في اللجنة الموضحة بالأسفل ({locationLabel} · {result.periodLabel}). راجع موادك ومواعيدها من الجدول، ولو حسّيت إن الرقم اتكتب غلط جرّب تاني.
            </p>
          </aside>
        )}

        {/* Elevated 3D Student Summary Card */}
        <section className="print-summary-card card-3d-surface rounded-[28px] overflow-hidden print-break-inside-avoid">
          {/* Mint-Tinted Seat Number & Verified Student Name */}
          <div className="print-summary-banner bg-gradient-to-b from-[#EFF4EF] to-[#E7EFE7] px-5 py-5 sm:px-8 sm:py-6 border-b-2 border-[#C9A452]/45 flex flex-col gap-4">
            <div className="text-center print-identity-row">
              <div className="print-seat-group">
                <p className="print-seat-label text-sm font-bold text-[#516359] mb-1">
                  رقم الجلوس
                </p>
                <p className="print-seat-value font-mono-num text-[46px] sm:text-[52px] leading-none font-extrabold text-[#033B22] tracking-tight">
                  {result.seatNo}
                </p>
              </div>

              {result.studentName ? (
                <div className="print-student-name-wrap mt-3.5 pt-3 border-t border-[#C9A452]/35">
                  <p className="hidden print:block print-seat-label print-student-label">
                    اسم الطالب
                  </p>
                  <p className="print-student-name-text text-[20px] sm:text-[23px] font-extrabold text-[#042013] leading-[1.45]">
                    {result.studentName}
                  </p>
                </div>
              ) : result.studentNameStatus === 'needs_review' ||
                result.studentNameStatus === 'unresolved' ||
                result.studentNameStatus === 'seat_unresolved' ||
                result.studentNameStatus === 'unreadable_seat' ||
                result.studentNameStatus === 'not_in_site' ? (
                <div className="print-student-name-wrap">
                  <p className="hidden print:block print-seat-label print-student-label">
                    اسم الطالب
                  </p>
                  <p className="print-student-review-text mt-2.5 text-[13px] sm:text-[13.5px] font-semibold text-[#7A6329] leading-relaxed">
                    الاسم قيد المراجعة، راجع شؤون الطلاب
                  </p>
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-2.5 no-print">
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-3d-emerald w-full inline-flex items-center justify-center gap-2 font-extrabold text-[15px] sm:text-[16px] px-3.5 py-3.5 rounded-2xl cursor-pointer min-h-[54px]"
                  title="حفظ ملف PDF بنص حقيقي أصلي قابل للنسخ والتعديل في Word وAcrobat"
                >
                  <Printer className="w-5 h-5 text-[#F0D58A] shrink-0" />
                  <span className="whitespace-nowrap text-[13.5px] sm:text-[15px]">حفظ PDF قابل للنسخ</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="btn-3d-gold-pair w-full inline-flex items-center justify-center gap-2 font-extrabold text-[15px] sm:text-[16px] px-4 py-3.5 rounded-2xl cursor-pointer min-h-[54px]"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-[#062214] shrink-0 stroke-[2.5]" />
                  ) : (
                    <Share2 className="w-5 h-5 text-[#062214] shrink-0 stroke-[2.3]" />
                  )}
                  <span className="whitespace-nowrap">{copied ? 'تم النسخ' : 'مشاركة'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 px-1 pt-0.5 text-[12px] sm:text-[12.5px]">
                <span className="flex items-center gap-1.5 font-bold text-[#0B6841]">
                  <Check className="w-3.5 h-3.5 text-[#0B6841] stroke-[3]" />
                  نص أصلي قابل للتحديد والتعديل (A4)
                </span>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isDownloadingPdf}
                  className="inline-flex items-center gap-1.5 font-bold text-[#826019] hover:text-[#0B6841] underline decoration-[#C89F3F]/60 underline-offset-4 cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {isDownloadingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0B6841]" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5 text-[#9E761F]" />
                  )}
                  <span>{isDownloadingPdf ? 'جاري التحميل...' : 'أو تحميل PDF مباشر'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Structured Equal-Height Info Tiles */}
          <dl className="print-meta-dl p-4 sm:p-6 grid grid-cols-2 gap-3 sm:gap-4 bg-white items-stretch">
            <div className="print-meta-tile bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between">
              <dt className="print-meta-dt text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                الفرقة الدراسية
              </dt>
              <dd className="print-meta-dd font-extrabold text-[17px] sm:text-[19px] text-[#042013] leading-[1.45]">
                {result.year}
              </dd>
            </div>

            <div className="print-meta-tile bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between">
              <dt className="print-meta-dt text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                الشعبة
              </dt>
              <dd className="print-meta-dd font-extrabold text-[17px] sm:text-[19px] text-[#042013] leading-[1.45]">
                {result.department}
              </dd>
            </div>

            <div className="print-meta-tile bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between">
              <dt className="print-meta-dt text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                حالة القيد
              </dt>
              <dd className="print-meta-dd font-extrabold text-[17px] sm:text-[19px] text-[#042013] leading-[1.45]">
                {result.enrollmentStatus}
              </dd>
            </div>

            <div className="print-meta-tile bg-[#F5F8F4] border border-[#E1E8DF] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between">
              <dt className="print-meta-dt text-[12px] sm:text-[13px] font-semibold text-[#5E7066] mb-1">
                مكان اللجنة
              </dt>
              <dd className="print-meta-dd font-extrabold text-[16px] sm:text-[18px] text-[#042013] leading-[1.45]">
                {locationLabel}
              </dd>
            </div>

            <div className="print-meta-tile print-tile-highlight bg-gradient-to-b from-[#0E7A4D] to-[#0A5A39] border-t-2 border-[#E5C66B]/80 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-white shadow-[0_10px_24px_-12px_rgba(11,104,65,0.45)] flex flex-col justify-between">
              <dt className="print-meta-dt text-[12px] sm:text-[13px] font-semibold text-[#F6E1A1] mb-1">
                رقم اللجنة
              </dt>
              <dd className="print-meta-dd font-extrabold text-[19px] sm:text-[21px] text-white tabular-nums leading-[1.45]">
                {result.committeeLabel}
              </dd>
            </div>

            <div className="print-meta-tile print-tile-highlight bg-gradient-to-b from-[#0E7A4D] to-[#0A5A39] border-t-2 border-[#E5C66B]/80 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-white shadow-[0_10px_24px_-12px_rgba(11,104,65,0.45)] flex flex-col justify-between">
              <dt className="print-meta-dt text-[12px] sm:text-[13px] font-semibold text-[#F6E1A1] mb-1">
                {result.sectionRangeLabel ? 'الأقسام' : 'رقم القسم'}
              </dt>
              <dd className="print-meta-dd font-mono-num font-extrabold text-[20px] sm:text-[22px] text-white leading-[1.45]">
                {sectionText}
              </dd>
            </div>
          </dl>
        </section>

        {/* Theoretical Exams Schedule — Equal-Height Cards, Clean Unclipped Arabic Typography */}
        <section className="print-exams-section space-y-5">
          <div className="print-keep-with-next flex items-center justify-between gap-3 px-1">
            <h2 className="print-section-title text-[23px] sm:text-[27px] font-extrabold text-[#042013] leading-tight">
              جدول الامتحانات النظرية
            </h2>
            <span className="print-section-count text-[14px] sm:text-[15px] font-extrabold text-[#033B22] bg-[#E7EFE7] border border-[#CFDCCF] px-3.5 py-1 rounded-full tabular-nums shrink-0">
              {result.exams.length} مواد
            </span>
          </div>

          <div
            className="exams-grid grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch"
            data-exam-rows={Math.max(1, Math.ceil(result.exams.length / 2))}
          >
            {result.exams.map((exam, idx) => (
              <article
                key={exam.id}
                className="exam-card h-full card-3d-exam rounded-[24px] overflow-hidden flex flex-col print-break-inside-avoid"
              >
                {/* Crisp subtle gold-emerald top accent line */}
                <div className="print-accent-bar h-[4px] w-full bg-gradient-to-l from-[#0B6841] via-[#D8B252] to-[#148F5C]" />

                <div className="exam-card-body flex-1 p-5 sm:p-6 flex flex-col gap-3.5">
                  {/* Level 1: Uniform Aligned Header Row (no overflow clipping on Arabic dots) */}
                  <div className="print-card-header flex items-center justify-between gap-3 min-h-[54px] sm:min-h-[60px]">
                    <h3 className="print-course-title font-extrabold text-[20px] sm:text-[22px] text-[#042013] leading-[1.4] min-w-0">
                      {exam.courseName}
                    </h3>

                    <span className="badge-3d-emerald w-10 h-10 sm:w-11 sm:h-11 rounded-full text-white font-mono-num font-extrabold text-[17px] sm:text-[18px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                  </div>

                  {/* Level 2 → 3 → 4: Progressive Details Hierarchy */}
                  <div className="print-card-details space-y-2.5 pt-3 border-t border-[#E6ECE5] flex-1">
                    <p className="print-card-detail-row flex items-center gap-2.5 text-[16.5px] sm:text-[18px] font-bold text-[#042013] tabular-nums leading-[1.45]">
                      <Calendar className="print-detail-icon w-5 h-5 text-[#C9A452] shrink-0 stroke-[2.2]" />
                      <span>
                        {exam.day}،{' '}
                        <span dir="ltr" className="inline-block">
                          {exam.date}
                        </span>
                      </span>
                    </p>

                    <p className="print-card-detail-row flex items-center gap-2.5 text-[16px] sm:text-[17px] font-bold text-[#114A31] tabular-nums leading-[1.45]">
                      <Clock className="print-detail-icon w-5 h-5 text-[#C9A452] shrink-0 stroke-[2.2]" />
                      <span>
                        {result.isGroupBacklog
                          ? formatCompactTime(result.periodLabel)
                          : formatCompactTime(exam.timeLabel)}
                      </span>
                    </p>

                    <p className="print-card-detail-row flex items-start gap-2.5 text-[15px] sm:text-[16px] font-semibold text-[#2E4037] leading-[1.45]">
                      <MapPin className="print-detail-icon w-5 h-5 text-[#C9A452] shrink-0 mt-0.5 stroke-[2.2]" />
                      <span>
                        {locationLabel.includes('لجنة')
                          ? locationLabel
                          : `${locationLabel} · ${result.committeeLabel}`}
                      </span>
                    </p>
                  </div>

                  {exam.periodOverrideNote && !result.isGroupBacklog && (
                    <p className="print-override-note text-[13px] font-semibold text-[#7D5714] bg-[#FFF9ED] border border-[#E6D2A2] rounded-xl px-3.5 py-2.5 leading-snug mt-auto">
                      {exam.periodOverrideNote}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Refined Classical Editorial Prayer Note — Screen ONLY, excluded from PDF */}
        <aside className="no-print pt-4 pb-1 px-3 text-center max-w-lg mx-auto">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="h-px w-14 bg-gradient-to-l from-[#C89F3F]/65 to-transparent" />
            <span aria-hidden="true" className="text-[#C89F3F] text-[9px] leading-none">
              ◆
            </span>
            <span className="h-px w-14 bg-gradient-to-r from-[#C89F3F]/65 to-transparent" />
          </div>

          <p className="font-editorial text-[20px] sm:text-[22px] text-[#0B4D31] leading-[1.75] font-normal">
            خالص الأمنيات بالتوفيق والسداد
            <br />
            ولا تنسوني من صالح دعائكم بظهر الغيب
          </p>

          <p className="text-[13px] font-bold text-[#8E6A1E] mt-1.5 tracking-wide">
            أخوكم أحمد السيد العشري
          </p>
        </aside>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Print-Only Bottom Footer matching Search Screen Attribution */}
      <footer className="hidden print:block print-page-footer">
        <div className="print-footer-kicker-row">
          <div className="print-footer-line print-footer-line-right" />
          <span className="print-footer-kicker">تنفيذ وتطوير</span>
          <div className="print-footer-line print-footer-line-left" />
        </div>
        <p className="print-footer-author">م. أحمد السيد العشري</p>
        <p className="print-footer-sub">
          مؤسس منصة أثر التعليمية ·{' '}
          <span dir="ltr" className="inline-block font-mono-num">
            hiac-exams.vercel.app
          </span>
        </p>
      </footer>
    </div>
  );
};
