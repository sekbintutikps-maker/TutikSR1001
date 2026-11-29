export type FontScale = 'normal' | 'large' | 'xlarge';

export type LabToolMode = 'bidang_miring' | 'tuas' | 'katrol' | 'roda_poros';

export interface InclinedTrial {
  id: string;
  massKg: number;
  weightN: number;
  heightM: number;
  lengthM: number;
  forceN: number;
  km: number;
  workJ: number;
  angleDeg: number;
}

export interface LeverTrial {
  id: string;
  leverType: 1 | 2 | 3;
  massKg: number;
  weightN: number;
  lbM: number;
  lkM: number;
  forceN: number;
  km: number;
}

export interface StudentMissionState {
  currentMission: number;
  maxUnlockedMission: number;
  points: number;
  badges: string[];
  preferences: {
    fontScale: FontScale;
    muted: boolean;
  };
  student: {
    name: string;
    className: string;
    absentNo: string;
    date: string;
  };
  mission1: {
    researchQuestion: string;
    hypothesis: string;
  };
  mission2: {
    activeCard: 'bidang_miring' | 'tuas' | 'katrol' | 'roda_poros';
    answers: Record<string, number | null>;
    wrongCounts: Record<string, number>;
    solvedIds: string[];
  };
  mission3: {
    activeTool: LabToolMode;
    inclinedTrials: InclinedTrial[];
    leverTrials: LeverTrial[];
    independentVar: string;
    dependentVar: string;
    controlVar: string;
    observationNote: string;
  };
  mission4: {
    chartSource: 'bidang_miring' | 'tuas';
    answers: Record<string, number | null>;
    wrongCounts: Record<string, number>;
    solvedIds: string[];
    patternInterpretation: string;
  };
  mission5: {
    rampLengthM: number;
    surfaceOption: 'kayu_halus' | 'semen_beralur' | 'pelat_besi';
    testedPassed: boolean;
    designRationale: string;
    designPrediction: string;
  };
  mission6: {
    hypothesisConclusion: string;
    gotongRoyongLink: string;
    selfReflection: string;
  };
  mission7: {
    answers: Record<string, number | null>;
    wrongCounts: Record<string, number>;
    submittedIds: string[];
  };
}

export const STORAGE_KEY = 'mpi_pesawat_sederhana_smp_v2';

export function getTodayIndonesianDate(): string {
  try {
    return new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function createInitialState(): StudentMissionState {
  return {
    currentMission: 0,
    maxUnlockedMission: 0,
    points: 0,
    badges: [],
    preferences: {
      fontScale: 'normal',
      muted: false,
    },
    student: {
      name: '',
      className: 'VIII-A',
      absentNo: '',
      date: getTodayIndonesianDate(),
    },
    mission1: {
      researchQuestion: '',
      hypothesis: '',
    },
    mission2: {
      activeCard: 'bidang_miring',
      answers: {},
      wrongCounts: {},
      solvedIds: [],
    },
    mission3: {
      activeTool: 'bidang_miring',
      inclinedTrials: [],
      leverTrials: [],
      independentVar: '',
      dependentVar: '',
      controlVar: '',
      observationNote: '',
    },
    mission4: {
      chartSource: 'bidang_miring',
      answers: {},
      wrongCounts: {},
      solvedIds: [],
      patternInterpretation: '',
    },
    mission5: {
      rampLengthM: 2.5,
      surfaceOption: 'semen_beralur',
      testedPassed: false,
      designRationale: '',
      designPrediction: '',
    },
    mission6: {
      hypothesisConclusion: '',
      gotongRoyongLink: '',
      selfReflection: '',
    },
    mission7: {
      answers: {},
      wrongCounts: {},
      submittedIds: [],
    },
  };
}

export function loadSavedState(): StudentMissionState {
  const fallback = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StudentMissionState>;
    return {
      ...fallback,
      ...parsed,
      preferences: { ...fallback.preferences, ...(parsed.preferences || {}) },
      student: { ...fallback.student, ...(parsed.student || {}) },
      mission1: { ...fallback.mission1, ...(parsed.mission1 || {}) },
      mission2: { ...fallback.mission2, ...(parsed.mission2 || {}) },
      mission3: { ...fallback.mission3, ...(parsed.mission3 || {}) },
      mission4: { ...fallback.mission4, ...(parsed.mission4 || {}) },
      mission5: { ...fallback.mission5, ...(parsed.mission5 || {}) },
      mission6: { ...fallback.mission6, ...(parsed.mission6 || {}) },
      mission7: { ...fallback.mission7, ...(parsed.mission7 || {}) },
    };
  } catch {
    return fallback;
  }
}

export function persistState(state: StudentMissionState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika localStorage dibatasi peramban
  }
}

export function clearSavedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan jika localStorage dibatasi peramban
  }
}
