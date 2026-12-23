import React, { useState, useRef } from 'react';
import { Search, AlertCircle, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { BacklogBlock } from '../types';

interface HeroSearchProps {
  onSearch: (seatNo: string) => void;
  isLoading: boolean;
  error: string | null;
  notFoundInfo: {
    seatNo: number;
    backlogBlocks: BacklogBlock[];
    studentName?: string;
  } | null;
}

export const HeroSearch: React.FC<HeroSearchProps> = ({
  onSearch,
  isLoading,
  error,
  notFoundInfo,
}) => {
  const [seatNo, setSeatNo] = useState('');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [showBacklog, setShowBacklog] = useState(false);
  const logoRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (seatNo.trim()) {
      setShowBacklog(false);
      onSearch(seatNo.trim());
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!logoRef.current || e.pointerType === 'touch') return;
    const rect = logoRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    setTilt({
      x: Math.max(-1, Math.min(1, dy)) * -10,
      y: Math.max(-1, Math.min(1, dx)) * 10,
    });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const groupedBacklog = (notFoundInfo?.backlogBlocks ?? []).reduce<
    Record<string, BacklogBlock[]>
  >((acc, block) => {
    if (!acc[block.year]) acc[block.year] = [];
    acc[block.year].push(block);
    return acc;
  }, {});

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center gap-6 sm:gap-7">
      {/* Large Athar Logo — Clean, borderless, crisp */}
      <div
        ref={logoRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        className="animate-float-gentle select-none"
        style={{ perspective: '950px' }}
      >
        <div
          className="rounded-full transition-transform duration-200 ease-out drop-shadow-[0_14px_28px_rgba(11,104,65,0.22)]"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden bg-white relative">
            <img
              src="/assets/aistudio/LargeTile.scale-400_4deaf98a.png"
              alt="شعار أثر"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.27] rounded-full pointer-events-none"
              draggable={false}
            />
          </div>
        </div>
      </div>

      {/* Centered Display Headline */}
      <div className="flex flex-col items-center text-center gap-3 px-2">
        <div className="space-y-1">
          <p className="text-[14px] sm:text-[15px] font-extrabold text-[#0B6841] tracking-wide">
            المعهد العالي للتعاون الزراعي بشبرا الخيمة
          </p>
          <p className="text-[12px] sm:text-[13px] font-semibold text-[#4E6559]">
            الفصل الدراسي الأول{' '}
            <span className="text-[#C89F3F] mx-1">·</span>{' '}
            <span dir="ltr" className="inline-block tabular-nums font-bold text-[#9E761F]">
              2026 / 2027
            </span>
          </p>
        </div>

        <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#082D1E] leading-[1.25] tracking-tight">
          استعلم عن جدول
          <br />
          <span className="text-[#0D754A]">امتحاناتك النظرية</span>
        </h1>

        <div className="w-24 h-[3px] rounded-full bg-gradient-to-l from-transparent via-[#C89F3F] to-transparent my-0.5" />

        <p className="text-sm sm:text-[15px] font-medium text-[#465E52] max-w-xs leading-relaxed">
          أدخل رقم جلوسك لمعرفة جميع موادك ومواعيد امتحاناتك وأماكن لجانك
        </p>
      </div>

      {/* Floating Porcelain 3D Query Card */}
      <div className="w-full card-3d-hero rounded-[28px] overflow-hidden">
        <div className="h-[3px] w-full bg-gradient-to-l from-[#0B6841] via-[#D8B252] to-[#148F5C]" />
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4">
          <label htmlFor="seatNoInput" className="sr-only">
            رقم الجلوس
          </label>
          <input
            id="seatNoInput"
            type="text"
            inputMode="numeric"
            value={seatNo}
            onChange={(e) => setSeatNo(e.target.value)}
            placeholder="أدخل رقم الجلوس"
            className="w-full px-4 py-3.5 bg-[#F7FAF7] border border-[#D4E2D7] rounded-2xl text-[#082D1E] placeholder-[#8A9D92] font-extrabold text-[28px] sm:text-[32px] text-center tracking-[0.06em] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0B6841]/25 focus:border-[#0B6841] font-mono-num transition min-h-[64px]"
            disabled={isLoading}
            autoComplete="off"
            autoFocus
          />

          <button
            type="submit"
            disabled={isLoading || !seatNo.trim()}
            className="w-full btn-3d-emerald font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer text-lg min-h-[58px]"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#F2D88A] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-5 h-5 text-[#F5DF97] stroke-[2.5]" />
                <span>استعلام</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3.5 bg-[#FDF2F2] border border-[#F0C4C4] rounded-2xl text-[#8A1C1C] text-xs sm:text-sm flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notFoundInfo && (
            <div className="p-4 bg-[#FFFBF2] border border-[#E6CFA0] rounded-2xl space-y-3 text-right">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-[#A57D24] shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="text-[14px] font-extrabold text-[#082D1E]">
                    {notFoundInfo.studentName ? (
                      <>
                        {notFoundInfo.studentName}{' '}
                        <span className="font-mono-num text-[#96701E]">
                          ({notFoundInfo.seatNo})
                        </span>
                      </>
                    ) : (
                      <>
                        رقم الجلوس{' '}
                        <span className="font-mono-num text-[#96701E]">
                          ({notFoundInfo.seatNo})
                        </span>{' '}
                        غير موجود ضمن الأرقام المسجلة
                      </>
                    )}
                  </p>
                  <p className="text-[13.5px] text-[#3F5349] leading-relaxed">
                    {notFoundInfo.studentName ? (
                      <>
                        الاسم مسجل في قوائم المعهد، لكن رقم جلوسك تابع للجان{' '}
                        <span className="font-extrabold text-[#0B6841]">
                          الإعادة أو التخلفات أو من الخارج
                        </span>{' '}
                        وليس له توزيع فردي في جداول المستجدين — راجع لجان الباقين بالأسفل.
                      </>
                    ) : (
                      <>
                        قد يكون الرقم تابعاً لطلاب{' '}
                        <span className="font-extrabold text-[#0B6841]">
                          الإعادة أو التخلفات
                        </span>{' '}
                        (لأن أرقام جلوسهم غير مدرجة بشكل فردي في الجداول الرسمية)، أو يُرجى
                        التأكد من كتابة الرقم بشكل صحيح والمحاولة مرة أخرى.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {notFoundInfo.backlogBlocks.length > 0 && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowBacklog((v) => !v)}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#E2D4B0] text-[13px] font-bold text-[#0B6841] hover:bg-[#F5F9F5] transition cursor-pointer"
                  >
                    <span>عرض لجان الباقين للإعادة والتخلفات</span>
                    {showBacklog ? (
                      <ChevronUp className="w-4 h-4 text-[#96701E]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#96701E]" />
                    )}
                  </button>

                  {showBacklog && (
                    <div className="mt-3 space-y-3 max-h-72 overflow-y-auto pl-1">
                      {Object.entries(groupedBacklog).map(([yearLabel, blocks]) => (
                        <div key={yearLabel} className="space-y-1.5">
                          <p className="text-[12px] font-extrabold text-[#96701E]">
                            {yearLabel}
                          </p>
                          <ul className="space-y-1.5">
                            {blocks.map((b, i) => (
                              <li
                                key={`${yearLabel}-${i}`}
                                className="p-2.5 rounded-xl bg-white border border-[#E5EAE5] text-[12px] leading-relaxed space-y-0.5"
                              >
                                <p className="font-bold text-[#082D1E]">{b.label}</p>
                                <p className="text-[#465E52] flex items-start gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-[#C89F3F] shrink-0 mt-0.5" />
                                  <span>
                                    {b.committeeRange} — {b.locationSummary}
                                  </span>
                                </p>
                                <p className="text-[#6B7E74] text-[11px]">{b.periodLabel}</p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
