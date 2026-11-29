import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { APP_CONFIG } from '../config/appConfig';
import { StudentMissionState } from '../types/mission';
import { evaluateRampDesign } from './physics';

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'Siswa';
}

export function exportStudentLkpdPdf(
  state: StudentMissionState,
  chartDataUrl: string | null
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const usableWidth = pageWidth - margin * 2;
  let cursorY = 16;

  const ensureSpace = (neededMm: number) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    if (cursorY + neededMm > pageHeight - 16) {
      doc.addPage();
      cursorY = 16;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(234, 241, 236);
    doc.rect(margin, cursorY, usableWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(6, 95, 70);
    doc.text(title, margin + 3, cursorY + 5.5);
    cursorY += 11;
    doc.setTextColor(15, 23, 42);
  };

  const addWrappedPair = (label: string, value: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const labelLines = doc.splitTextToSize(label, usableWidth);
    ensureSpace(labelLines.length * 4.5 + 8);
    doc.text(labelLines, margin, cursorY);
    cursorY += labelLines.length * 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const textVal = value && value.trim().length > 0 ? value.trim() : '-';
    const valLines = doc.splitTextToSize(textVal, usableWidth);
    ensureSpace(valLines.length * 4.5 + 4);
    doc.text(valLines, margin, cursorY);
    cursorY += valLines.length * 4.5 + 3;
  };

  // Judul Dokumen
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(5, 150, 105);
  doc.text('LEMBAR KERJA PESERTA DIDIK (LKPD) DIGITAL', margin, cursorY);
  cursorY += 6;
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `${APP_CONFIG.schoolName} · ${APP_CONFIG.subject} (${APP_CONFIG.gradePhase}) · Topik: ${APP_CONFIG.topic}`,
    margin,
    cursorY
  );
  cursorY += 7;

  // Garis pemisah
  doc.setDrawColor(213, 226, 218);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 6;

  // Identitas Siswa
  addSectionTitle('Identitas Peserta Didik & Tujuan Pembelajaran');
  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2.5 },
    headStyles: { fillColor: [5, 150, 105], textColor: 255 },
    body: [
      ['Nama Siswa', state.student.name || '-', 'Kelas / Fase', `${state.student.className} (Fase D)`],
      ['No. Absen', state.student.absentNo || '-', 'Tanggal', state.student.date || '-'],
    ],
  });
  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  APP_CONFIG.learningObjectives.forEach((tp) => {
    addWrappedPair(`${tp.code} — ${tp.label}`, tp.text);
  });

  // Misi 1
  addSectionTitle('Misi 1 · Temukan Masalah (Desa Harmoni)');
  addWrappedPair('Pertanyaan Penyelidikan Siswa:', state.mission1.researchQuestion);
  addWrappedPair('Dugaan Awal (Hipotesis):', state.mission1.hypothesis);

  // Misi 2
  addSectionTitle('Misi 2 · Pelajari Konsep & Mini-Kuis');
  const m2CorrectCount = APP_CONFIG.mission2Quiz.filter(
    (q) => state.mission2.answers[q.id] === q.correctIndex
  ).length;
  addWrappedPair(
    'Ringkasan Mini-Kuis Konsep:',
    `Terjawab benar ${m2CorrectCount} dari ${APP_CONFIG.mission2Quiz.length} soal konsep.`
  );

  // Misi 3
  addSectionTitle('Misi 3 · Lab Maya (Data Simulasi)');
  addWrappedPair('Variabel Bebas (yang diubah):', state.mission3.independentVar);
  addWrappedPair('Variabel Terikat (yang diamati/diukur):', state.mission3.dependentVar);
  addWrappedPair('Variabel Kontrol (yang dibuat tetap):', state.mission3.controlVar);
  addWrappedPair('Catatan Pengamatan Lab Maya:', state.mission3.observationNote);

  if (state.mission3.inclinedTrials.length > 0) {
    ensureSpace(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('Tabel Data Simulasi: Bidang Miring (Data Simulasi)', margin, cursorY);
    cursorY += 3;
    autoTable(doc, {
      startY: cursorY,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8.5, cellPadding: 2 },
      headStyles: { fillColor: [2, 132, 199], textColor: 255 },
      head: [['No', 'Massa (kg)', 'Berat W (N)', 'Tinggi h (m)', 'Panjang s (m)', 'Gaya F (N)', 'KM', 'Usaha (J)']],
      body: state.mission3.inclinedTrials.map((t, i) => [
        String(i + 1),
        String(t.massKg),
        String(t.weightN),
        t.heightM.toFixed(1),
        t.lengthM.toFixed(1),
        String(t.forceN),
        `${t.km}x`,
        String(t.workJ),
      ]),
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;
  }

  if (state.mission3.leverTrials.length > 0) {
    ensureSpace(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('Tabel Data Simulasi: Tuas / Pengungkit (Data Simulasi)', margin, cursorY);
    cursorY += 3;
    autoTable(doc, {
      startY: cursorY,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8.5, cellPadding: 2 },
      headStyles: { fillColor: [5, 150, 105], textColor: 255 },
      head: [['No', 'Jenis', 'Massa (kg)', 'Berat W (N)', 'lb (m)', 'lk (m)', 'Gaya F (N)', 'KM']],
      body: state.mission3.leverTrials.map((t, i) => [
        String(i + 1),
        `Jenis ${t.leverType}`,
        String(t.massKg),
        String(t.weightN),
        t.lbM.toFixed(1),
        t.lkM.toFixed(1),
        String(t.forceN),
        `${t.km}x`,
      ]),
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;
  }

  // Misi 4 & Grafik Canvas
  addSectionTitle('Misi 4 · Olah Data & Grafik Simulasi');
  if (chartDataUrl) {
    ensureSpace(64);
    const imgH = 56;
    const imgW = 115;
    doc.addImage(chartDataUrl, 'PNG', margin, cursorY, imgW, imgH);
    cursorY += imgH + 4;
  }
  addWrappedPair('Interpretasi Pola Hubungan Variabel:', state.mission4.patternInterpretation);

  // Misi 5
  addSectionTitle('Misi 5 · Rekayasa Ramp Kursi Roda Balai Desa');
  const rampEval = evaluateRampDesign(state.mission5.rampLengthM);
  addWrappedPair(
    'Spesifikasi Desain Ramp:',
    `Panjang lintasan s = ${state.mission5.rampLengthM.toFixed(1)} m, Tinggi h = 0,8 m, Gaya Dorong F = ${rampEval.forceN} N, KM = ${rampEval.km}x, Sudut = ${rampEval.angleDeg} deg, Permukaan = ${state.mission5.surfaceOption.replace('_', ' ')} (${rampEval.passed ? 'LOLOS UJI' : 'PERLU PERBAIKAN'}).`
  );
  addWrappedPair('Alasan Ilmiah Desain:', state.mission5.designRationale);
  addWrappedPair('Prediksi Keberhasilan di Lapangan:', state.mission5.designPrediction);

  // Misi 6
  addSectionTitle('Misi 6 · Kesimpulan & Refleksi');
  addWrappedPair('Kesimpulan Terhadap Dugaan Awal:', state.mission6.hypothesisConclusion);
  addWrappedPair('Kaitan dengan Gotong Royong Kehidupan Sehari-hari:', state.mission6.gotongRoyongLink);
  addWrappedPair('Refleksi Diri:', state.mission6.selfReflection);

  // Misi 7 & Misi 8 Rekap
  addSectionTitle('Misi 7 & 8 · Evaluasi Akhir, Skor & Lencana');
  const evalCorrect = APP_CONFIG.mission7Evaluation.filter(
    (q) => state.mission7.answers[q.id] === q.correctIndex
  ).length;
  const evalScore = Math.round((evalCorrect / APP_CONFIG.mission7Evaluation.length) * 100);
  const badgeNames = APP_CONFIG.badges
    .filter((b) => state.badges.includes(b.id))
    .map((b) => b.name)
    .join(', ');

  addWrappedPair(
    'Hasil Evaluasi Akhir:',
    `Skor Evaluasi: ${evalScore}/100 (${evalCorrect} benar dari ${APP_CONFIG.mission7Evaluation.length} soal) · Total Poin Misi: ${state.points}`
  );
  addWrappedPair('Lencana yang Diperoleh:', badgeNames || 'Belum ada lencana');
  addWrappedPair('Tanggal Cetak LKPD:', new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }));

  const fileName = `LKPD_PesawatSederhana_${sanitizeFileName(state.student.name)}.pdf`;
  doc.save(fileName);
}
