import { APP_CONFIG } from '../config/appConfig';

/**
 * MODEL ILMIAH PESAWAT SEDERHANA (IPA SMP Kelas VIII / Fase D)
 * - Percepatan gravitasi standar: g = 10 m/s² (dijelaskan pada Asumsi Simulasi)
 * - Berat beban: W = m * g [Newton]
 * - Usaha ideal: W_usaha = W * h = F * s [Joule]
 */

export function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Bidang Miring Ideal (gesekan papan diabaikan)
 * Syarat geometri: panjang lintasan s > tinggi h
 * F = (W * h) / s, KM = s / h, sudut theta = arcsin(h / s)
 */
export function calculateInclinedPlane(massKg: number, heightM: number, lengthM: number) {
  const safeHeight = Math.max(0.1, heightM);
  const safeLength = Math.max(safeHeight + 0.1, lengthM);
  const weightN = round2(massKg * APP_CONFIG.gravity);
  const km = round2(safeLength / safeHeight);
  const forceN = round2((weightN * safeHeight) / safeLength);
  const workJ = round2(weightN * safeHeight);
  const angleRad = Math.asin(Math.min(1, safeHeight / safeLength));
  const angleDeg = round2((angleRad * 180) / Math.PI);

  return {
    weightN,
    km,
    forceN,
    workJ,
    angleDeg,
    safeHeight,
    safeLength,
  };
}

/**
 * Tuas / Pengungkit Ideal (batang kaku, massa batang diabaikan)
 * Kesetimbangan momen gaya: F * lk = W * lb => F = (W * lb) / lk
 * Keuntungan mekanis: KM = lk / lb
 */
export function calculateLever(massKg: number, lbM: number, lkM: number) {
  const safeLb = Math.max(0.1, lbM);
  const safeLk = Math.max(0.1, lkM);
  const weightN = round2(massKg * APP_CONFIG.gravity);
  const km = round2(safeLk / safeLb);
  const forceN = round2((weightN * safeLb) / safeLk);

  return {
    weightN,
    km,
    forceN,
    safeLb,
    safeLk,
  };
}

/**
 * Katrol Ideal (massa katrol dan gesekan tali diabaikan)
 * - Tetap: KM = 1
 * - Bebas: KM = 2
 * - Majemuk: KM = jumlah tali penahan beban (2..4)
 */
export function calculatePulley(
  massKg: number,
  pulleyType: 'tetap' | 'bebas' | 'majemuk',
  ropeCount = 3
) {
  const weightN = round2(massKg * APP_CONFIG.gravity);
  const km = pulleyType === 'tetap' ? 1 : pulleyType === 'bebas' ? 2 : Math.max(2, Math.min(4, ropeCount));
  const forceN = round2(weightN / km);
  return { weightN, km, forceN };
}

/**
 * Roda Berporos Ideal
 * KM = R_roda / r_poros
 * F = (W * r_poros) / R_roda
 */
export function calculateWheelAxle(massKg: number, wheelRadiusCm: number, axleRadiusCm: number) {
  const safeAxle = Math.max(2, axleRadiusCm);
  const safeWheel = Math.max(safeAxle + 2, wheelRadiusCm);
  const weightN = round2(massKg * APP_CONFIG.gravity);
  const km = round2(safeWheel / safeAxle);
  const forceN = round2((weightN * safeAxle) / safeWheel);
  return { weightN, km, forceN, safeWheel, safeAxle };
}

/**
 * Evaluasi Tantangan Desain Ramp Kursi Roda Balai Desa (Misi 5)
 * Kriteria lolos:
 * 1. Panjang ruang ramp s <= 6.0 m
 * 2. Gaya dorong ideal F <= 150 N
 * 3. Kemiringan sudut <= 12 derajat agar ergonomis & aman
 */
export function evaluateRampDesign(rampLengthM: number) {
  const { stairHeightM, totalMassKg, maxSpaceM, maxSafeForceN, maxErgonomicAngleDeg } =
    APP_CONFIG.simulationBounds.rampChallenge;
  const calc = calculateInclinedPlane(totalMassKg, stairHeightM, rampLengthM);

  const fitsSpace = rampLengthM <= maxSpaceM;
  const safeForce = calc.forceN <= maxSafeForceN;
  const ergonomicAngle = calc.angleDeg <= maxErgonomicAngleDeg;
  const passed = fitsSpace && safeForce && ergonomicAngle;

  return {
    ...calc,
    fitsSpace,
    safeForce,
    ergonomicAngle,
    passed,
  };
}
