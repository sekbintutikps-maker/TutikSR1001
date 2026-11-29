import React from 'react';
import { APP_CONFIG } from '../config/appConfig';

export const DetectiveMascot: React.FC<{ size?: number; mood?: 'curious' | 'happy' | 'think' }> = ({
  size = 64,
  mood = 'curious',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={APP_CONFIG.mascotName}
      className="shrink-0"
    >
      {/* Latar lingkaran alam */}
      <circle cx="48" cy="48" r="44" fill="#EAF1EC" stroke="#059669" strokeWidth="2.5" />
      {/* Topi petualang */}
      <path d="M22 36C22 25 33 17 48 17C63 17 74 25 74 36H22Z" fill="#059669" />
      <rect x="16" y="34" width="64" height="6" rx="3" fill="#047857" />
      {/* Lencana daun pada topi */}
      <path d="M48 21C52 21 55 24 55 28C51 28 48 25 48 21Z" fill="#D97706" />
      {/* Wajah */}
      <circle cx="48" cy="52" r="18" fill="#FDE6D2" stroke="#0F172A" strokeWidth="2" />
      {/* Kacamata detektif */}
      <circle cx="41" cy="50" r="6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
      <circle cx="55" cy="50" r="6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
      <line x1="47" y1="50" x2="49" y2="50" stroke="#0284C7" strokeWidth="2" />
      {/* Mata */}
      <circle cx="41" cy="50" r="2.2" fill="#0F172A" />
      <circle cx="55" cy="50" r="2.2" fill="#0F172A" />
      {/* Ekspresi mulut */}
      {mood === 'happy' ? (
        <path d="M42 59C44 63 52 63 54 59" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      ) : mood === 'think' ? (
        <line x1="44" y1="60" x2="52" y2="59" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M43 59C45 61.5 51 61.5 53 59" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      )}
      {/* Kaca pembesar */}
      <circle cx="72" cy="68" r="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
      <line x1="79" y1="75" x2="86" y2="82" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M68 65C69 63 72 62 74 63" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

export const MascotSpeech: React.FC<{
  title?: string;
  message: string;
  mood?: 'curious' | 'happy' | 'think';
}> = ({ title = APP_CONFIG.mascotName, message, mood = 'curious' }) => {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-[#D5E2DA] bg-[#EAF1EC]/70 p-4">
      <DetectiveMascot size={56} mood={mood} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold tracking-wide text-[#059669]">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#0F172A]">{message}</p>
      </div>
    </div>
  );
};

export const VillageProblemIllustration: React.FC = () => {
  return (
    <svg
      viewBox="0 0 760 270"
      className="w-full rounded-xl border border-[#D5E2DA] bg-[#F8FBF9]"
      role="img"
      aria-label="Ilustrasi dua tantangan gotong royong di Desa Harmoni: memuat karung panen ke bak pikap dan akses kursi roda di tangga Balai Desa"
    >
      {/* Langit dan perbukitan desa */}
      <rect width="760" height="270" fill="#F0F7F4" />
      <path d="M0 190 Q180 135 380 175 T760 165 L760 270 L0 270 Z" fill="#DCECE2" />
      <rect x="0" y="210" width="760" height="60" fill="#C7DFD0" />

      {/* Zona Kiri: Bak Pikap Panen Cak Mat & Pak Karto */}
      <g transform="translate(26, 22)">
        <rect x="0" y="0" width="340" height="226" rx="12" fill="#FFFFFF" stroke="#D5E2DA" strokeWidth="1.5" />
        <text x="16" y="26" fill="#0F172A" fontSize="13" fontWeight="700">
          Kasus A: Angkut Panen ke Bak Pikap (h = 1,2 m)
        </text>
        {/* Jalan tanah */}
        <line x1="20" y1="192" x2="320" y2="192" stroke="#94A3B8" strokeWidth="2" />
        {/* Bak pikap */}
        <rect x="200" y="114" width="110" height="48" rx="4" fill="#0284C7" />
        <rect x="268" y="88" width="42" height="28" rx="4" fill="#0369A1" />
        <rect x="276" y="94" width="24" height="16" rx="2" fill="#E0F2FE" />
        <circle cx="222" cy="176" r="15" fill="#1E293B" />
        <circle cx="222" cy="176" r="6" fill="#CBD5E1" />
        <circle cx="290" cy="176" r="15" fill="#1E293B" />
        <circle cx="290" cy="176" r="6" fill="#CBD5E1" />
        {/* Papan bidang miring */}
        <line x1="65" y1="192" x2="200" y2="132" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
        {/* Karung gabah */}
        <rect x="108" y="138" width="36" height="26" rx="6" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" transform="rotate(-24 126 151)" />
        <text x="115" y="155" fill="#0F172A" fontSize="10" fontWeight="700" transform="rotate(-24 126 151)">
          50 kg
        </text>
        {/* Garis tinggi */}
        <line x1="194" y1="132" x2="194" y2="192" stroke="#059669" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="164" y="178" fill="#059669" fontSize="11" fontWeight="600">
          h=1,2m
        </text>
        <text x="20" y="212" fill="#475569" fontSize="11">
          Pak Karto &amp; Cak Mat memakai papan miring agar lebih ringan.
        </text>
      </g>

      {/* Zona Kanan: Tangga Balai Desa & Kursi Roda */}
      <g transform="translate(394, 22)">
        <rect x="0" y="0" width="340" height="226" rx="12" fill="#FFFFFF" stroke="#D5E2DA" strokeWidth="1.5" />
        <text x="16" y="26" fill="#0F172A" fontSize="13" fontWeight="700">
          Kasus B: Tangga Balai Desa (h = 0,8 m)
        </text>
        {/* Tanah */}
        <line x1="20" y1="192" x2="320" y2="192" stroke="#94A3B8" strokeWidth="2" />
        {/* Gedung Balai Desa & Tangga */}
        <rect x="210" y="72" width="106" height="120" fill="#EAF1EC" stroke="#059669" strokeWidth="1.5" />
        <path d="M236 72 L263 50 L290 72 Z" fill="#059669" />
        <rect x="246" y="102" width="34" height="46" rx="2" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />
        {/* Anak tangga */}
        <rect x="184" y="148" width="26" height="44" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
        <rect x="158" y="164" width="26" height="28" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
        <rect x="132" y="178" width="26" height="14" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
        {/* Kursi Roda Mbah Sastro */}
        <circle cx="84" cy="174" r="16" fill="none" stroke="#0F172A" strokeWidth="3" />
        <circle cx="84" cy="174" r="4" fill="#0284C7" />
        <circle cx="110" cy="184" r="7" fill="none" stroke="#0F172A" strokeWidth="2.5" />
        <path d="M74 140 L74 166 L108 166 L112 180" fill="none" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        <circle cx="88" cy="128" r="8" fill="#FDE6D2" stroke="#0F172A" strokeWidth="1.5" />
        {/* Tanda tantangan */}
        <line x1="214" y1="148" x2="214" y2="192" stroke="#D97706" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="218" y="174" fill="#D97706" fontSize="11" fontWeight="700">
          h=0,8m
        </text>
        <text x="20" y="212" fill="#475569" fontSize="11">
          Koh Hendra &amp; warga ingin merancang ramp ramah kursi roda.
        </text>
      </g>
    </svg>
  );
};

export const ConceptSvgDiagram: React.FC<{
  type: 'bidang_miring' | 'tuas' | 'katrol' | 'roda_poros';
}> = ({ type }) => {
  if (type === 'bidang_miring') {
    return (
      <svg viewBox="0 0 360 170" className="w-full rounded-lg border border-[#D5E2DA] bg-white">
        <line x1="30" y1="142" x2="330" y2="142" stroke="#94A3B8" strokeWidth="2" />
        <polygon points="60,142 290,142 290,56" fill="#EAF1EC" stroke="#059669" strokeWidth="2" />
        <rect x="148" y="74" width="38" height="26" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" transform="rotate(-20.5 167 87)" />
        <text x="158" y="91" fontSize="11" fontWeight="700" fill="#0F172A" transform="rotate(-20.5 167 87)">W</text>
        {/* Vektor F */}
        <line x1="184" y1="78" x2="232" y2="60" stroke="#0284C7" strokeWidth="3" />
        <polygon points="236,58 225,57 229,66" fill="#0284C7" />
        <text x="206" y="54" fontSize="12" fontWeight="700" fill="#0284C7">F</text>
        {/* Label s dan h */}
        <text x="155" y="128" fontSize="12" fontWeight="700" fill="#059669">s (panjang papan)</text>
        <text x="296" y="104" fontSize="12" fontWeight="700" fill="#D97706">h (tinggi)</text>
      </svg>
    );
  }
  if (type === 'tuas') {
    return (
      <svg viewBox="0 0 360 170" className="w-full rounded-lg border border-[#D5E2DA] bg-white">
        <line x1="30" y1="142" x2="330" y2="142" stroke="#94A3B8" strokeWidth="2" />
        {/* Titik tumpu */}
        <polygon points="120,104 102,142 138,142" fill="#059669" />
        <text x="115" y="158" fontSize="11" fontWeight="700" fill="#059669">T</text>
        {/* Batang tuas */}
        <rect x="46" y="96" width="268" height="8" rx="4" fill="#0F172A" />
        {/* Beban W */}
        <rect x="54" y="64" width="32" height="32" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
        <text x="64" y="84" fontSize="12" fontWeight="700" fill="#0F172A">W</text>
        {/* Kuasa F */}
        <line x1="296" y1="54" x2="296" y2="92" stroke="#0284C7" strokeWidth="3" />
        <polygon points="296,96 290,85 302,85" fill="#0284C7" />
        <text x="304" y="74" fontSize="12" fontWeight="700" fill="#0284C7">F</text>
        {/* Label lb dan lk */}
        <line x1="70" y1="120" x2="120" y2="120" stroke="#D97706" strokeWidth="2" />
        <text x="86" y="134" fontSize="11" fontWeight="700" fill="#D97706">lb</text>
        <line x1="120" y1="120" x2="296" y2="120" stroke="#0284C7" strokeWidth="2" />
        <text x="200" y="134" fontSize="11" fontWeight="700" fill="#0284C7">lk</text>
      </svg>
    );
  }
  if (type === 'katrol') {
    return (
      <svg viewBox="0 0 360 170" className="w-full rounded-lg border border-[#D5E2DA] bg-white">
        {/* Penyangga */}
        <rect x="70" y="18" width="220" height="8" rx="4" fill="#475569" />
        {/* Katrol tetap */}
        <line x1="115" y1="26" x2="115" y2="48" stroke="#475569" strokeWidth="3" />
        <circle cx="115" cy="60" r="18" fill="#EAF1EC" stroke="#059669" strokeWidth="3" />
        <line x1="97" y1="60" x2="97" y2="118" stroke="#0F172A" strokeWidth="2.5" />
        <rect x="85" y="118" width="24" height="22" rx="3" fill="#F59E0B" />
        <text x="92" y="133" fontSize="10" fontWeight="700" fill="#0F172A">W</text>
        <line x1="133" y1="60" x2="133" y2="128" stroke="#0284C7" strokeWidth="2.5" />
        <polygon points="133,134 128,124 138,124" fill="#0284C7" />
        <text x="140" y="100" fontSize="11" fontWeight="700" fill="#0284C7">F=W (KM=1)</text>

        {/* Katrol bebas */}
        <line x1="230" y1="26" x2="230" y2="85" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="248" cy="85" r="18" fill="#EAF1EC" stroke="#059669" strokeWidth="3" />
        <line x1="248" y1="103" x2="248" y2="122" stroke="#475569" strokeWidth="2.5" />
        <rect x="236" y="122" width="24" height="22" rx="3" fill="#F59E0B" />
        <text x="243" y="137" fontSize="10" fontWeight="700" fill="#0F172A">W</text>
        <line x1="266" y1="85" x2="266" y2="34" stroke="#0284C7" strokeWidth="2.5" />
        <polygon points="266,28 261,38 271,38" fill="#0284C7" />
        <text x="274" y="64" fontSize="11" fontWeight="700" fill="#0284C7">F=½W (KM=2)</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 170" className="w-full rounded-lg border border-[#D5E2DA] bg-white">
      {/* Roda besar R */}
      <circle cx="150" cy="86" r="56" fill="#EAF1EC" stroke="#059669" strokeWidth="4" />
      {/* Poros kecil r */}
      <circle cx="150" cy="86" r="18" fill="#FFFFFF" stroke="#D97706" strokeWidth="4" />
      <circle cx="150" cy="86" r="4" fill="#0F172A" />
      {/* Jari-jari */}
      <line x1="150" y1="86" x2="206" y2="86" stroke="#0284C7" strokeWidth="2.5" />
      <text x="176" y="78" fontSize="11" fontWeight="700" fill="#0284C7">R</text>
      <line x1="150" y1="86" x2="150" y2="68" stroke="#D97706" strokeWidth="2.5" />
      <text x="155" y="77" fontSize="11" fontWeight="700" fill="#D97706">r</text>
      {/* Tali beban & gaya */}
      <line x1="132" y1="86" x2="132" y2="132" stroke="#D97706" strokeWidth="2.5" />
      <rect x="120" y="132" width="24" height="20" rx="3" fill="#F59E0B" />
      <text x="127" y="146" fontSize="10" fontWeight="700" fill="#0F172A">W</text>
      <line x1="206" y1="86" x2="206" y2="134" stroke="#0284C7" strokeWidth="2.5" />
      <polygon points="206,140 201,130 211,130" fill="#0284C7" />
      <text x="216" y="122" fontSize="12" fontWeight="700" fill="#0284C7">F · KM = R / r</text>
    </svg>
  );
};
