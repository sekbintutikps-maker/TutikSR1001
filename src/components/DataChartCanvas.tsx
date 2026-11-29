import React, { useEffect, useRef } from 'react';
import { InclinedTrial, LeverTrial } from '../types/mission';

interface DataChartCanvasProps {
  source: 'bidang_miring' | 'tuas';
  inclinedTrials: InclinedTrial[];
  leverTrials: LeverTrial[];
  onChartReady?: (dataUrl: string) => void;
}

export const DataChartCanvas: React.FC<DataChartCanvasProps> = ({
  source,
  inclinedTrials,
  leverTrials,
  onChartReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 700;
    const height = 340;
    canvas.width = width;
    canvas.height = height;

    // Bersihkan latar
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    const padL = 68;
    const padR = 72;
    const padT = 46;
    const padB = 56;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const points =
      source === 'bidang_miring'
        ? [...inclinedTrials]
            .sort((a, b) => a.lengthM - b.lengthM)
            .map((t, i) => ({ x: t.lengthM, f: t.forceN, km: t.km, label: `#${i + 1}` }))
        : [...leverTrials]
            .sort((a, b) => a.lkM - b.lkM)
            .map((t, i) => ({ x: t.lkM, f: t.forceN, km: t.km, label: `#${i + 1}` }));

    // Judul grafik
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      source === 'bidang_miring'
        ? 'Grafik Data Simulasi: Panjang Papan (s) vs Gaya Kuasa (F) & KM'
        : 'Grafik Data Simulasi: Lengan Kuasa (lk) vs Gaya Kuasa (F) & KM',
      padL,
      24
    );

    if (points.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        'Belum ada data percobaan terekam. Rekam minimal 3 data di Lab Maya (Misi 3).',
        width / 2,
        height / 2
      );
      if (onChartReady) {
        onChartReady(canvas.toDataURL('image/png'));
      }
      return;
    }

    const minX = Math.min(...points.map((p) => p.x));
    const maxX = Math.max(...points.map((p) => p.x));
    const spanX = maxX - minX || 1;

    const maxF = Math.max(100, ...points.map((p) => p.f)) * 1.15;
    const maxKM = Math.max(2, ...points.map((p) => p.km)) * 1.2;

    // Grid horizontal
    ctx.strokeStyle = '#E2ECE6';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();

      const fTick = Math.round(maxF * (1 - i / 4));
      ctx.fillStyle = '#0284C7';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${fTick} N`, padL - 8, y + 4);

      const kmTick = (maxKM * (1 - i / 4)).toFixed(1);
      ctx.fillStyle = '#059669';
      ctx.textAlign = 'left';
      ctx.fillText(`${kmTick}×`, padL + plotW + 8, y + 4);
    }

    // Sumbu utama
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Label sumbu X
    ctx.fillStyle = '#334155';
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      source === 'bidang_miring' ? 'Panjang Lintasan s (meter)' : 'Panjang Lengan Kuasa lk (meter)',
      padL + plotW / 2,
      height - 12
    );

    const getX = (x: number) =>
      points.length === 1 ? padL + plotW / 2 : padL + ((x - minX) / spanX) * plotW;
    const getYF = (f: number) => padT + plotH - (f / maxF) * plotH;
    const getYKM = (km: number) => padT + plotH - (km / maxKM) * plotH;

    // Garis Gaya Kuasa F (Cerulean)
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = getX(p.x);
      const py = getYF(p.f);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Garis KM (Emerald, garis putus-putus untuk aksesibilitas ganda)
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = getX(p.x);
      const py = getYKM(p.km);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Titik data & label sumbu X
    points.forEach((p) => {
      const px = getX(p.x);
      const pyF = getYF(p.f);
      const pyKM = getYKM(p.km);

      // Tick X
      ctx.fillStyle = '#475569';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${p.x}m`, px, padT + plotH + 18);

      // Titik lingkaran F
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.arc(px, pyF, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0369A1';
      ctx.fillText(`${p.f}N`, px, pyF - 10);

      // Titik persegi KM
      ctx.fillStyle = '#059669';
      ctx.fillRect(px - 4.5, pyKM - 4.5, 9, 9);
      ctx.fillStyle = '#047857';
      ctx.fillText(`${p.km}x`, px, pyKM + 16);
    });

    // Legenda kanan atas
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.arc(width - 210, 20, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Gaya Kuasa F (N)', width - 200, 24);

    ctx.fillStyle = '#059669';
    ctx.fillRect(width - 96, 15.5, 9, 9);
    ctx.fillText('KM (×)', width - 82, 24);

    if (onChartReady) {
      onChartReady(canvas.toDataURL('image/png'));
    }
  }, [source, inclinedTrials, leverTrials, onChartReady]);

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#D5E2DA] bg-white p-3">
      <canvas
        ref={canvasRef}
        className="mx-auto block h-auto w-full max-w-[700px]"
        aria-label="Grafik otomatis data simulasi gaya kuasa dan keuntungan mekanis"
      />
    </div>
  );
};
