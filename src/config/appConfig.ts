export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint1: string;
  hint2: string;
  explanation: string;
}

export interface ConceptCardItem {
  id: 'tuas' | 'bidang_miring' | 'katrol' | 'roda_poros';
  title: string;
  subtitle: string;
  principle: string;
  formulaForce: string;
  formulaKM: string;
  villageExample: string;
  misconceptionNote: string;
}

export interface BadgeItem {
  id: string;
  missionIndex: number;
  name: string;
  subtitle: string;
}

export const APP_CONFIG = {
  schoolName: 'SMP Interaktif',
  subject: 'Ilmu Pengetahuan Alam (IPA)',
  gradePhase: 'Kelas VIII · Fase D',
  topic: 'Pesawat Sederhana',
  duration: '10 JP (± 400 menit)',
  mascotName: 'Detektif Nara',
  villageName: 'Desa Harmoni',
  gravity: 10, // m/s^2 (standar kurikulum IPA SMP Fase D; dijelaskan pada Asumsi Simulasi)

  learningObjectives: [
    {
      code: 'TP 1',
      label: 'Konsep & Matematis (Sains & Matematika)',
      text: 'Mengidentifikasi prinsip kerja berbagai jenis pesawat sederhana (tuas, bidang miring, katrol, dan roda berporos) serta menghitung gaya kuasa (F) dan Keuntungan Mekanis (KM) pada masalah sehari-hari.',
    },
    {
      code: 'TP 2',
      label: 'Eksplorasi & Analisis Variabel (Teknologi & Inkuiri)',
      text: 'Menganalisis hubungan perubahan dimensi pesawat sederhana (panjang lintasan, ketinggian, posisi titik tumpu, atau jumlah katrol) terhadap efisiensi gaya melalui simulasi Lab Maya dan grafik data otomatis.',
    },
    {
      code: 'TP 3',
      label: 'Rekayasa Solusi Nyata (Engineering Design)',
      text: 'Merancang dan menguji desain solusi pesawat sederhana yang ergonomis dan efisien (jalur kursi roda/ramp Balai Desa) sesuai batasan ruang dan gaya yang ditentukan.',
    },
  ],

  missions: [
    { id: 0, short: 'Identitas', title: 'Misi 0 · Pembuka & Identitas', tp: 'Persiapan Misi' },
    { id: 1, short: 'Masalah', title: 'Misi 1 · Temukan Masalah Desa', tp: 'TP 1' },
    { id: 2, short: 'Konsep', title: 'Misi 2 · Pelajari Konsep', tp: 'TP 1' },
    { id: 3, short: 'Lab Maya', title: 'Misi 3 · Eksperimen Lab Maya', tp: 'TP 2' },
    { id: 4, short: 'Olah Data', title: 'Misi 4 · Olah Data & Grafik', tp: 'TP 1 & TP 2' },
    { id: 5, short: 'Rekayasa', title: 'Misi 5 · Rancang Ramp Balai Desa', tp: 'TP 3' },
    { id: 6, short: 'Simpulan', title: 'Misi 6 · Simpulkan & Refleksi', tp: 'TP 1–3' },
    { id: 7, short: 'Evaluasi', title: 'Misi 7 · Uji Detektif Sains', tp: 'TP 1–3' },
    { id: 8, short: 'Rekap PDF', title: 'Misi 8 · Rekap, Lencana & Ekspor', tp: 'Portofolio' },
  ],

  simulationBounds: {
    inclined: {
      massMin: 20,
      massMax: 100,
      massStep: 10,
      heightMin: 0.5,
      heightMax: 2.0,
      heightStep: 0.1,
      lengthMin: 1.5,
      lengthMax: 6.0,
      lengthStep: 0.5,
    },
    lever: {
      massMin: 10,
      massMax: 100,
      massStep: 10,
      lbMin: 0.2,
      lbMax: 1.5,
      lbStep: 0.1,
      lkMin: 0.4,
      lkMax: 3.0,
      lkStep: 0.2,
    },
    pulley: {
      massMin: 10,
      massMax: 80,
      massStep: 10,
      compoundRopesMin: 2,
      compoundRopesMax: 4,
    },
    wheelAxle: {
      massMin: 10,
      massMax: 60,
      massStep: 5,
      wheelRadiusMin: 20,
      wheelRadiusMax: 50,
      axleRadiusMin: 4,
      axleRadiusMax: 15,
    },
    rampChallenge: {
      stairHeightM: 0.8,
      totalMassKg: 75, // Kursi roda + Mbah Sastro
      maxSpaceM: 6.0,
      maxSafeForceN: 150,
      maxErgonomicAngleDeg: 12,
    },
  },

  simulationAssumptions: [
    'Percepatan gravitasi menggunakan nilai standar pembelajaran SMP g = 10 m/s² (di lapangan sebenarnya sekitar 9,8 m/s²).',
    'Permukaan papan bidang miring, poros katrol, dan batang tuas dimodelkan ideal (gaya gesek dan massa tali/batang diabaikan).',
    'Seluruh data percobaan yang direkam pada tabel berlabel "Data Simulasi" merupakan hasil perhitungan model fisika ideal.',
  ],

  conceptCards: [
    {
      id: 'bidang_miring',
      title: 'Bidang Miring',
      subtitle: 'Papan miring, jalan berkelok, sekrup, baji',
      principle:
        'Memindahkan benda ke tempat lebih tinggi melalui lintasan miring sepanjang s memperkecil gaya dorong (F) yang diperlukan, meskipun jarak tempuhnya lebih panjang sehingga usaha total tetap sama.',
      formulaForce: 'F = (W × h) / s',
      formulaKM: 'KM = s / h = W / F',
      villageExample:
        'Pak Karto dan Cak Mat memakai papan kayu panjang untuk menaikkan karung gabah ke bak mobil pikap saat panen raya Desa Harmoni.',
      misconceptionNote:
        'Bidang miring TIDAK memperkecil usaha total (W × h tetap sama dengan F × s pada kondisi licin), melainkan memperkecil gaya kuasa dengan cara memperpanjang lintasan.',
    },
    {
      id: 'tuas',
      title: 'Tuas (Pengungkit)',
      subtitle: 'Jenis 1 (linggis/gunting), Jenis 2 (gerobak dorong), Jenis 3 (sekop/pinset)',
      principle:
        'Batang kaku yang berputar pada titik tumpu (T). Gaya kuasa (F) bekerja pada lengan kuasa (lk) untuk menyeimbangkan atau mengangkat beban (W) pada lengan beban (lb).',
      formulaForce: 'F = (W × lb) / lk',
      formulaKM: 'KM = lk / lb = W / F',
      villageExample:
        'Koh Hendra menggunakan gerobak dorong beroda satu (Tuas Jenis 2) untuk mengangkut batu bata saat gotong royong memperbaiki halaman Balai Desa.',
      misconceptionNote:
        'Lengan kuasa (lk) selalu diukur dari titik gaya kuasa ke TITIK TUMPU, bukan ke titik beban!',
    },
    {
      id: 'katrol',
      title: 'Katrol',
      subtitle: 'Katrol Tetap, Katrol Bebas, dan Katrol Majemuk (Takal)',
      principle:
        'Roda beralur yang dilewati tali untuk mengubah arah gaya (katrol tetap) atau melipatgandakan keuntungan mekanis sesuai jumlah tali penahan beban (katrol bebas dan majemuk).',
      formulaForce: 'F = W / KM',
      formulaKM: 'Tetap: KM = 1 · Bebas: KM = 2 · Majemuk: KM = jumlah tali penahan',
      villageExample:
        'Warga Desa Harmoni menimba air bersih dari sumur balai desa dengan katrol tetap agar arah tarikan ke bawah terbantu oleh berat badan sendiri.',
      misconceptionNote:
        'Katrol tetap (KM = 1) tidak memperkecil gaya kuasa, tetapi sangat membantu karena mengubah arah tarikan ke atas menjadi ke bawah.',
    },
    {
      id: 'roda_poros',
      title: 'Roda Berporos',
      subtitle: 'Roda gerobak, setir, engkol timba, roda gigi sepeda',
      principle:
        'Roda berjari-jari besar (R) terhubung kaku dengan poros berjari-jari kecil (r). Gaya kecil pada tepi roda menghasilkan gaya putar lebih besar pada poros.',
      formulaForce: 'F = (W × r) / R',
      formulaKM: 'KM = R / r',
      villageExample:
        'Gerobak dorong panen dan roda sepeda pengangkut sayur milik warga bekerja menggunakan prinsip roda berporos yang mengurangi gesekan tanah.',
      misconceptionNote:
        'Agar tenaga makin ringan (KM besar), jari-jari roda pemutar (R) harus jauh lebih besar daripada jari-jari poros (r).',
    },
  ] as ConceptCardItem[],

  mission2Quiz: [
    {
      id: 'm2_q1',
      question:
        'Saat menaikkan karung beras 40 kg (W = 400 N) ke bak pikap setinggi 1 m menggunakan papan sepanjang 4 m, berapakah gaya dorong minimal ideal (F) yang dibutuhkan?',
      options: ['50 N', '100 N', '200 N', '400 N'],
      correctIndex: 1,
      hint1: 'Gunakan rumus bidang miring: F = (W × h) / s.',
      hint2: 'Substitusikan W = 400 N, h = 1 m, dan s = 4 m. Hitung (400 × 1) ÷ 4.',
      explanation:
        'F = (400 N × 1 m) / 4 m = 100 N, dengan Keuntungan Mekanis KM = s / h = 4 / 1 = 4.',
    },
    {
      id: 'm2_q2',
      question:
        'Gerobak dorong beroda satu yang dipakai Koh Hendra meletakkan beban pasir di antara roda (titik tumpu) dan pegangan tangan (kuasa). Alat ini termasuk...',
      options: [
        'Tuas Jenis 1',
        'Tuas Jenis 2',
        'Tuas Jenis 3',
        'Katrol Bebas',
      ],
      correctIndex: 1,
      hint1: 'Perhatikan komponen apa yang berada di TENGAH antara kedua ujung lainnya.',
      hint2: 'Pada gerobak dorong, urutannya adalah Tumpu (roda) — Beban (bak pasir) — Kuasa (pegangan). Beban berada di tengah!',
      explanation:
        'Tuas Jenis 2 memiliki posisi Beban di antara Titik Tumpu dan Titik Kuasa, sehingga lk selalu lebih panjang daripada lb (KM > 1).',
    },
    {
      id: 'm2_q3',
      question:
        'Mengapa katrol tetap pada sumur timba di Balai Desa tetap memudahkan warga meski Keuntungan Mekanisnya (KM) bernilai 1?',
      options: [
        'Karena meniadakan gaya gravitasi air',
        'Karena mengubah arah gaya angkat ke atas menjadi tarikan ke bawah',
        'Karena mengurangi massa ember secara otomatis',
        'Karena memperbesar usaha yang dikeluarkan',
      ],
      correctIndex: 1,
      hint1: 'Coba bayangkan arah tarikanmu saat mengambil air memakai katrol tetap dibandingkan mengangkat langsung.',
      hint2: 'Menarik tali ke arah bawah dibantu berat tubuh sendiri sehingga terasa lebih nyaman daripada mengangkat vertikal ke atas.',
      explanation:
        'Katrol tetap memiliki KM = 1 (F = W), namun memudahkan kerja karena mengubah arah gaya tarik ke bawah.',
    },
  ] as QuizQuestion[],

  mission4Quiz: [
    {
      id: 'm4_q1',
      question:
        'Pak Karto menggunakan pengungkit sepanjang 2 m untuk menggeser batu 600 N. Jika jarak batu ke titik tumpu (lb) adalah 0,4 m dan lengan kuasa (lk) adalah 1,6 m, berapakah Keuntungan Mekanis (KM) tuas tersebut?',
      options: ['2', '3', '4', '5'],
      correctIndex: 2,
      hint1: 'Ingat rumus Keuntungan Mekanis pada tuas: KM = lk / lb.',
      hint2: 'Bagi lengan kuasa lk = 1,6 m dengan lengan beban lb = 0,4 m.',
      explanation:
        'KM = lk / lb = 1,6 m / 0,4 m = 4. Artinya gaya kuasa yang dibutuhkan cukup F = 600 N / 4 = 150 N.',
    },
    {
      id: 'm4_q2',
      question:
        'Berdasarkan eksperimen Lab Maya bidang miring dengan tinggi (h) tetap, jika panjang lintasan (s) diperbesar menjadi 2 kali lipat, apa yang terjadi pada gaya kuasa (F)?',
      options: [
        'Gaya kuasa F menjadi 2 kali lebih besar',
        'Gaya kuasa F menjadi setengahnya (lebih ringan)',
        'Gaya kuasa F tetap sama',
        'Usaha total menjadi nol',
      ],
      correctIndex: 1,
      hint1: 'Lihat hubungan F = (W × h) / s. Variabel s berada di penyebut.',
      hint2: 'Karena berbanding terbalik dengan s, semakin panjang papan miring s, semakin kecil gaya kuasa F.',
      explanation:
        'Gaya kuasa F berbanding terbalik dengan panjang lintasan s pada tinggi h tetap. Memperpanjang s menjadi 2× membuat F berkurang menjadi ½×.',
    },
  ] as QuizQuestion[],

  mission7Evaluation: [
    {
      id: 'm7_q1',
      question:
        'Cak Mat hendak menaikkan peti mangga bermassa 60 kg (g = 10 m/s²) ke bak truk setinggi 1,2 m. Ia memilih papan bidang miring sepanjang 3,6 m. Berapakah besar gaya dorong ideal yang ia perlukan?',
      options: ['150 N', '200 N', '300 N', '600 N'],
      correctIndex: 1,
      hint1: 'Hitung dulu berat peti W = m × g, lalu hitung KM = s / h.',
      hint2: 'W = 60 × 10 = 600 N. KM = 3,6 / 1,2 = 3. Maka F = W / KM.',
      explanation:
        'Berat beban W = 60 kg × 10 m/s² = 600 N. Keuntungan mekanis KM = 3,6 m / 1,2 m = 3, sehingga F = 600 N / 3 = 200 N.',
    },
    {
      id: 'm7_q2',
      question:
        'Sebuah batang bambu dipakai sebagai tuas Jenis 1 untuk mengangkat balok kayu 900 N. Jika lb = 0,5 m dan warga hanya mampu menekan dengan gaya maksimal 300 N, berapakah panjang lengan kuasa (lk) minimal agar balok terangkat?',
      options: ['1,0 m', '1,5 m', '2,0 m', '2,5 m'],
      correctIndex: 1,
      hint1: 'Gunakan keseimbangan tuas: F × lk = W × lb.',
      hint2: '300 × lk = 900 × 0,5 → 300 × lk = 450 → lk = 450 / 300.',
      explanation:
        'Dari syarat seimbang F × lk = W × lb, diperoleh lk = (900 N × 0,5 m) / 300 N = 1,5 m (KM = 3).',
    },
    {
      id: 'm7_q3',
      question:
        'Pada kegiatan gotong royong mengangkat genteng Balai Desa ke lantai atas dengan sistem katrol majemuk yang memiliki 4 tali penahan beban, beban 400 N dapat diangkat dengan gaya ideal sebesar...',
      options: ['100 N', '200 N', '400 N', '1.600 N'],
      correctIndex: 0,
      hint1: 'Pada katrol majemuk ideal, Keuntungan Mekanis sama dengan jumlah tali yang menopang beban.',
      hint2: 'Dengan KM = 4, hitung F = W / KM = 400 N / 4.',
      explanation:
        'Katrol majemuk dengan 4 tali penahan memiliki KM = 4, sehingga gaya kuasa ideal F = 400 N / 4 = 100 N.',
    },
    {
      id: 'm7_q4',
      question:
        'Pernyataan manakah yang PALING BENAR tentang konsep usaha dan pesawat sederhana berdasarkan hasil Lab Maya?',
      options: [
        'Pesawat sederhana menghilangkan energi yang dibutuhkan untuk memindahkan benda.',
        'Pesawat sederhana memperkecil gaya kuasa dengan mengorbankan jarak tempuh lebih jauh sehingga usaha ideal tetap sama.',
        'Semakin pendek bidang miring pada ketinggian yang sama, semakin kecil gaya dorong yang dibutuhkan.',
        'Tuas Jenis 3 selalu menghasilkan Keuntungan Mekanis lebih dari 1.',
      ],
      correctIndex: 1,
      hint1: 'Ingat kembali miskonsepsi yang diuji di Misi 2 & Misi 3 tentang hubungan gaya dan jarak.',
      hint2: 'Dalam kondisi ideal tanpa gesekan, W_beban × h selalu sama dengan F × s (usaha tetap).',
      explanation:
        'Pesawat sederhana tidak mengurangi usaha total (W = F × s tetap pada kondisi ideal), melainkan memperkecil gaya F dengan memperpanjang lintasan s atau mengubah arah gaya.',
    },
    {
      id: 'm7_q5',
      question:
        'Balai Desa memiliki undakan setinggi 0,6 m. Jika standar aman kemiringan jalur kursi roda mensyaratkan Keuntungan Mekanis minimal 5 agar pendorong tidak kelelahan, berapa panjang lintasan ramp minimal yang harus dibangun?',
      options: ['1,8 m', '2,4 m', '3,0 m', '4,2 m'],
      correctIndex: 2,
      hint1: 'Ingat rumus KM bidang miring: KM = s / h.',
      hint2: 'Dengan KM = 5 dan h = 0,6 m, maka s = KM × h = 5 × 0,6.',
      explanation:
        'Agar KM = 5 pada tinggi h = 0,6 m, panjang lintasan ramp minimal adalah s = 5 × 0,6 m = 3,0 m.',
    },
  ] as QuizQuestion[],

  badges: [
    { id: 'badge_m1', missionIndex: 1, name: 'Pengamat Desa', subtitle: 'Merumuskan masalah & hipotesis' },
    { id: 'badge_m2', missionIndex: 2, name: 'Ahli Prinsip Mekanis', subtitle: 'Menguasai 4 jenis pesawat sederhana' },
    { id: 'badge_m3', missionIndex: 3, name: 'Peneliti Lab Maya', subtitle: 'Merekam minimal 3 data simulasi' },
    { id: 'badge_m4', missionIndex: 4, name: 'Analis Grafik Gaya', subtitle: 'Menafsirkan pola data & hitungan' },
    { id: 'badge_m5', missionIndex: 5, name: 'Insinyur Ramp Inklusif', subtitle: 'Merancang ramp aman Balai Desa' },
    { id: 'badge_m6', missionIndex: 6, name: 'Pemikir Reflektif', subtitle: 'Menyimpulkan temuan gotong royong' },
    { id: 'badge_m7', missionIndex: 7, name: 'Detektif Sains Andal', subtitle: 'Menuntaskan evaluasi akhir' },
  ] as BadgeItem[],

  scienceReferences: [
    {
      title: 'Buku Siswa Ilmu Pengetahuan Alam SMP/MTs Kelas VIII (Kurikulum Merdeka)',
      source: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi Republik Indonesia — Bab Usaha, Energi, dan Pesawat Sederhana.',
    },
    {
      title: 'Prinsip Mekanika Klasik & Kesetimbangan Tuas/Bidang Miring',
      source: 'Hukum Kesetimbangan Momen Gaya (τ = F × l) dan Kekekalan Usaha Mekanis (W = F × s) pada mesin sederhana ideal.',
    },
    {
      title: 'Pedoman Aksesibilitas Jalur Landai (Ramp)',
      source: 'Prinsip ergonomis kemiringan jalur kursi roda yang aman dan landai agar gaya dorong tetap ringan dan terkendali.',
    },
  ],
} as const;
