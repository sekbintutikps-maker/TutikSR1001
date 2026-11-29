/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  FileText,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Type,
  Volume2,
  VolumeX,
  AlertCircle,
} from 'lucide-react';
import { APP_CONFIG, QuizQuestion } from './config/appConfig';
import {
  clearSavedState,
  createInitialState,
  FontScale,
  InclinedTrial,
  LeverTrial,
  loadSavedState,
  persistState,
  StudentMissionState,
} from './types/mission';
import { soundFX } from './utils/sound';
import { evaluateRampDesign } from './utils/physics';
import {
  ConceptSvgDiagram,
  DetectiveMascot,
  MascotSpeech,
  VillageProblemIllustration,
} from './components/MascotAndIllustrations';
import { LabMayaSimulators } from './components/LabMayaSimulators';
import { DataChartCanvas } from './components/DataChartCanvas';
import { RampDesignerCanvas } from './components/RampDesignerCanvas';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { exportStudentLkpdPdf } from './utils/pdfExport';
import { downloadStandaloneHtml } from './utils/standaloneHtmlExport';

interface QuizBlockProps {
  questions: readonly QuizQuestion[];
  answers: Record<string, number | null>;
  wrongCounts: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number, isCorrect: boolean) => void;
  showExplanationImmediately?: boolean;
}

const TieredQuizBlock: React.FC<QuizBlockProps> = ({
  questions,
  answers,
  wrongCounts,
  onSelectAnswer,
  showExplanationImmediately = true,
}) => {
  return (
    <div className="space-y-4">
      {questions.map((q, idx) => {
        const chosen = answers[q.id];
        const hasChosen = typeof chosen === 'number';
        const isCorrect = hasChosen && chosen === q.correctIndex;
        const wrongCount = wrongCounts[q.id] || 0;

        return (
          <div key={q.id} className="rounded-xl border border-[#D5E2DA] bg-white p-4 space-y-3">
            <p className="text-sm font-semibold leading-relaxed text-[#0F172A]">
              {idx + 1}. {q.question}
            </p>
            <div className="grid gap-2">
              {q.options.map((opt, optIdx) => {
                const selected = chosen === optIdx;
                let styleClass =
                  'border-[#D5E2DA] bg-[#F6F9F7] text-[#0F172A] hover:bg-[#EAF1EC]';
                if (selected) {
                  styleClass = isCorrect
                    ? 'border-[#059669] bg-[#EAF1EC] text-[#065F46] font-semibold'
                    : 'border-[#D97706] bg-[#FEF3C7]/70 text-[#92400E] font-semibold';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => onSelectAnswer(q.id, optIdx, optIdx === q.correctIndex)}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${styleClass}`}
                  >
                    <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current text-xs font-bold">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            {hasChosen && isCorrect && showExplanationImmediately && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#059669]/40 bg-[#EAF1EC] p-3 text-xs leading-relaxed text-[#065F46]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                <div>
                  <strong>Tepat sekali!</strong> {q.explanation}
                </div>
              </div>
            )}

            {hasChosen && !isCorrect && (
              <div className="space-y-2 rounded-lg border border-[#D97706]/40 bg-[#FEF3C7]/50 p-3 text-xs leading-relaxed text-[#92400E]">
                <div className="flex items-center gap-2 font-semibold">
                  <HelpCircle className="h-4 w-4 shrink-0 text-[#D97706]" />
                  <span>Belum tepat. Coba perhatikan petunjuk berikut lalu pilih lagi:</span>
                </div>
                {wrongCount >= 1 && (
                  <p className="rounded bg-white/80 p-2 text-[#0F172A]">
                    <strong>Petunjuk 1:</strong> {q.hint1}
                  </p>
                )}
                {wrongCount >= 2 && (
                  <p className="rounded bg-white/80 p-2 text-[#0F172A]">
                    <strong>Petunjuk 2:</strong> {q.hint2}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export function App() {
  const [state, setState] = useState<StudentMissionState>(() => loadSavedState());
  const [validationError, setValidationError] = useState<string>('');
  const [celebrationBanner, setCelebrationBanner] = useState<string>('');
  const [chartDataUrl, setChartDataUrl] = useState<string | null>(null);
  const [isTeacherOpen, setIsTeacherOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState('');

  // Sinkronkan kelas ukuran huruf pada <html> dan simpan otomatis ke localStorage
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('font-scale-normal', 'font-scale-large', 'font-scale-xlarge');
    root.classList.add(`font-scale-${state.preferences.fontScale}`);
    persistState(state);
  }, [state]);

  const handleChartReady = useCallback((url: string) => {
    setChartDataUrl(url);
  }, []);

  const cycleFontScale = () => {
    const order: FontScale[] = ['normal', 'large', 'xlarge'];
    const next = order[(order.indexOf(state.preferences.fontScale) + 1) % order.length];
    soundFX.click(state.preferences.muted);
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, fontScale: next },
    }));
  };

  const toggleMute = () => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, muted: !prev.preferences.muted },
    }));
  };

  const grantBadgeAndAdvance = (completedMissionIdx: number, nextMissionIdx: number, pointsDelta = 20) => {
    const badge = APP_CONFIG.badges.find((b) => b.missionIndex === completedMissionIdx);
    const alreadyHasBadge = badge ? state.badges.includes(badge.id) : true;
    const updatedBadges =
      badge && !alreadyHasBadge ? [...state.badges, badge.id] : state.badges;

    soundFX.missionComplete(state.preferences.muted);
    setValidationError('');

    if (badge && !alreadyHasBadge) {
      setCelebrationBanner(`Lencana terbuka: ${badge.name} (+${pointsDelta} poin)`);
      setTimeout(() => setCelebrationBanner(''), 4000);
    }

    setState((prev) => ({
      ...prev,
      currentMission: nextMissionIdx,
      maxUnlockedMission: Math.max(prev.maxUnlockedMission, nextMissionIdx),
      points: !alreadyHasBadge ? prev.points + pointsDelta : prev.points,
      badges: updatedBadges,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToMission = (targetIdx: number) => {
    if (targetIdx > state.maxUnlockedMission) return;
    soundFX.click(state.preferences.muted);
    setValidationError('');
    setState((prev) => ({ ...prev, currentMission: targetIdx }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizAnswer = (
    section: 'mission2' | 'mission4' | 'mission7',
    questionId: string,
    optionIndex: number,
    isCorrect: boolean
  ) => {
    if (isCorrect) {
      soundFX.correct(state.preferences.muted);
    } else {
      soundFX.wrong(state.preferences.muted);
    }

    setState((prev) => {
      if (section === 'mission7') {
        const prevWrong = prev.mission7.wrongCounts[questionId] || 0;
        const nextWrong = isCorrect ? prevWrong : prevWrong + 1;
        const nextAnswers = { ...prev.mission7.answers, [questionId]: optionIndex };
        const submittedIds = prev.mission7.submittedIds.includes(questionId)
          ? prev.mission7.submittedIds
          : [...prev.mission7.submittedIds, questionId];
        return {
          ...prev,
          mission7: {
            ...prev.mission7,
            answers: nextAnswers,
            wrongCounts: { ...prev.mission7.wrongCounts, [questionId]: nextWrong },
            submittedIds,
          },
        };
      }

      if (section === 'mission2') {
        const prevWrong = prev.mission2.wrongCounts[questionId] || 0;
        const nextWrong = isCorrect ? prevWrong : prevWrong + 1;
        const nextAnswers = { ...prev.mission2.answers, [questionId]: optionIndex };
        const solvedIds =
          isCorrect && !prev.mission2.solvedIds.includes(questionId)
            ? [...prev.mission2.solvedIds, questionId]
            : prev.mission2.solvedIds;
        return {
          ...prev,
          mission2: {
            ...prev.mission2,
            answers: nextAnswers,
            wrongCounts: { ...prev.mission2.wrongCounts, [questionId]: nextWrong },
            solvedIds,
          },
        };
      }

      const prevWrong = prev.mission4.wrongCounts[questionId] || 0;
      const nextWrong = isCorrect ? prevWrong : prevWrong + 1;
      const nextAnswers = { ...prev.mission4.answers, [questionId]: optionIndex };
      const solvedIds =
        isCorrect && !prev.mission4.solvedIds.includes(questionId)
          ? [...prev.mission4.solvedIds, questionId]
          : prev.mission4.solvedIds;
      return {
        ...prev,
        mission4: {
          ...prev.mission4,
          answers: nextAnswers,
          wrongCounts: { ...prev.mission4.wrongCounts, [questionId]: nextWrong },
          solvedIds,
        },
      };
    });
  };

  const validateAndNext = () => {
    const m = state.currentMission;

    if (m === 0) {
      if (
        state.student.name.trim().length < 2 ||
        state.student.className.trim().length < 2 ||
        state.student.absentNo.trim().length < 1
      ) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Mohon lengkapi Nama Lengkap, Kelas, dan Nomor Absen sebelum memulai Misi 1.');
        return;
      }
      soundFX.missionComplete(state.preferences.muted);
      setValidationError('');
      setState((prev) => ({
        ...prev,
        currentMission: 1,
        maxUnlockedMission: Math.max(prev.maxUnlockedMission, 1),
      }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (m === 1) {
      if (
        state.mission1.researchQuestion.trim().length < 8 ||
        state.mission1.hypothesis.trim().length < 8
      ) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Tuliskan pertanyaan penyelidikan dan dugaan awalmu secara jelas (minimal 8 karakter).');
        return;
      }
      grantBadgeAndAdvance(1, 2, 20);
      return;
    }

    if (m === 2) {
      const allCorrect = APP_CONFIG.mission2Quiz.every(
        (q) => state.mission2.answers[q.id] === q.correctIndex
      );
      if (!allCorrect) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Selesaikan ketiga soal mini-kuis konsep dengan jawaban tepat (manfaatkan Petunjuk 1 & 2 bila salah).');
        return;
      }
      grantBadgeAndAdvance(2, 3, 25);
      return;
    }

    if (m === 3) {
      const totalTrials = state.mission3.inclinedTrials.length + state.mission3.leverTrials.length;
      if (totalTrials < 3) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Rekam minimal 3 percobaan di Lab Maya terlebih dahulu (klik tombol "Rekam Data").');
        return;
      }
      if (
        state.mission3.independentVar.trim().length < 3 ||
        state.mission3.dependentVar.trim().length < 3 ||
        state.mission3.controlVar.trim().length < 3 ||
        state.mission3.observationNote.trim().length < 8
      ) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Lengkapi variabel bebas, variabel terikat, variabel kontrol, serta catatan pengamatan Lab Maya.');
        return;
      }
      grantBadgeAndAdvance(3, 4, 30);
      return;
    }

    if (m === 4) {
      const mathDone = APP_CONFIG.mission4Quiz.every(
        (q) => state.mission4.answers[q.id] === q.correctIndex
      );
      if (!mathDone || state.mission4.patternInterpretation.trim().length < 10) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Tuliskan interpretasi pola grafik data simulasi dan jawab benar kedua soal hitung kasus desa.');
        return;
      }
      grantBadgeAndAdvance(4, 5, 25);
      return;
    }

    if (m === 5) {
      if (!state.mission5.testedPassed) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Sesuaikan panjang ramp hingga memenuhi semua kriteria aman, lalu tekan tombol "Uji Kelayakan Ramp".');
        return;
      }
      if (
        state.mission5.designRationale.trim().length < 10 ||
        state.mission5.designPrediction.trim().length < 10
      ) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Lengkapi alasan ilmiah rancangan dan prediksi keberhasilan ramp Balai Desa.');
        return;
      }
      grantBadgeAndAdvance(5, 6, 35);
      return;
    }

    if (m === 6) {
      if (
        state.mission6.hypothesisConclusion.trim().length < 10 ||
        state.mission6.gotongRoyongLink.trim().length < 10 ||
        state.mission6.selfReflection.trim().length < 8
      ) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Isi kesimpulan terhadap hipotesis, kaitan gotong royong desa, dan refleksi dirimu.');
        return;
      }
      grantBadgeAndAdvance(6, 7, 25);
      return;
    }

    if (m === 7) {
      const answeredAll = APP_CONFIG.mission7Evaluation.every(
        (q) => typeof state.mission7.answers[q.id] === 'number'
      );
      if (!answeredAll) {
        soundFX.wrong(state.preferences.muted);
        setValidationError('Jawab seluruh 5 soal evaluasi akhir terlebih dahulu sebelum membuka halaman Rekap & Unduh PDF.');
        return;
      }
      grantBadgeAndAdvance(7, 8, 40);
    }
  };

  const confirmResetAll = () => {
    clearSavedState();
    setState(createInitialState());
    setValidationError('');
    setCelebrationBanner('');
    setIsResetModalOpen(false);
    soundFX.click(state.preferences.muted);
  };

  const evalSummary = useMemo(() => {
    const correctCount = APP_CONFIG.mission7Evaluation.filter(
      (q) => state.mission7.answers[q.id] === q.correctIndex
    ).length;
    const score = Math.round((correctCount / APP_CONFIG.mission7Evaluation.length) * 100);
    const level =
      score >= 85
        ? 'Detektif Utama Nusantara'
        : score >= 70
        ? 'Detektif Muda Tangguh'
        : 'Penjelajah Sains Desa';
    const stars = score >= 85 ? 5 : score >= 70 ? 4 : score >= 50 ? 3 : 2;
    return { correctCount, score, level, stars };
  }, [state.mission7.answers]);

  const activeConcept = APP_CONFIG.conceptCards.find(
    (c) => c.id === state.mission2.activeCard
  ) || APP_CONFIG.conceptCards[0];

  const chartSourceEffective =
    state.mission4.chartSource === 'tuas' && state.mission3.leverTrials.length > 0
      ? 'tuas'
      : state.mission3.inclinedTrials.length > 0
      ? 'bidang_miring'
      : 'tuas';

  const progressPct = Math.round((state.currentMission / (APP_CONFIG.missions.length - 1)) * 100);

  return (
    <div className="min-h-screen bg-[#F6F9F7] text-[#0F172A]">
      {/* 3-Zone Top Navigation Contract */}
      <header className="sticky top-0 z-30 border-b border-[#D5E2DA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => goToMission(0)}
            className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            Detektif Sains
          </button>

          {/* Zone 2: 4 concise single-line links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            <button
              type="button"
              onClick={() => goToMission(0)}
              className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => goToMission(Math.min(3, state.maxUnlockedMission))}
              className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0"
            >
              Lab Maya
            </button>
            <button
              type="button"
              onClick={() => goToMission(Math.min(5, state.maxUnlockedMission))}
              className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0"
            >
              Rekayasa
            </button>
            <button
              type="button"
              onClick={() => goToMission(Math.min(8, state.maxUnlockedMission))}
              className="hover:text-[#059669] transition-colors whitespace-nowrap shrink-0"
            >
              Rekap PDF
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsTeacherOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Panduan Guru
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 space-y-5">
        {/* Metadata Strip (Zero-Pill Clean Text) & Workspace Accessibility Toolbar */}
        <section className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D5E2DA] pb-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#475569]">
            <span className="font-semibold text-[#0F172A]">{APP_CONFIG.schoolName}</span>
            <span aria-hidden="true">·</span>
            <span>{APP_CONFIG.subject}</span>
            <span aria-hidden="true">·</span>
            <span>{APP_CONFIG.gradePhase}</span>
            <span aria-hidden="true">·</span>
            <span>Topik: {APP_CONFIG.topic}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-[#059669] font-semibold">
              {state.points} Poin · {state.badges.length}/{APP_CONFIG.badges.length} Lencana
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={cycleFontScale}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D5E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#EAF1EC] whitespace-nowrap shrink-0"
              aria-label="Ubah ukuran huruf aksesibilitas"
            >
              <Type className="h-3.5 w-3.5 text-[#0284C7]" />
              Huruf:{' '}
              {state.preferences.fontScale === 'normal'
                ? 'Normal'
                : state.preferences.fontScale === 'large'
                ? 'Besar'
                : 'Ekstra'}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D5E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#EAF1EC] whitespace-nowrap shrink-0"
              aria-label={state.preferences.muted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
            >
              {state.preferences.muted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#D97706]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#059669]" />
              )}
              {state.preferences.muted ? 'Bisukan' : 'Suara Aktif'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.click(state.preferences.muted);
                downloadStandaloneHtml();
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D5E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-[#EAF1EC] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh HTML Mandiri
            </button>
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D5E2DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#FEE2E2] hover:text-[#DC2626] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Mulai Ulang
            </button>
          </div>
        </section>

        {/* Peta Misi & Progress Bar */}
        <section className="rounded-2xl border border-[#D5E2DA] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0F172A]">
              Peta Petualangan STEM ({APP_CONFIG.missions[state.currentMission].title})
            </span>
            <span className="font-mono-num font-semibold text-[#059669]">
              Progres: {progressPct}% · {APP_CONFIG.missions[state.currentMission].tp}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAF1EC]">
            <div
              className="h-full bg-[#059669] transition-transform duration-300"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {APP_CONFIG.missions.map((m) => {
              const active = state.currentMission === m.id;
              const unlocked = m.id <= state.maxUnlockedMission;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => goToMission(m.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#059669] bg-[#059669] text-white'
                      : unlocked
                      ? 'border-[#D5E2DA] bg-[#F6F9F7] text-[#0F172A] hover:bg-[#EAF1EC]'
                      : 'cursor-not-allowed border-[#EAF1EC] bg-[#F8FAFC] text-[#94A3B8]'
                  }`}
                >
                  <span className="font-mono-num">{m.id}.</span>
                  <span>{m.short}</span>
                </button>
              );
            })}
          </div>
        </section>

        {celebrationBanner && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-xl border border-[#059669] bg-[#EAF1EC] px-4 py-3 text-sm font-semibold text-[#065F46]"
          >
            <Sparkles className="h-5 w-5 shrink-0 text-[#059669]" />
            <span>{celebrationBanner}</span>
          </div>
        )}

        {/* ==================== MISI 0: PEMBUKA & IDENTITAS ==================== */}
        {state.currentMission === 0 && (
          <section className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#D5E2DA] bg-white p-6 space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#059669]">
                  Misi 0 · Petualangan {APP_CONFIG.villageName} · {APP_CONFIG.duration}
                </p>
                <h1 className="font-display text-2xl font-bold leading-tight text-[#0F172A] sm:text-3xl">
                  Misi Detektif Sains: Menaklukkan Gaya di Desa Harmoni
                </h1>
                <p className="text-sm leading-relaxed text-[#475569]">
                  Warga Desa Harmoni—mulai dari Pak Karto (petani), Cak Mat (pedagang hasil bumi), hingga Koh Hendra (pengrajin)—sedang bergotong royong menyambut panen raya dan merenovasi akses Balai Desa untuk Mbah Sastro. Bersama <strong>{APP_CONFIG.mascotName}</strong>, selidiki cara kerja Pesawat Sederhana melalui Lab Maya dan rancang solusi nyata!
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-4">
                <h2 className="text-sm font-bold text-[#0F172A]">Tujuan Pembelajaran</h2>
                {APP_CONFIG.learningObjectives.map((tp) => (
                  <div key={tp.code} className="text-xs leading-relaxed text-[#334155]">
                    <strong className="text-[#059669]">{tp.code} ({tp.label}):</strong> {tp.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#D5E2DA] bg-white p-6 space-y-5">
              <div className="flex items-center gap-4">
                <DetectiveMascot size={68} mood="happy" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    Kartu Identitas Detektif
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Data ini otomatis tercantum pada LKPD PDF akhir.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label htmlFor="st-name" className="block text-xs font-semibold text-[#0F172A]">
                    Nama Lengkap Siswa *
                  </label>
                  <input
                    id="st-name"
                    type="text"
                    value={state.student.name}
                    onChange={(e) =>
                      setState((p) => ({ ...p, student: { ...p.student, name: e.target.value } }))
                    }
                    placeholder="Contoh: Siti Aminah"
                    className="mt-1 w-full rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] px-3 py-2.5 text-sm text-[#0F172A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="st-class" className="block text-xs font-semibold text-[#0F172A]">
                      Kelas *
                    </label>
                    <input
                      id="st-class"
                      type="text"
                      value={state.student.className}
                      onChange={(e) =>
                        setState((p) => ({
                          ...p,
                          student: { ...p.student, className: e.target.value },
                        }))
                      }
                      placeholder="VIII-A"
                      className="mt-1 w-full rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] px-3 py-2.5 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label htmlFor="st-abs" className="block text-xs font-semibold text-[#0F172A]">
                      No. Absen *
                    </label>
                    <input
                      id="st-abs"
                      type="text"
                      value={state.student.absentNo}
                      onChange={(e) =>
                        setState((p) => ({
                          ...p,
                          student: { ...p.student, absentNo: e.target.value },
                        }))
                      }
                      placeholder="14"
                      className="mt-1 w-full rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] px-3 py-2.5 text-sm text-[#0F172A]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="st-date" className="block text-xs font-semibold text-[#0F172A]">
                    Tanggal (Otomatis)
                  </label>
                  <input
                    id="st-date"
                    type="text"
                    readOnly
                    value={state.student.date}
                    className="mt-1 w-full rounded-lg border border-[#EAF1EC] bg-[#EAF1EC]/50 px-3 py-2 text-xs font-medium text-[#475569]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={validateAndNext}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-sm font-bold text-white hover:bg-[#047857] transition-colors"
              >
                <Compass className="h-4 w-4" />
                Mulai Petualangan (Misi 1)
              </button>
            </div>
          </section>
        )}

        {/* ==================== MISI 1: TEMUKAN MASALAH ==================== */}
        {state.currentMission === 1 && (
          <section className="space-y-5">
            <MascotSpeech
              message="Amati dua situasi gotong royong di Desa Harmoni ini! Mengapa Pak Karto memakai papan kayu untuk menaikkan karung 50 kg, dan bagaimana warga bisa membantu kursi roda Mbah Sastro naik ke teras Balai Desa?"
              mood="curious"
            />
            <div className="rounded-2xl border border-[#D5E2DA] bg-white p-5 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Misi 1 · Temukan Masalah Kontekstual
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Gotong royong warga suku Jawa, Madura, dan Tionghoa di Desa Harmoni menjadi lebih cepat dan aman jika alat bantunya tepat secara sains.
                </p>
              </div>

              <VillageProblemIllustration />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="m1-question" className="block text-sm font-semibold text-[#0F172A]">
                    1. Pertanyaan Penyelidikanmu *
                  </label>
                  <p className="mb-1.5 text-xs text-[#475569]">
                    Contoh: Bagaimana pengaruh panjang papan miring terhadap gaya dorong yang dibutuhkan?
                  </p>
                  <textarea
                    id="m1-question"
                    rows={4}
                    value={state.mission1.researchQuestion}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        mission1: { ...p.mission1, researchQuestion: e.target.value },
                      }))
                    }
                    placeholder="Tulis pertanyaan ilmiahmu di sini..."
                    className="w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm text-[#0F172A]"
                  />
                </div>
                <div>
                  <label htmlFor="m1-hypo" className="block text-sm font-semibold text-[#0F172A]">
                    2. Dugaan Awal (Hipotesis) *
                  </label>
                  <p className="mb-1.5 text-xs text-[#475569]">
                    Tuliskan dugaanmu tentang apa yang terjadi jika lintasan papan dibuat lebih panjang atau lebih landai.
                  </p>
                  <textarea
                    id="m1-hypo"
                    rows={4}
                    value={state.mission1.hypothesis}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        mission1: { ...p.mission1, hypothesis: e.target.value },
                      }))
                    }
                    placeholder="Menurut dugaan awalku..."
                    className="w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== MISI 2: PELAJARI KONSEP ==================== */}
        {state.currentMission === 2 && (
          <section className="space-y-5">
            <MascotSpeech
              message="Sebelum bereksperimen di Lab Maya, ayo kenali 4 jenis pesawat sederhana beserta rumus gaya kuasa (F) dan Keuntungan Mekanis (KM). Jangan lewatkan catatan miskonsepsinya!"
              mood="think"
            />

            <div className="rounded-2xl border border-[#D5E2DA] bg-white p-5 space-y-5">
              <div className="flex flex-wrap gap-2 rounded-xl border border-[#D5E2DA] bg-[#EAF1EC] p-1.5">
                {APP_CONFIG.conceptCards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      soundFX.click(state.preferences.muted);
                      setState((p) => ({
                        ...p,
                        mission2: { ...p.mission2, activeCard: card.id },
                      }));
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      state.mission2.activeCard === card.id
                        ? 'bg-white text-[#059669] shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {card.title}
                  </button>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <ConceptSvgDiagram type={activeConcept.id} />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0F172A]">
                      {activeConcept.title}
                    </h2>
                    <p className="text-xs font-medium text-[#475569]">{activeConcept.subtitle}</p>
                  </div>
                  <p className="text-sm leading-relaxed text-[#334155]">{activeConcept.principle}</p>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] p-3">
                      <div className="text-[11px] font-semibold text-[#64748B]">Rumus Gaya Kuasa</div>
                      <div className="font-mono-num mt-0.5 text-sm font-bold text-[#0284C7]">
                        {activeConcept.formulaForce}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] p-3">
                      <div className="text-[11px] font-semibold text-[#64748B]">Keuntungan Mekanis</div>
                      <div className="font-mono-num mt-0.5 text-sm font-bold text-[#059669]">
                        {activeConcept.formulaKM}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#D5E2DA] bg-[#EAF1EC]/50 p-3 text-xs leading-relaxed text-[#0F172A]">
                    <strong>Contoh di Desa Harmoni:</strong> {activeConcept.villageExample}
                  </div>
                  <div className="rounded-lg border border-[#D97706]/40 bg-[#FEF3C7]/40 p-3 text-xs leading-relaxed text-[#92400E]">
                    <strong>Waspada Miskonsepsi:</strong> {activeConcept.misconceptionNote}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Mini-Kuis Konsep (Wajib dijawab benar semua untuk membuka Lab Maya)
              </h3>
              <TieredQuizBlock
                questions={APP_CONFIG.mission2Quiz}
                answers={state.mission2.answers}
                wrongCounts={state.mission2.wrongCounts}
                onSelectAnswer={(qid, opt, ok) => handleQuizAnswer('mission2', qid, opt, ok)}
              />
            </div>
          </section>
        )}

        {/* ==================== MISI 3: LAB MAYA ==================== */}
        {state.currentMission === 3 && (
          <section className="space-y-5">
            <MascotSpeech
              message="Selamat datang di Lab Maya! Ubah slider variabel pada Bidang Miring atau Tuas, tekan 'Rekam Data' minimal 3 kali agar tabel terisi, lalu amati pula demonstrator Katrol dan Roda Berporos."
              mood="curious"
            />

            <LabMayaSimulators
              activeTool={state.mission3.activeTool}
              inclinedTrials={state.mission3.inclinedTrials}
              leverTrials={state.mission3.leverTrials}
              onChangeTool={(tool) => {
                soundFX.click(state.preferences.muted);
                setState((p) => ({ ...p, mission3: { ...p.mission3, activeTool: tool } }));
              }}
              onRecordInclined={(trial: InclinedTrial) => {
                soundFX.record(state.preferences.muted);
                setState((p) => ({
                  ...p,
                  mission3: {
                    ...p.mission3,
                    inclinedTrials: [...p.mission3.inclinedTrials, trial],
                  },
                }));
              }}
              onRecordLever={(trial: LeverTrial) => {
                soundFX.record(state.preferences.muted);
                setState((p) => ({
                  ...p,
                  mission3: {
                    ...p.mission3,
                    leverTrials: [...p.mission3.leverTrials, trial],
                  },
                }));
              }}
              onDeleteInclined={(id) =>
                setState((p) => ({
                  ...p,
                  mission3: {
                    ...p.mission3,
                    inclinedTrials: p.mission3.inclinedTrials.filter((t) => t.id !== id),
                  },
                }))
              }
              onDeleteLever={(id) =>
                setState((p) => ({
                  ...p,
                  mission3: {
                    ...p.mission3,
                    leverTrials: p.mission3.leverTrials.filter((t) => t.id !== id),
                  },
                }))
              }
            />

            <div className="rounded-2xl border border-[#D5E2DA] bg-white p-5 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Identifikasi Variabel Eksperimenmu *
              </h3>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label htmlFor="m3-vf" className="block text-xs font-semibold text-[#0F172A]">
                    Variabel Bebas (yang kamu ubah) *
                  </label>
                  <input
                    id="m3-vf"
                    type="text"
                    value={state.mission3.independentVar}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        mission3: { ...p.mission3, independentVar: e.target.value },
                      }))
                    }
                    placeholder="Contoh: Panjang papan s (m)"
                    className="mt-1 w-full rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m3-vd" className="block text-xs font-semibold text-[#0F172A]">
                    Variabel Terikat (yang diukur) *
                  </label>
                  <input
                    id="m3-vd"
                    type="text"
                    value={state.mission3.dependentVar}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        mission3: { ...p.mission3, dependentVar: e.target.value },
                      }))
                    }
                    placeholder="Contoh: Gaya kuasa F (N) & KM"
                    className="mt-1 w-full rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m3-vc" className="block text-xs font-semibold text-[#0F172A]">
                    Variabel Kontrol (yang dibuat tetap) *
                  </label>
                  <input
                    id="m3-vc"
                    type="text"
                    value={state.mission3.controlVar}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        mission3: { ...p.mission3, controlVar: e.target.value },
                      }))
                    }
                    placeholder="Contoh: Massa beban & tinggi h"
                    className="mt-1 w-full rounded-lg border border-[#D5E2DA] bg-[#F6F9F7] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="m3-note" className="block text-xs font-semibold text-[#0F172A]">
                  Catatan Pengamatan Lab Maya *
                </label>
                <textarea
                  id="m3-note"
                  rows={3}
                  value={state.mission3.observationNote}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      mission3: { ...p.mission3, observationNote: e.target.value },
                    }))
                  }
                  placeholder="Catat perubahan nilai F, KM, dan usaha ketika panjang papan atau lengan kuasa diubah..."
                  className="mt-1 w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm"
                />
              </div>
            </div>
          </section>
        )}

        {/* ==================== MISI 4: OLAH DATA & GRAFIK ==================== */}
        {state.currentMission === 4 && (
          <section className="space-y-5">
            <MascotSpeech
              message="Hebat! Data simulasi dari Misi 3 sudah tergambar otomatis menjadi grafik di bawah ini. Amati kecenderungan garis biru (Gaya F) dan garis hijau (KM), lalu pecahkan latihan hitung kasus desa!"
              mood="happy"
            />

            <div className="rounded-2xl border border-[#D5E2DA] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Misi 4 · Grafik Data Simulasi Otomatis
                </h2>
                <div className="flex gap-1.5 rounded-lg bg-[#EAF1EC] p-1">
                  <button
                    type="button"
                    disabled={state.mission3.inclinedTrials.length === 0}
                    onClick={() =>
                      setState((p) => ({
                        ...p,
                        mission4: { ...p.mission4, chartSource: 'bidang_miring' },
                      }))
                    }
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      chartSourceEffective === 'bidang_miring'
                        ? 'bg-white text-[#059669] shadow-sm'
                        : 'text-[#475569] disabled:opacity-40'
                    }`}
                  >
                    Data Bidang Miring ({state.mission3.inclinedTrials.length})
                  </button>
                  <button
                    type="button"
                    disabled={state.mission3.leverTrials.length === 0}
                    onClick={() =>
                      setState((p) => ({
                        ...p,
                        mission4: { ...p.mission4, chartSource: 'tuas' },
                      }))
                    }
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      chartSourceEffective === 'tuas'
                        ? 'bg-white text-[#059669] shadow-sm'
                        : 'text-[#475569] disabled:opacity-40'
                    }`}
                  >
                    Data Tuas ({state.mission3.leverTrials.length})
                  </button>
                </div>
              </div>

              <DataChartCanvas
                source={chartSourceEffective}
                inclinedTrials={state.mission3.inclinedTrials}
                leverTrials={state.mission3.leverTrials}
                onChartReady={handleChartReady}
              />

              <div>
                <label htmlFor="m4-pattern" className="block text-sm font-semibold text-[#0F172A]">
                  Interpretasi Pola Grafik Data Simulasi *
                </label>
                <p className="mb-1.5 text-xs text-[#475569]">
                  Jelaskan pola hubungan yang tampak pada grafik: bagaimana perubahan s (atau lk) memengaruhi F dan KM?
                </p>
                <textarea
                  id="m4-pattern"
                  rows={3}
                  value={state.mission4.patternInterpretation}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      mission4: { ...p.mission4, patternInterpretation: e.target.value },
                    }))
                  }
                  placeholder="Berdasarkan grafik data simulasi, semakin panjang s / lk maka..."
                  className="w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Latihan Studi Kasus Matematis Desa
              </h3>
              <TieredQuizBlock
                questions={APP_CONFIG.mission4Quiz}
                answers={state.mission4.answers}
                wrongCounts={state.mission4.wrongCounts}
                onSelectAnswer={(qid, opt, ok) => handleQuizAnswer('mission4', qid, opt, ok)}
              />
            </div>
          </section>
        )}

        {/* ==================== MISI 5: RANCANG SOLUSI (RAMP) ==================== */}
        {state.currentMission === 5 && (
          <section className="space-y-5">
            <MascotSpeech
              message="Saatnya beraksi sebagai insinyur desa! Balai Desa Harmoni punya undakan setinggi 0,8 m dan halaman maksimal 6,0 m. Rancang jalur kursi roda untuk Mbah Sastro (total massa 75 kg) agar gaya dorong warga ≤ 150 N dan sudutnya landai (≤ 12°)."
              mood="curious"
            />

            <div className="rounded-2xl border border-[#D5E2DA] bg-white p-5 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Misi 5 · Tantangan Rekayasa Ramp Kursi Roda Balai Desa
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Atur panjang lintasan ramp dan jenis permukaan yang aman, lalu tekan <strong>Uji Kelayakan Ramp</strong> untuk memverifikasi desainmu.
                </p>
              </div>

              <RampDesignerCanvas
                rampLengthM={state.mission5.rampLengthM}
                surfaceOption={state.mission5.surfaceOption}
                onChangeLength={(len) =>
                  setState((p) => ({
                    ...p,
                    mission5: { ...p.mission5, rampLengthM: len, testedPassed: false },
                  }))
                }
                onChangeSurface={(surface) => {
                  soundFX.click(state.preferences.muted);
                  setState((p) => ({
                    ...p,
                    mission5: { ...p.mission5, surfaceOption: surface },
                  }));
                }}
                onTestResult={(passed) => {
                  if (passed) soundFX.correct(state.preferences.muted);
                  else soundFX.wrong(state.preferences.muted);
                  setState((p) => ({
                    ...p,
                    mission5: { ...p.mission5, testedPassed: passed },
                  }));
                }}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="m5-reason" className="block text-sm font-semibold text-[#0F172A]">
                    Alasan Ilmiah &amp; Ergonomis Desainmu *
                  </label>
                  <textarea
                    id="m5-reason"
                    rows={3}
                    value={state.mission5.designRationale}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        mission5: { ...p.mission5, designRationale: e.target.value },
                      }))
                    }
                    placeholder="Mengapa kamu memilih panjang lintasan dan jenis permukaan tersebut?"
                    className="mt-1 w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m5-pred" className="block text-sm font-semibold text-[#0F172A]">
                    Prediksi Penggunaan oleh Warga *
                  </label>
                  <textarea
                    id="m5-pred"
                    rows={3}
                    value={state.mission5.designPrediction}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        mission5: { ...p.mission5, designPrediction: e.target.value },
                      }))
                    }
                    placeholder="Bagaimana kemudahan dan keamanan saat dipakai Mbah Sastro atau warga lain saat hujan?"
                    className="mt-1 w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ==================== MISI 6: SIMPULKAN & REFLEKSI ==================== */}
        {state.currentMission === 6 && (
          <section className="space-y-5">
            <MascotSpeech
              message="Hampir selesai! Bandingkan dugaan awalmu di Misi 1 dengan temuan Lab Maya, lalu tuliskan bagaimana konsep pesawat sederhana memperkuat gotong royong warga Desa Harmoni."
              mood="think"
            />

            <div className="rounded-2xl border border-[#D5E2DA] bg-white p-5 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Misi 6 · Simpulkan &amp; Refleksi Diri
              </h2>

              <div className="rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3.5 text-xs text-[#475569]">
                <strong>Pengingat Dugaan Awalmu (Misi 1):</strong>{' '}
                {state.mission1.hypothesis || '-'}
              </div>

              <div>
                <label htmlFor="m6-conc" className="block text-sm font-semibold text-[#0F172A]">
                  1. Kesimpulan Terhadap Dugaan Awal *
                </label>
                <textarea
                  id="m6-conc"
                  rows={3}
                  value={state.mission6.hypothesisConclusion}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      mission6: { ...p.mission6, hypothesisConclusion: e.target.value },
                    }))
                  }
                  placeholder="Apakah dugaan awalmu terbukti? Jelaskan berdasarkan data simulasi..."
                  className="mt-1 w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="m6-gotong" className="block text-sm font-semibold text-[#0F172A]">
                  2. Kaitan Pesawat Sederhana dalam Kehidupan &amp; Gotong Royong Desa *
                </label>
                <textarea
                  id="m6-gotong"
                  rows={3}
                  value={state.mission6.gotongRoyongLink}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      mission6: { ...p.mission6, gotongRoyongLink: e.target.value },
                    }))
                  }
                  placeholder="Contoh alat lain di rumah, sawah, atau pasar desa dan bagaimana gotong royong terbantu..."
                  className="mt-1 w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="m6-ref" className="block text-sm font-semibold text-[#0F172A]">
                  3. Refleksi Diri *
                </label>
                <textarea
                  id="m6-ref"
                  rows={2}
                  value={state.mission6.selfReflection}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      mission6: { ...p.mission6, selfReflection: e.target.value },
                    }))
                  }
                  placeholder="Bagian mana yang paling menarik dan hal apa yang masih ingin kamu pelajari lebih lanjut?"
                  className="mt-1 w-full rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3 text-sm"
                />
              </div>
            </div>
          </section>
        )}

        {/* ==================== MISI 7: EVALUASI AKHIR ==================== */}
        {state.currentMission === 7 && (
          <section className="space-y-5">
            <MascotSpeech
              message="Ini tahap uji akhir Detektif Sains! Jawab 5 soal di bawah ini. Jika ada jawaban yang keliru, baca Petunjuk 1 dan Petunjuk 2 untuk memperbaikinya sebelum melihat rekap akhir."
              mood="curious"
            />
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Misi 7 · Evaluasi Pemahaman &amp; Numerasi (5 Soal)
              </h2>
              <TieredQuizBlock
                questions={APP_CONFIG.mission7Evaluation}
                answers={state.mission7.answers}
                wrongCounts={state.mission7.wrongCounts}
                onSelectAnswer={(qid, opt, ok) => handleQuizAnswer('mission7', qid, opt, ok)}
              />
            </div>
          </section>
        )}

        {/* ==================== MISI 8: REKAP, LENCANA & PDF ==================== */}
        {state.currentMission === 8 && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#059669]/40 bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAF1EC] pb-4">
                <div className="flex items-center gap-4">
                  <DetectiveMascot size={72} mood="happy" />
                  <div>
                    <p className="text-xs font-semibold text-[#059669]">
                      Misi Selesai · {APP_CONFIG.schoolName}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                      {state.student.name} ({state.student.className} · Absen {state.student.absentNo})
                    </h2>
                    <p className="text-xs text-[#475569]">
                      Level Dicapai: <strong className="text-[#0F172A]">{evalSummary.level}</strong> ·{' '}
                      {'★'.repeat(evalSummary.stars)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        exportStudentLkpdPdf(state, chartDataUrl);
                        soundFX.missionComplete(state.preferences.muted);
                        setPdfFeedback('LKPD PDF berhasil diunduh! Cek folder Unduhan perangkatmu.');
                      } catch {
                        setPdfFeedback('Gagal membuat PDF. Pastikan data simulasi atau grafik sudah termuat.');
                      }
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#047857]"
                  >
                    <FileText className="h-4 w-4" />
                    Unduh LKPD PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click(state.preferences.muted);
                      downloadStandaloneHtml();
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] px-4 py-2.5 text-sm font-semibold text-[#0284C7] hover:bg-[#EAF1EC]"
                  >
                    <Download className="h-4 w-4" />
                    Unduh HTML Mandiri
                  </button>
                </div>
              </div>

              {pdfFeedback && (
                <div className="rounded-lg border border-[#059669]/40 bg-[#EAF1EC] p-3 text-xs font-semibold text-[#065F46]">
                  {pdfFeedback}
                </div>
              )}

              {/* Ringkasan Angka */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3.5">
                  <div className="text-xs text-[#64748B]">Skor Evaluasi</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[#059669]">
                    {evalSummary.score}/100
                  </div>
                </div>
                <div className="rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3.5">
                  <div className="text-xs text-[#64748B]">Total Poin Misi</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[#0284C7]">
                    {state.points}
                  </div>
                </div>
                <div className="rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3.5">
                  <div className="text-xs text-[#64748B]">Data Simulasi</div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[#0F172A]">
                    {state.mission3.inclinedTrials.length + state.mission3.leverTrials.length} baris
                  </div>
                </div>
                <div className="rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-3.5">
                  <div className="text-xs text-[#64748B]">Desain Ramp</div>
                  <div className="font-mono-num mt-1 text-lg font-bold text-[#059669]">
                    s = {state.mission5.rampLengthM.toFixed(1)} m ({evaluateRampDesign(state.mission5.rampLengthM).passed ? 'Lolos' : 'Cek'})
                  </div>
                </div>
              </div>

              {/* Koleksi Lencana */}
              <div>
                <h3 className="mb-2.5 text-sm font-bold text-[#0F172A]">Koleksi Lencana Misi</h3>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {APP_CONFIG.badges.map((b) => {
                    const earned = state.badges.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                          earned
                            ? 'border-[#059669]/40 bg-[#EAF1EC]/70 text-[#0F172A]'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
                        }`}
                      >
                        <Award
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            earned ? 'text-[#D97706]' : 'text-[#CBD5E1]'
                          }`}
                        />
                        <div>
                          <div className="text-xs font-bold">{b.name}</div>
                          <div className="text-[11px]">{b.subtitle}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Canvas tersembunyi untuk memastikan grafik terbaru selalu siap disematkan ke PDF */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#0F172A]">Pratinjau Grafik Data Simulasi (Termasuk di PDF)</h3>
                <DataChartCanvas
                  source={chartSourceEffective}
                  inclinedTrials={state.mission3.inclinedTrials}
                  leverTrials={state.mission3.leverTrials}
                  onChartReady={handleChartReady}
                />
              </div>

              {/* Fakta Sains / Sumber Rujukan */}
              <div className="rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-4 space-y-2">
                <h3 className="text-sm font-bold text-[#0F172A]">Fakta Sains / Sumber Rujukan</h3>
                <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#475569]">
                  {APP_CONFIG.scienceReferences.map((ref, idx) => (
                    <li key={idx}>
                      <strong className="text-[#0F172A]">{ref.title}:</strong> {ref.source}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Pesan Validasi Ramah */}
        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#DC2626]/40 bg-[#FEE2E2]/70 p-3.5 text-sm font-medium text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Navigasi Bawah antar Misi */}
        {state.currentMission > 0 && (
          <footer className="flex items-center justify-between gap-4 border-t border-[#D5E2DA] pt-4">
            <button
              type="button"
              onClick={() => goToMission(state.currentMission - 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E2DA] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-[#EAF1EC]"
            >
              <ChevronLeft className="h-4 w-4" />
              Misi Sebelumnya
            </button>

            {state.currentMission < APP_CONFIG.missions.length - 1 ? (
              <button
                type="button"
                onClick={validateAndNext}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#059669] px-5 py-2 text-sm font-bold text-white hover:bg-[#047857]"
              >
                Simpan &amp; Lanjut
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <span className="text-xs font-medium text-[#475569]">
                Semua misi selesai · Silakan unduh LKPD PDF.
              </span>
            )}
          </footer>
        )}
      </main>

      <TeacherGuideModal
        isOpen={isTeacherOpen}
        onClose={() => setIsTeacherOpen(false)}
        onDownloadStandaloneHtml={downloadStandaloneHtml}
      />

      {/* Modal Konfirmasi Mulai Ulang (pengganti window.confirm) */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#D5E2DA] bg-white p-6 shadow-xl space-y-4">
            <h2 id="reset-dialog-title" className="font-display text-lg font-bold text-[#0F172A]">
              Mulai Ulang Petualangan?
            </h2>
            <p className="text-sm leading-relaxed text-[#475569]">
              Semua jawaban, data simulasi, poin, dan lencana yang tersimpan di perangkat ini akan dihapus agar bisa diisi ulang dari awal.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="rounded-lg border border-[#D5E2DA] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EAF1EC]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmResetAll}
                className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C]"
              >
                Ya, Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
