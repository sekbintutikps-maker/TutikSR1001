import React, { useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import { InclinedTrial, LabToolMode, LeverTrial } from '../types/mission';
import {
  calculateInclinedPlane,
  calculateLever,
  calculatePulley,
  calculateWheelAxle,
} from '../utils/physics';
import { PlusCircle, Trash2, Play, Info } from 'lucide-react';

interface LabMayaSimulatorsProps {
  activeTool: LabToolMode;
  inclinedTrials: InclinedTrial[];
  leverTrials: LeverTrial[];
  onChangeTool: (tool: LabToolMode) => void;
  onRecordInclined: (trial: InclinedTrial) => void;
  onRecordLever: (trial: LeverTrial) => void;
  onDeleteInclined: (id: string) => void;
  onDeleteLever: (id: string) => void;
}

export const LabMayaSimulators: React.FC<LabMayaSimulatorsProps> = ({
  activeTool,
  inclinedTrials,
  leverTrials,
  onChangeTool,
  onRecordInclined,
  onRecordLever,
  onDeleteInclined,
  onDeleteLever,
}) => {
  // State parameter Bidang Miring
  const [incMass, setIncMass] = useState(50);
  const [incHeight, setIncHeight] = useState(1.2);
  const [incLength, setIncLength] = useState(3.0);
  const [incAnimPos, setIncAnimPos] = useState(0.32);
  const [isPushing, setIsPushing] = useState(false);

  // State parameter Tuas
  const [leverType, setLeverType] = useState<1 | 2 | 3>(1);
  const [leverMass, setLeverMass] = useState(40);
  const [leverLb, setLeverLb] = useState(0.5);
  const [leverLk, setLeverLk] = useState(1.5);
  const [leverTilt, setLeverTilt] = useState(0);

  // State Katrol (ringkas)
  const [pulleyType, setPulleyType] = useState<'tetap' | 'bebas' | 'majemuk'>('tetap');
  const [pulleyMass, setPulleyMass] = useState(30);
  const [compoundRopes, setCompoundRopes] = useState(3);

  // State Roda Berporos (ringkas)
  const [wheelMass, setWheelMass] = useState(40);
  const [wheelR, setWheelR] = useState(35);
  const [axleR, setAxleR] = useState(7);

  const [flashMsg, setFlashMsg] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const incCalc = calculateInclinedPlane(incMass, incHeight, Math.max(incHeight + 0.3, incLength));
  const leverCalc = calculateLever(leverMass, leverLb, leverLk);
  const pulleyCalc = calculatePulley(pulleyMass, pulleyType, compoundRopes);
  const wheelCalc = calculateWheelAxle(wheelMass, wheelR, axleR);

  // Animasi dorong beban Bidang Miring
  useEffect(() => {
    if (!isPushing) return;
    let raf = 0;
    let p = 0.1;
    const step = () => {
      p += 0.02;
      if (p >= 0.85) {
        setIncAnimPos(0.85);
        setIsPushing(false);
        return;
      }
      setIncAnimPos(p);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPushing]);

  // Render Canvas sesuai tab aktif
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 310;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = '#F8FBF9';
    ctx.fillRect(0, 0, W, H);

    // Grid latar halus
    ctx.strokeStyle = '#E6EFE9';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 40; gy < H; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    if (activeTool === 'bidang_miring') {
      const groundY = 262;
      const rightX = 560;
      const pxPerM = 74;
      const topY = groundY - incCalc.safeHeight * pxPerM;
      const horizM = Math.sqrt(
        Math.max(0.2, incCalc.safeLength * incCalc.safeLength - incCalc.safeHeight * incCalc.safeHeight)
      );
      const startX = Math.max(46, rightX - horizM * pxPerM);

      // Tanah
      ctx.fillStyle = '#DCECE2';
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      // Penyangga tinggi (bak truk / teras)
      ctx.fillStyle = '#EAF1EC';
      ctx.fillRect(rightX, topY, 54, groundY - topY);
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2;
      ctx.strokeRect(rightX, topY, 54, groundY - topY);

      // Segitiga bidang miring
      ctx.fillStyle = '#E2ECE6';
      ctx.beginPath();
      ctx.moveTo(startX, groundY);
      ctx.lineTo(rightX, groundY);
      ctx.lineTo(rightX, topY);
      ctx.closePath();
      ctx.fill();

      // Papan miring
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, groundY);
      ctx.lineTo(rightX, topY);
      ctx.stroke();

      // Label h dan s
      ctx.fillStyle = '#047857';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillText(`h = ${incCalc.safeHeight.toFixed(1)} m`, rightX - 78, (groundY + topY) / 2);

      const midX = (startX + rightX) / 2;
      const midY = (groundY + topY) / 2;
      ctx.fillStyle = '#92400E';
      ctx.fillText(`s = ${incCalc.safeLength.toFixed(1)} m · θ = ${incCalc.angleDeg}°`, midX - 65, midY + 28);

      // Peti beban bergerak di atas papan
      const bx = startX + (rightX - startX) * incAnimPos;
      const by = groundY + (topY - groundY) * incAnimPos;
      const angle = Math.atan2(topY - groundY, rightX - startX);

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(angle);
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.fillRect(-24, -40, 48, 36);
      ctx.strokeRect(-24, -40, 48, 36);

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${incMass} kg`, 0, -18);

      // Vektor gaya dorong F sejajar bidang
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(26, -22);
      ctx.lineTo(78, -22);
      ctx.stroke();
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.moveTo(84, -22);
      ctx.lineTo(74, -27);
      ctx.lineTo(74, -17);
      ctx.closePath();
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillText(`F = ${incCalc.forceN} N`, 30, -30);
      ctx.restore();

      // Vektor berat W ke bawah dari peti
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, by - 20);
      ctx.lineTo(bx, by + 30);
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(bx, by + 35);
      ctx.lineTo(bx - 5, by + 26);
      ctx.lineTo(bx + 5, by + 26);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillText(`W = ${incCalc.weightN} N`, bx + 8, by + 26);
    } else if (activeTool === 'tuas') {
      const groundY = 250;
      const beamY = 175;
      ctx.fillStyle = '#DCECE2';
      ctx.fillRect(0, groundY, W, H - groundY);

      // Posisi T, W, F berdasarkan jenis tuas 1/2/3
      let tx = 220;
      let wx = 110;
      let fx = 490;
      const scale = 115;

      if (leverType === 1) {
        tx = 250;
        wx = tx - leverLb * scale;
        fx = tx + leverLk * scale;
      } else if (leverType === 2) {
        tx = 110;
        wx = tx + leverLb * scale;
        fx = tx + Math.max(leverLb + 0.3, leverLk) * scale;
      } else {
        tx = 110;
        fx = tx + leverLk * scale * 0.65;
        wx = tx + Math.max(leverLk * 0.65 + 0.4, leverLb) * scale;
      }

      // Clamp agar tetap dalam kanvas
      wx = Math.max(60, Math.min(W - 60, wx));
      fx = Math.max(60, Math.min(W - 60, fx));
      const minX = Math.min(tx, wx, fx) - 35;
      const maxX = Math.max(tx, wx, fx) + 35;

      // Titik tumpu segitiga
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.moveTo(tx, beamY + 6);
      ctx.lineTo(tx - 20, groundY);
      ctx.lineTo(tx + 20, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#065F46';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tumpu (T)', tx, groundY + 20);

      // Batang tuas dengan sedikit tilt animasi
      ctx.save();
      ctx.translate(tx, beamY);
      ctx.rotate((leverTilt * Math.PI) / 180);

      ctx.fillStyle = '#1E293B';
      ctx.fillRect(minX - tx, -5, maxX - minX, 10);

      // Beban W
      const relW = wx - tx;
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.fillRect(relW - 22, -46, 44, 40);
      ctx.strokeRect(relW - 22, -46, 44, 40);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillText(`${leverMass} kg`, relW, -22);
      ctx.fillStyle = '#B45309';
      ctx.fillText(`W=${leverCalc.weightN}N`, relW, -54);

      // Kuasa F
      const relF = fx - tx;
      const pushUp = leverType === 2 || leverType === 3;
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      if (pushUp) {
        ctx.moveTo(relF, -6);
        ctx.lineTo(relF, -66);
      } else {
        ctx.moveTo(relF, -68);
        ctx.lineTo(relF, -8);
      }
      ctx.stroke();
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      if (pushUp) {
        ctx.moveTo(relF, -72);
        ctx.lineTo(relF - 6, -60);
        ctx.lineTo(relF + 6, -60);
      } else {
        ctx.moveTo(relF, -4);
        ctx.lineTo(relF - 6, -16);
        ctx.lineTo(relF + 6, -16);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillText(`F=${leverCalc.forceN}N`, relF, -78);
      ctx.restore();

      // Garis jarak lb & lk
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, beamY + 26);
      ctx.lineTo(wx, beamY + 26);
      ctx.stroke();
      ctx.fillStyle = '#B45309';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`lb=${leverLb.toFixed(1)}m`, (tx + wx) / 2, beamY + 42);

      ctx.strokeStyle = '#0284C7';
      ctx.beginPath();
      ctx.moveTo(tx, beamY + 50);
      ctx.lineTo(fx, beamY + 50);
      ctx.stroke();
      ctx.fillStyle = '#0284C7';
      ctx.fillText(`lk=${leverLk.toFixed(1)}m`, (tx + fx) / 2, beamY + 66);
    } else if (activeTool === 'katrol') {
      // Balok penyangga atas
      ctx.fillStyle = '#475569';
      ctx.fillRect(140, 26, 360, 14);

      if (pulleyType === 'tetap') {
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(320, 40);
        ctx.lineTo(320, 90);
        ctx.stroke();

        ctx.fillStyle = '#EAF1EC';
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(320, 90, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tali
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(288, 90);
        ctx.lineTo(288, 200);
        ctx.moveTo(352, 90);
        ctx.lineTo(352, 225);
        ctx.stroke();

        // Beban
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(262, 200, 52, 44);
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`W=${pulleyCalc.weightN}N`, 288, 226);

        // Tarikan F ke bawah
        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.moveTo(352, 238);
        ctx.lineTo(345, 222);
        ctx.lineTo(359, 222);
        ctx.closePath();
        ctx.fill();
        ctx.fillText(`F=${pulleyCalc.forceN}N (KM=1)`, 426, 180);
      } else if (pulleyType === 'bebas') {
        // Tali kiri ke balok atas, tali kanan ditarik ke atas
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(286, 40);
        ctx.lineTo(286, 150);
        ctx.moveTo(350, 150);
        ctx.lineTo(350, 72);
        ctx.stroke();

        ctx.fillStyle = '#EAF1EC';
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(318, 150, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(318, 182);
        ctx.lineTo(318, 210);
        ctx.stroke();

        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(290, 210, 56, 44);
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`W=${pulleyCalc.weightN}N`, 318, 236);

        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.moveTo(350, 58);
        ctx.lineTo(343, 74);
        ctx.lineTo(357, 74);
        ctx.closePath();
        ctx.fill();
        ctx.fillText(`F=${pulleyCalc.forceN}N (KM=2)`, 430, 95);
      } else {
        // Katrol majemuk
        ctx.fillStyle = '#EAF1EC';
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(300, 82, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(300, 165, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tali penahan sebanyak compoundRopes
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < compoundRopes; i++) {
          const rx = 278 + i * 14;
          ctx.beginPath();
          ctx.moveTo(rx, 82);
          ctx.lineTo(rx, 165);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(332, 82);
        ctx.lineTo(366, 200);
        ctx.stroke();

        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(272, 208, 56, 42);
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`W=${pulleyCalc.weightN}N`, 300, 233);

        ctx.fillStyle = '#0284C7';
        ctx.fillText(`Jumlah tali penahan = ${compoundRopes}`, 465, 130);
        ctx.fillText(`F = ${pulleyCalc.forceN} N (KM=${compoundRopes})`, 465, 152);
      }
    } else {
      // Roda berporos
      const cx = 270;
      const cy = 152;
      const drawWheelR = wheelR * 2.1;
      const drawAxleR = axleR * 2.1;

      ctx.fillStyle = '#EAF1EC';
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, drawWheelR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, drawAxleR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();

      // Garis R dan r
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + drawWheelR, cy);
      ctx.stroke();

      ctx.strokeStyle = '#D97706';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - drawAxleR);
      ctx.stroke();

      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#0284C7';
      ctx.fillText(`R = ${wheelR} cm`, cx + drawWheelR + 14, cy + 4);
      ctx.fillStyle = '#B45309';
      ctx.fillText(`r = ${axleR} cm`, cx + 10, cy - drawAxleR - 8);
      ctx.fillStyle = '#0F172A';
      ctx.fillText(`W = ${wheelCalc.weightN} N`, 470, 120);
      ctx.fillStyle = '#0284C7';
      ctx.fillText(`F = ${wheelCalc.forceN} N`, 470, 145);
      ctx.fillStyle = '#059669';
      ctx.fillText(`KM = ${wheelCalc.km}×`, 470, 170);
    }
  }, [
    activeTool,
    incMass,
    incCalc,
    incAnimPos,
    leverType,
    leverMass,
    leverLb,
    leverLk,
    leverTilt,
    leverCalc,
    pulleyType,
    compoundRopes,
    pulleyCalc,
    wheelR,
    axleR,
    wheelCalc,
  ]);

  const handleRecordInclined = () => {
    const newTrial: InclinedTrial = {
      id: `inc_${Date.now()}`,
      massKg: incMass,
      weightN: incCalc.weightN,
      heightM: incCalc.safeHeight,
      lengthM: incCalc.safeLength,
      forceN: incCalc.forceN,
      km: incCalc.km,
      workJ: incCalc.workJ,
      angleDeg: incCalc.angleDeg,
    };
    onRecordInclined(newTrial);
    setFlashMsg(`Data simulasi Bidang Miring #${inclinedTrials.length + 1} berhasil direkam!`);
    setTimeout(() => setFlashMsg(''), 2500);
  };

  const handleRecordLever = () => {
    const newTrial: LeverTrial = {
      id: `lev_${Date.now()}`,
      leverType,
      massKg: leverMass,
      weightN: leverCalc.weightN,
      lbM: leverCalc.safeLb,
      lkM: leverCalc.safeLk,
      forceN: leverCalc.forceN,
      km: leverCalc.km,
    };
    onRecordLever(newTrial);
    setLeverTilt(-3);
    setTimeout(() => setLeverTilt(0), 350);
    setFlashMsg(`Data simulasi Tuas #${leverTrials.length + 1} berhasil direkam!`);
    setTimeout(() => setFlashMsg(''), 2500);
  };

  const totalTrials = inclinedTrials.length + leverTrials.length;

  return (
    <div className="space-y-5">
      {/* Asumsi Simulasi wajib terlihat jelas */}
      <div className="rounded-xl border border-[#D5E2DA] bg-[#EAF1EC]/60 p-4">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
          <div className="text-xs leading-relaxed text-[#0F172A]">
            <p className="font-semibold text-[#065F46]">Asumsi &amp; Keterbatasan Simulasi Lab Maya</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#334155]">
              {APP_CONFIG.simulationAssumptions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Tab pemilih alat Lab Maya */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#D5E2DA] bg-[#EAF1EC] p-1.5" role="tablist">
        {(
          [
            { id: 'bidang_miring', label: 'Bidang Miring (Mendalam)' },
            { id: 'tuas', label: 'Tuas / Pengungkit (Mendalam)' },
            { id: 'katrol', label: 'Katrol (Ringkas)' },
            { id: 'roda_poros', label: 'Roda Berporos (Ringkas)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTool === tab.id}
            onClick={() => onChangeTool(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTool === tab.id
                ? 'bg-white text-[#059669] shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Left Zone: Canvas Stage */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#D5E2DA] bg-white p-3">
          <canvas
            ref={canvasRef}
            className="w-full h-auto rounded-lg"
            aria-label="Kanvas simulasi interaktif pesawat sederhana"
          />

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#EAF1EC] pt-3 sm:grid-cols-4">
            {activeTool === 'bidang_miring' && (
              <>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Berat Beban (W)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0F172A]">{incCalc.weightN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Gaya Kuasa (F)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0284C7]">{incCalc.forceN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Keuntungan (KM)</div>
                  <div className="font-mono-num text-sm font-bold text-[#059669]">{incCalc.km}×</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Usaha (W×h = F×s)</div>
                  <div className="font-mono-num text-sm font-bold text-[#D97706]">{incCalc.workJ} J</div>
                </div>
              </>
            )}

            {activeTool === 'tuas' && (
              <>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Berat Beban (W)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0F172A]">{leverCalc.weightN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Gaya Kuasa (F)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0284C7]">{leverCalc.forceN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Keuntungan (KM)</div>
                  <div className="font-mono-num text-sm font-bold text-[#059669]">{leverCalc.km}×</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Rasio Lengan</div>
                  <div className="font-mono-num text-sm font-bold text-[#0F172A]">
                    {leverLk.toFixed(1)}:{leverLb.toFixed(1)}
                  </div>
                </div>
              </>
            )}

            {activeTool === 'katrol' && (
              <>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Berat Beban (W)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0F172A]">{pulleyCalc.weightN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Gaya Kuasa (F)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0284C7]">{pulleyCalc.forceN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Keuntungan (KM)</div>
                  <div className="font-mono-num text-sm font-bold text-[#059669]">{pulleyCalc.km}×</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Jenis Katrol</div>
                  <div className="text-sm font-bold text-[#0F172A] capitalize">{pulleyType}</div>
                </div>
              </>
            )}

            {activeTool === 'roda_poros' && (
              <>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Berat Beban (W)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0F172A]">{wheelCalc.weightN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Gaya Kuasa (F)</div>
                  <div className="font-mono-num text-sm font-bold text-[#0284C7]">{wheelCalc.forceN} N</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Keuntungan (KM)</div>
                  <div className="font-mono-num text-sm font-bold text-[#059669]">{wheelCalc.km}×</div>
                </div>
                <div className="rounded-lg bg-[#F6F9F7] p-2">
                  <div className="text-[11px] text-[#64748B]">Perbandingan R:r</div>
                  <div className="font-mono-num text-sm font-bold text-[#0F172A]">
                    {wheelR}:{axleR}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Zone: Control Deck */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#D5E2DA] bg-white p-4 space-y-4">
          {activeTool === 'bidang_miring' && (
            <>
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">Kontrol Bidang Miring</h3>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="inc-mass">Massa Karung Beban (m)</label>
                    <span className="font-mono-num text-[#059669]">{incMass} kg</span>
                  </div>
                  <input
                    id="inc-mass"
                    type="range"
                    min={APP_CONFIG.simulationBounds.inclined.massMin}
                    max={APP_CONFIG.simulationBounds.inclined.massMax}
                    step={APP_CONFIG.simulationBounds.inclined.massStep}
                    value={incMass}
                    onChange={(e) => setIncMass(Number(e.target.value))}
                    className="lab-slider mt-1.5"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="inc-height">Ketinggian Bak (h)</label>
                    <span className="font-mono-num text-[#059669]">{incHeight.toFixed(1)} m</span>
                  </div>
                  <input
                    id="inc-height"
                    type="range"
                    min={APP_CONFIG.simulationBounds.inclined.heightMin}
                    max={APP_CONFIG.simulationBounds.inclined.heightMax}
                    step={APP_CONFIG.simulationBounds.inclined.heightStep}
                    value={incHeight}
                    onChange={(e) => {
                      const nextH = Number(e.target.value);
                      setIncHeight(nextH);
                      if (incLength <= nextH + 0.3) {
                        setIncLength(Math.min(6.0, Number((nextH + 0.5).toFixed(1))));
                      }
                    }}
                    className="lab-slider mt-1.5"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="inc-length">Panjang Papan Lintasan (s)</label>
                    <span className="font-mono-num text-[#0284C7]">{incCalc.safeLength.toFixed(1)} m</span>
                  </div>
                  <input
                    id="inc-length"
                    type="range"
                    min={Math.max(1.5, Number((incHeight + 0.5).toFixed(1)))}
                    max={APP_CONFIG.simulationBounds.inclined.lengthMax}
                    step={APP_CONFIG.simulationBounds.inclined.lengthStep}
                    value={incCalc.safeLength}
                    onChange={(e) => setIncLength(Number(e.target.value))}
                    className="lab-slider mt-1.5"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPushing(true)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] px-3 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#EAF1EC] whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Simulasi Dorong
                  </button>
                  <button
                    type="button"
                    onClick={handleRecordInclined}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#059669] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#047857] whitespace-nowrap"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Rekam Data
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTool === 'tuas' && (
            <>
              <div className="space-y-3.5">
                <h3 className="text-base font-bold text-[#0F172A]">Kontrol Tuas / Pengungkit</h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {([1, 2, 3] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setLeverType(t)}
                      className={`rounded-lg border py-1.5 text-xs font-semibold ${
                        leverType === t
                          ? 'border-[#059669] bg-[#EAF1EC] text-[#065F46]'
                          : 'border-[#D5E2DA] text-[#475569]'
                      }`}
                    >
                      Tuas Jenis {t}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="lev-mass">Massa Beban (m)</label>
                    <span className="font-mono-num text-[#059669]">{leverMass} kg</span>
                  </div>
                  <input
                    id="lev-mass"
                    type="range"
                    min={APP_CONFIG.simulationBounds.lever.massMin}
                    max={APP_CONFIG.simulationBounds.lever.massMax}
                    step={APP_CONFIG.simulationBounds.lever.massStep}
                    value={leverMass}
                    onChange={(e) => setLeverMass(Number(e.target.value))}
                    className="lab-slider mt-1"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="lev-lb">Lengan Beban (lb)</label>
                    <span className="font-mono-num text-[#D97706]">{leverLb.toFixed(1)} m</span>
                  </div>
                  <input
                    id="lev-lb"
                    type="range"
                    min={APP_CONFIG.simulationBounds.lever.lbMin}
                    max={APP_CONFIG.simulationBounds.lever.lbMax}
                    step={APP_CONFIG.simulationBounds.lever.lbStep}
                    value={leverLb}
                    onChange={(e) => setLeverLb(Number(e.target.value))}
                    className="lab-slider mt-1"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="lev-lk">Lengan Kuasa (lk)</label>
                    <span className="font-mono-num text-[#0284C7]">{leverLk.toFixed(1)} m</span>
                  </div>
                  <input
                    id="lev-lk"
                    type="range"
                    min={APP_CONFIG.simulationBounds.lever.lkMin}
                    max={APP_CONFIG.simulationBounds.lever.lkMax}
                    step={APP_CONFIG.simulationBounds.lever.lkStep}
                    value={leverLk}
                    onChange={(e) => setLeverLk(Number(e.target.value))}
                    className="lab-slider mt-1"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleRecordLever}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#047857]"
              >
                <PlusCircle className="h-4 w-4" />
                Rekam Data Tuas
              </button>
            </>
          )}

          {activeTool === 'katrol' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#0F172A]">Demonstrator Katrol (Ringkas)</h3>
              <div className="grid grid-cols-3 gap-1.5">
                {(['tetap', 'bebas', 'majemuk'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPulleyType(pt)}
                    className={`rounded-lg border py-2 text-xs font-semibold capitalize ${
                      pulleyType === pt
                        ? 'border-[#059669] bg-[#EAF1EC] text-[#065F46]'
                        : 'border-[#D5E2DA] text-[#475569]'
                    }`}
                  >
                    Katrol {pt}
                  </button>
                ))}
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="pul-mass">Massa Beban (m)</label>
                  <span className="font-mono-num text-[#059669]">{pulleyMass} kg</span>
                </div>
                <input
                  id="pul-mass"
                  type="range"
                  min={10}
                  max={80}
                  step={10}
                  value={pulleyMass}
                  onChange={(e) => setPulleyMass(Number(e.target.value))}
                  className="lab-slider mt-1.5"
                />
              </div>
              {pulleyType === 'majemuk' && (
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="pul-ropes">Jumlah Tali Penahan (n)</label>
                    <span className="font-mono-num text-[#0284C7]">{compoundRopes} tali</span>
                  </div>
                  <input
                    id="pul-ropes"
                    type="range"
                    min={2}
                    max={4}
                    step={1}
                    value={compoundRopes}
                    onChange={(e) => setCompoundRopes(Number(e.target.value))}
                    className="lab-slider mt-1.5"
                  />
                </div>
              )}
              <p className="rounded-lg bg-[#F6F9F7] p-3 text-xs leading-relaxed text-[#475569]">
                Katrol tetap mengubah arah gaya tarik ke bawah (KM = 1). Katrol bebas dan majemuk membagi beban ke beberapa tali penahan sehingga gaya kuasa F menjadi lebih ringan.
              </p>
            </div>
          )}

          {activeTool === 'roda_poros' && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#0F172A]">Demonstrator Roda Berporos (Ringkas)</h3>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="wh-mass">Massa Beban (m)</label>
                  <span className="font-mono-num text-[#059669]">{wheelMass} kg</span>
                </div>
                <input
                  id="wh-mass"
                  type="range"
                  min={10}
                  max={60}
                  step={5}
                  value={wheelMass}
                  onChange={(e) => setWheelMass(Number(e.target.value))}
                  className="lab-slider mt-1.5"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="wh-r">Jari-jari Roda Luar (R)</label>
                  <span className="font-mono-num text-[#0284C7]">{wheelR} cm</span>
                </div>
                <input
                  id="wh-r"
                  type="range"
                  min={20}
                  max={50}
                  step={5}
                  value={wheelR}
                  onChange={(e) => setWheelR(Number(e.target.value))}
                  className="lab-slider mt-1.5"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="ax-r">Jari-jari Poros (r)</label>
                  <span className="font-mono-num text-[#D97706]">{axleR} cm</span>
                </div>
                <input
                  id="ax-r"
                  type="range"
                  min={4}
                  max={15}
                  step={1}
                  value={axleR}
                  onChange={(e) => setAxleR(Number(e.target.value))}
                  className="lab-slider mt-1.5"
                />
              </div>
              <p className="rounded-lg bg-[#F6F9F7] p-3 text-xs leading-relaxed text-[#475569]">
                Semakin besar perbandingan R terhadap r, semakin besar Keuntungan Mekanis (KM = R/r) sehingga engkol roda terasa lebih ringan diputar.
              </p>
            </div>
          )}

          {flashMsg && (
            <div className="rounded-lg border border-[#059669]/40 bg-[#EAF1EC] px-3 py-2 text-xs font-semibold text-[#065F46]">
              {flashMsg}
            </div>
          )}
        </div>
      </div>

      {/* Tabel Data Simulasi */}
      <div className="rounded-xl border border-[#D5E2DA] bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">Tabel Data Simulasi Percobaan</h3>
            <p className="text-xs text-[#475569]">
              Label: <strong>Data Simulasi</strong> · Total terekam:{' '}
              <span className="font-mono-num font-bold text-[#059669]">{totalTrials}</span> / minimal 3 percobaan
            </p>
          </div>
        </div>

        {inclinedTrials.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Data Simulasi Bidang Miring
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D5E2DA] bg-[#F6F9F7] text-[#475569]">
                    <th className="px-3 py-2">No</th>
                    <th className="px-3 py-2">Massa (kg)</th>
                    <th className="px-3 py-2">Berat W (N)</th>
                    <th className="px-3 py-2">Tinggi h (m)</th>
                    <th className="px-3 py-2">Panjang s (m)</th>
                    <th className="px-3 py-2">Gaya F (N)</th>
                    <th className="px-3 py-2">KM</th>
                    <th className="px-3 py-2">Usaha (J)</th>
                    <th className="px-3 py-2">Aksi</th>
                  </tr>
                </thead>
                <tbody className="font-mono-num">
                  {inclinedTrials.map((tr, i) => (
                    <tr key={tr.id} className="border-b border-[#EAF1EC]">
                      <td className="px-3 py-2">{i + 1}</td>
                      <td className="px-3 py-2">{tr.massKg}</td>
                      <td className="px-3 py-2">{tr.weightN}</td>
                      <td className="px-3 py-2">{tr.heightM.toFixed(1)}</td>
                      <td className="px-3 py-2">{tr.lengthM.toFixed(1)}</td>
                      <td className="px-3 py-2 font-semibold text-[#0284C7]">{tr.forceN}</td>
                      <td className="px-3 py-2 font-semibold text-[#059669]">{tr.km}×</td>
                      <td className="px-3 py-2">{tr.workJ}</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => onDeleteInclined(tr.id)}
                          aria-label={`Hapus data bidang miring nomor ${i + 1}`}
                          className="rounded p-1 text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {leverTrials.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Data Simulasi Tuas / Pengungkit
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D5E2DA] bg-[#F6F9F7] text-[#475569]">
                    <th className="px-3 py-2">No</th>
                    <th className="px-3 py-2">Jenis</th>
                    <th className="px-3 py-2">Massa (kg)</th>
                    <th className="px-3 py-2">Berat W (N)</th>
                    <th className="px-3 py-2">lb (m)</th>
                    <th className="px-3 py-2">lk (m)</th>
                    <th className="px-3 py-2">Gaya F (N)</th>
                    <th className="px-3 py-2">KM</th>
                    <th className="px-3 py-2">Aksi</th>
                  </tr>
                </thead>
                <tbody className="font-mono-num">
                  {leverTrials.map((tr, i) => (
                    <tr key={tr.id} className="border-b border-[#EAF1EC]">
                      <td className="px-3 py-2">{i + 1}</td>
                      <td className="px-3 py-2">Jenis {tr.leverType}</td>
                      <td className="px-3 py-2">{tr.massKg}</td>
                      <td className="px-3 py-2">{tr.weightN}</td>
                      <td className="px-3 py-2">{tr.lbM.toFixed(1)}</td>
                      <td className="px-3 py-2">{tr.lkM.toFixed(1)}</td>
                      <td className="px-3 py-2 font-semibold text-[#0284C7]">{tr.forceN}</td>
                      <td className="px-3 py-2 font-semibold text-[#059669]">{tr.km}×</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => onDeleteLever(tr.id)}
                          aria-label={`Hapus data tuas nomor ${i + 1}`}
                          className="rounded p-1 text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {totalTrials === 0 && (
          <p className="rounded-lg border border-dashed border-[#D5E2DA] bg-[#F6F9F7] p-4 text-center text-xs text-[#64748B]">
            Belum ada data percobaan. Ubah slider panjang papan (s) atau lengan kuasa (lk), lalu tekan <strong>Rekam Data</strong> minimal 3 kali agar pola grafiknya muncul di Misi 4.
          </p>
        )}
      </div>
    </div>
  );
};
