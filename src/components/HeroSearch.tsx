import React, { useState, useRef } from 'react';
import { Search, AlertCircle } from 'lucide-react';

interface HeroSearchProps {
  onSearch: (seatNo: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const HeroSearch: React.FC<HeroSearchProps> = ({
  onSearch,
  isLoading,
  error,
}) => {
  const [seatNo, setSeatNo] = useState('');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const logoRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (seatNo.trim()) {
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

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center gap-6 sm:gap-7">
      {/* Large 3D Metallic Athar Medallion — cropped flush with zero outer white gap */}
      <div
        ref={logoRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        className="animate-float-gentle select-none"
        style={{ perspective: '950px' }}
      >
        <div
          className="logo-bezel-3d rounded-full p-[6px] sm:p-[7px] transition-transform duration-200 ease-out"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden bg-[#02321D] relative">
            <img
              src="/assets/aistudio/LargeTile.scale-400_4deaf98a.png"
              alt="شعار أثر"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.27] rounded-full pointer-events-none"
              draggable={false}
            />
            {/* Subtle 3D glass rim highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.22)_0%,transparent_48%)]"
            />
          </div>
        </div>
      </div>

      {/* Centered Display Headline */}
      <div className="flex flex-col items-center text-center gap-3 px-2">
        <div className="space-y-1">
          <p className="text-[14px] sm:text-[15px] font-extrabold text-[#F0D58A] tracking-wide">
            المعهد العالي للتعاون الزراعي بشبرا الخيمة
          </p>
          <p className="text-[12px] sm:text-[13px] font-semibold text-[#D6E4DC]/90">
            الفصل الدراسي الأول{' '}
            <span className="text-[#E6C675]/80 mx-1">·</span>{' '}
            <span dir="ltr" className="inline-block tabular-nums font-bold text-[#E6C675]">
              2026 / 2027
            </span>
          </p>
        </div>

        <h1 className="text-[31px] sm:text-[40px] font-extrabold text-white leading-[1.25] tracking-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
          استعلم عن جدول
          <br />
          <span className="text-[#F2D88D]">امتحاناتك النظرية</span>
        </h1>

        <div className="w-24 h-[2px] rounded-full bg-gradient-to-l from-transparent via-[#E6C675] to-transparent my-0.5" />

        <p className="text-sm sm:text-[15px] text-[#DCE8E0]/90 max-w-xs leading-relaxed">
          أدخل رقم جلوسك لمعرفة جميع موادك ومواعيد امتحاناتك وأماكن لجانك
        </p>
      </div>

      {/* Floating 3D White Query Card */}
      <div className="w-full card-3d-hero rounded-[28px] p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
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
            className="w-full px-4 py-3.5 bg-transparent border-b-2 border-[#E3E9E2] text-[#072316] placeholder-[#95A39B] font-extrabold text-[28px] sm:text-[32px] text-center tracking-[0.06em] focus:outline-none focus:border-[#C9A452] font-mono-num transition-colors min-h-[60px]"
            disabled={isLoading}
            autoComplete="off"
            autoFocus
          />

          <button
            type="submit"
            disabled={isLoading || !seatNo.trim()}
            className="w-full btn-3d-gold font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer text-lg min-h-[58px]"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#062214] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-5 h-5 stroke-[2.5]" />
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
        </form>
      </div>
    </div>
  );
};
