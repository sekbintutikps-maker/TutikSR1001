import React from 'react';
import { APP_CONFIG } from '../config/appConfig';
import { X, BookOpen, Download } from 'lucide-react';

interface TeacherGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadStandaloneHtml: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({
  isOpen,
  onClose,
  onDownloadStandaloneHtml,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-guide-title"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#D5E2DA] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#EAF1EC] pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#059669]" />
            <div>
              <h2 id="teacher-guide-title" className="text-lg font-bold text-[#0F172A]">
                Panduan Guru &amp; Fakta Sains ({APP_CONFIG.schoolName})
              </h2>
              <p className="text-xs text-[#475569]">
                {APP_CONFIG.subject} · {APP_CONFIG.gradePhase} · {APP_CONFIG.duration}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan guru"
            className="rounded-lg border border-[#D5E2DA] p-2 text-[#475569] hover:bg-[#EAF1EC] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#334155]">
          <section className="space-y-2">
            <h3 className="text-base font-bold text-[#0F172A]">1. Pembagian Alur Pembelajaran (10 JP / ±400 Menit)</h3>
            <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
              <li><strong>JP 1–2 (Misi 0–1):</strong> Pengenalan cerita Desa Harmoni, merumuskan masalah angkut panen &amp; akses kursi roda, serta menyusun hipotesis awal.</li>
              <li><strong>JP 3–4 (Misi 2):</strong> Eksplorasi 4 jenis pesawat sederhana (tuas, bidang miring, katrol, roda berporos) dan latihan identifikasi berpetunjuk bertingkat.</li>
              <li><strong>JP 5–6 (Misi 3–4):</strong> Praktikum Lab Maya (minimal 3 percobaan terekam), analisis grafik otomatis, dan latihan matematis (TP 2).</li>
              <li><strong>JP 7–8 (Misi 5):</strong> Proyek rekayasa desain ramp kursi roda Balai Desa sesuai batasan ruang dan gaya warga (TP 3).</li>
              <li><strong>JP 9–10 (Misi 6–8):</strong> Penyimpulan, refleksi gotong royong, evaluasi 5 soal HOTS, dan unduh laporan LKPD PDF.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-[#0F172A]">2. Cara Membagikan &amp; Mengubah Konten Mandiri (Luring)</h3>
            <p className="text-xs sm:text-sm">
              Guru dapat mengunduh versi <strong>File HTML Mandiri (.html)</strong> melalui tombol di bawah atau di Misi 8. File tersebut dapat dibuka langsung di peramban HP/laptop siswa (WhatsApp/Google Classroom/flashdisk). Untuk mengganti soal, identitas sekolah, atau batas slider, buka file <code>.html</code> dengan teks editor (Notepad/VS Code) dan ubah bagian objek <code>APP_CONFIG</code> di bagian atas skrip.
            </p>
            <div>
              <button
                type="button"
                onClick={onDownloadStandaloneHtml}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0369A1]"
              >
                <Download className="h-4 w-4" />
                Unduh File HTML Mandiri (.html)
              </button>
            </div>
          </section>

          <section className="space-y-2 rounded-xl border border-[#D5E2DA] bg-[#F6F9F7] p-4">
            <h3 className="text-base font-bold text-[#0F172A]">3. Fakta Sains &amp; Sumber Rujukan</h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {APP_CONFIG.scienceReferences.map((ref, idx) => (
                <li key={idx}>
                  <strong className="text-[#0F172A]">{ref.title}:</strong> {ref.source}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#EAF1EC] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#059669] px-5 py-2 text-xs font-semibold text-white hover:bg-[#047857]"
          >
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
};
