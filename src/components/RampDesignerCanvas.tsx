import React, { useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import { evaluateRampDesign } from '../utils/physics';
import { CheckCircle2, AlertTriangle, Play, RotateCcw } from 'lucide-react';

interface RampDesignerCanvasProps {
  rampLengthM: number;
  surfaceOption: 'kayu_halus' | 'semen_beralur' | 'pelat_besi';
  onChangeLength: (len: number) => void;
  onChangeSurface: (surface: 'kayu_halus' | 'semen_beralur' | 'pelat_besi') => void;
  onTestResult: (passed: boolean) => void;
}

export const RampDesignerCanvas: React.FC<RampDesignerCanvasProps> = ({
  rampLengthM,
  surfaceOption,
  onChangeLength,
  onChangeSurface,
  onTestResult,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0.15);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasTested, setHasTested] = useState(false);

  const evalResult = evaluateRampDesign(rampLengthM);
  const { stairHeightM, totalMassKg, maxSpaceM, maxSafeForceN, maxErgonomicAngleDeg } =
    APP_CONFIG.simulationBounds.rampChallenge;

  useEffect(() => {
    if (!isAnimating) return;
    let raf = 0;
    let current = 0.08;
    const step = () => {
      current += 0.018;
      if (current >= 0.92) {
        setProgress(0.92);
        setIsAnimating(false);
        return;
      }
      setProgress(current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isAnimating]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 260;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = '#F8FBF9';
    ctx.fillRect(0, 0, W, H);

    const groundY = 216;
    const rightWallX = 540;
    const platformTopY = groundY - 56; // representasi h = 0.8 m

    // Skala panjang horizontal agar 6.0 m pas di kanvas
    const pxPerMeter = 68;
    const horizM = Math.sqrt(Math.max(0.2, rampLengthM * rampLengthM - stairHeightM * stairHeightM));
    const startX = Math.max(36, rightWallX - horizM * pxPerMeter);

    // Tanah
    ctx.fillStyle = '#DCECE2';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(W, groundY);
    ctx.stroke();

    // Batas halaman maksimal 6.0 m
    const maxLimitX = rightWallX - maxSpaceM * pxPerMeter;
    ctx.strokeStyle = '#D97706';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(maxLimitX, 40);
    ctx.lineTo(maxLimitX, groundY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#B45309';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Batas Halaman (6,0 m)', maxLimitX - 18, 32);

    // Teras Balai Desa
    ctx.fillStyle = '#EAF1EC';
    ctx.fillRect(rightWallX, platformTopY, 85, groundY - platformTopY);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2;
    ctx.strokeRect(rightWallX, platformTopY, 85, groundY - platformTopY);
    ctx.fillStyle = '#065F46';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Balai Desa', rightWallX + 10, platformTopY - 10);

    // Bidang ramp
    ctx.fillStyle =
      surfaceOption === 'semen_beralur'
        ? '#CBD5E1'
        : surfaceOption === 'kayu_halus'
        ? '#FDE68A'
        : '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(startX, groundY);
    ctx.lineTo(rightWallX, groundY);
    ctx.lineTo(rightWallX, platformTopY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = evalResult.passed ? '#059669' : '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, groundY);
    ctx.lineTo(rightWallX, platformTopY);
    ctx.stroke();

    // Kursi roda bergerak sepanjang ramp
    const wx = startX + (rightWallX - startX) * progress;
    const wy = groundY + (platformTopY - groundY) * progress;
    const angleRad = Math.atan2(platformTopY - groundY, rightWallX - startX);

    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(angleRad);

    // Roda besar + kecil kursi roda
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, -14, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, -7, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Rangka kursi & penumpang
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, -34);
    ctx.lineTo(-14, -18);
    ctx.lineTo(12, -18);
    ctx.lineTo(14, -8);
    ctx.stroke();

    ctx.fillStyle = '#FDE6D2';
    ctx.beginPath();
    ctx.arc(-4, -40, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Panah gaya dorong F
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-42, -22);
    ctx.lineTo(-18, -22);
    ctx.stroke();
    ctx.fillStyle = '#0284C7';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.fillText(`F=${evalResult.forceN}N`, -68, -32);

    ctx.restore();

    // Keterangan ukuran
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText(`s = ${rampLengthM.toFixed(1)} m · θ = ${evalResult.angleDeg}°`, startX, groundY + 26);
    ctx.fillText(`h = ${stairHeightM} m`, rightWallX + 8, groundY - 24);
  }, [rampLengthM, surfaceOption, progress, evalResult, stairHeightM, maxSpaceM]);

  const handleRunTest = () => {
    setHasTested(true);
    setProgress(0.08);
    setIsAnimating(true);
    onTestResult(evalResult.passed);
  };

  const handleResetPos = () => {
    setIsAnimating(false);
    setProgress(0.12);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#D5E2DA] bg-white p-3">
          <canvas
            ref={canvasRef}
            className="w-full h-auto rounded-lg"
            aria-label="Simulasi desain ramp kursi roda Balai Desa Harmoni"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAF1EC] pt-3">
            <span className="text-xs text-[#475569]">
              Beban total kursi roda + Mbah Sastro: <strong className="font-mono-num text-[#0F172A]">{totalMassKg} kg ({evalResult.weightN} N)</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetPos}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5E2DA] bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EAF1EC] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Atur Ulang Posisi
              </button>
              <button
                type="button"
                onClick={handleRunTest}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                Uji Kelayakan Ramp
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#D5E2DA] bg-white p-4 space-y-4">
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-sm font-semibold text-[#0F172A]">
                <label htmlFor="ramp-len-slider">Panjang Lintasan Ramp (s)</label>
                <span className="font-mono-num text-[#059669]">{rampLengthM.toFixed(1)} m</span>
              </div>
              <input
                id="ramp-len-slider"
                type="range"
                min={1.5}
                max={6.5}
                step={0.1}
                value={rampLengthM}
                onChange={(e) => {
                  onChangeLength(parseFloat(e.target.value));
                  setHasTested(false);
                }}
                className="lab-slider mt-2"
              />
              <div className="mt-1 flex justify-between text-xs text-[#64748B] font-mono-num">
                <span>1,5 m</span>
                <span>Batas ruang: {maxSpaceM.toFixed(1)} m</span>
                <span>6,5 m</span>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#0F172A]">Pilihan Permukaan Ramp (Ergonomi)</p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { id: 'semen_beralur', label: 'Semen Beralur', note: 'Anti-selip' },
                    { id: 'kayu_halus', label: 'Papan Kayu', note: 'Sementara' },
                    { id: 'pelat_besi', label: 'Pelat Besi', note: 'Licin saat hujan' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeSurface(item.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      surfaceOption === item.id
                        ? 'border-[#059669] bg-[#EAF1EC] font-semibold text-[#065F46]'
                        : 'border-[#D5E2DA] bg-white text-[#475569] hover:bg-[#F6F9F7]'
                    }`}
                  >
                    <div>{item.label}</div>
                    <div className="text-[11px] font-normal text-[#64748B]">{item.note}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-center">
            <div>
              <div className="text-[11px] text-[#64748B]">Gaya Dorong (F)</div>
              <div className="font-mono-num text-base font-bold text-[#0284C7]">{evalResult.forceN} N</div>
            </div>
            <div>
              <div className="text-[11px] text-[#64748B]">Keuntungan (KM)</div>
              <div className="font-mono-num text-base font-bold text-[#059669]">{evalResult.km}×</div>
            </div>
            <div>
              <div className="text-[11px] text-[#64748B]">Sudut (θ)</div>
              <div className="font-mono-num text-base font-bold text-[#0F172A]">{evalResult.angleDeg}°</div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-2">
              {evalResult.fitsSpace ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" />
              )}
              <span className={evalResult.fitsSpace ? 'text-[#065F46]' : 'text-[#92400E]'}>
                {evalResult.fitsSpace ? 'MEMENUHI' : 'MELEBIHI'} batas ruang halaman (≤ {maxSpaceM.toFixed(1)} m)
              </span>
            </div>
            <div className="flex items-center gap-2">
              {evalResult.safeForce ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" />
              )}
              <span className={evalResult.safeForce ? 'text-[#065F46]' : 'text-[#92400E]'}>
                {evalResult.safeForce ? 'AMAN' : 'TERLALU BERAT'} untuk gaya dorong warga (≤ {maxSafeForceN} N)
              </span>
            </div>
            <div className="flex items-center gap-2">
              {evalResult.ergonomicAngle ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" />
              )}
              <span className={evalResult.ergonomicAngle ? 'text-[#065F46]' : 'text-[#92400E]'}>
                {evalResult.ergonomicAngle ? 'LANDAI' : 'TERLALU CURAM'} untuk kursi roda (≤ {maxErgonomicAngleDeg}°)
              </span>
            </div>
          </div>

          {hasTested && (
            <div
              className={`rounded-lg border p-3 text-xs font-medium ${
                evalResult.passed
                  ? 'border-[#059669]/40 bg-[#EAF1EC] text-[#065F46]'
                  : 'border-[#D97706]/40 bg-[#FEF3C7]/60 text-[#92400E]'
              }`}
            >
              {evalResult.passed
                ? 'Uji Ramp LOLOS: Panjang lintasan memenuhi batas halaman, gaya dorong aman (≤ 150 N), dan kemiringan ergonomis!'
                : 'Uji Ramp BELUM LOLOS: Sesuaikan panjang lintasan agar F ≤ 150 N, sudut ≤ 12°, dan panjang ≤ 6,0 m, lalu tekan Uji Kelayakan Ramp lagi.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
