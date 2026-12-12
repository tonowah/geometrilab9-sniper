import {
  DiagnosticQuestion,
  FinalQuestion,
  GroupAssignment,
  QuizQuestion,
} from '../types';

export interface ApersepsiPhenomenon {
  id: string;
  title: string;
  contextLabel: string;
  imageUrl: string;
  imageAlt: string;
  observationPrompt: string;
  curiosityHooks: string[];
}

export const APERSEPSI_PHENOMENA: ApersepsiPhenomenon[] = [
  {
    id: 'game-grid',
    title: 'Karakter Game & Portal Cermin',
    contextLabel: 'Fenomena 01 · Gim Digital',
    imageUrl: '/src/assets/images/apersepsi_game_grid_1797025542766.jpg',
    imageAlt: 'Ilustrasi siswa bermain gim puzzle grid koordinat dengan portal cermin',
    observationPrompt:
      'Saat karakter melangkah 4 petak ke kanan lalu melewati portal cermin, ukuran tubuhnya tetap sama tetapi arah hadapnya berubah terbalik.',
    curiosityHooks: [
      'Bagaimana komputer menghitung posisi baru karakter hanya dari tombol arah yang ditekan?',
      'Mengapa di dalam portal cermin bagian kanan dan kiri bertukar, padahal atas dan bawah tidak?',
      'Jika portal dimiringkan 45 derajat, di petak mana karakter akan muncul?',
    ],
  },
  {
    id: 'batik-kawung',
    title: 'Simetri Tersembunyi pada Kain Batik',
    contextLabel: 'Fenomena 02 · Seni & Budaya',
    imageUrl: '/src/assets/images/apersepsi_batik_tessellation_1797025542113.jpg',
    imageAlt: 'Kain batik motif geometris kawung dengan jangka dan penggaris segitiga',
    observationPrompt:
      'Seorang pembatik hanya menggambar satu kelopak dasar, lalu mengulanginya hingga menutupi seluruh kain dengan pola yang presisi.',
    curiosityHooks: [
      'Berapa kali dan ke arah mana saja motif dasar itu digeser atau diputar agar tidak bertumpuk?',
      'Apakah cukup memutar motif tanpa mencerminkannya untuk menghasilkan pola kawung utuh?',
      'Bagaimana cara desainer memastikan jarak antar-motif tetap sama di seluruh permukaan kain?',
    ],
  },
  {
    id: 'spotlight-shadow',
    title: 'Bayangan Raksasa dari Miniatur Kertas',
    contextLabel: 'Fenomena 03 · Proyeksi Cahaya',
    imageUrl: '/src/assets/images/apersepsi_pinhole_zoom_1797025542593.jpg',
    imageAlt: 'Model rumah kertas disinari lampu sorot menghasilkan bayangan besar di dinding berpetak',
    observationPrompt:
      'Sebuah rumah kertas kecil disinari lampu sorot, lalu bayangannya pada dinding berpetak membesar berkali-kali lipat namun bentuk atapnya tetap sebangun.',
    curiosityHooks: [
      'Apa yang terjadi pada ukuran bayangan jika lampu digeser lebih dekat ke rumah kertas?',
      'Mengapa sudut kemiringan atap pada bayangan tidak berubah meskipun ukurannya membesar?',
      'Bisakah bayangan menjadi lebih kecil dari bendanya, atau bahkan terbalik posisinya?',
    ],
  },
];

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'diag-1',
    topic: 'Koordinat Kartesius',
    prompt: 'Titik P berada pada koordinat (-4, 5). Di kuadran manakah letak titik P pada bidang Kartesius?',
    options: [
      'Kuadran I',
      'Kuadran II',
      'Kuadran III',
      'Kuadran IV',
    ],
    correctIndex: 1,
    explanation: 'Nilai x negatif (-4) dan nilai y positif (5) berada di sebelah kiri sumbu-Y dan di atas sumbu-X, yaitu Kuadran II.',
  },
  {
    id: 'diag-2',
    topic: 'Jarak Titik ke Sumbu',
    prompt: 'Berapakah jarak titik K(3, -6) terhadap sumbu-X?',
    options: [
      '3 satuan',
      '6 satuan',
      '-6 satuan',
      '9 satuan',
    ],
    correctIndex: 1,
    explanation: 'Jarak selalu bernilai positif. Jarak titik (x, y) ke sumbu-X ditentukan oleh |y| = |-6| = 6 satuan.',
  },
  {
    id: 'diag-3',
    topic: 'Arah & Besar Sudut',
    prompt: 'Jarum panjang jam bergerak dari angka 12 menuju angka 3. Berapa besar sudut dan arah perputarannya?',
    options: [
      '90° searah jarum jam',
      '90° berlawanan arah jarum jam',
      '180° searah jarum jam',
      '45° searah jarum jam',
    ],
    correctIndex: 0,
    explanation: 'Seperempat putaran penuh adalah 1/4 × 360° = 90°, bergerak ke kanan mengikuti arah jarum jam.',
  },
  {
    id: 'diag-4',
    topic: 'Konsep Pencerminan',
    prompt: 'Jika kamu berdiri 2 meter di depan cermin datar, berapakah jarak antara dirimu dan bayanganmu di dalam cermin?',
    options: [
      '1 meter',
      '2 meter',
      '4 meter',
      '6 meter',
    ],
    correctIndex: 2,
    explanation: 'Jarak benda ke cermin sama dengan jarak bayangan ke cermin (2 m + 2 m = 4 m).',
  },
  {
    id: 'diag-5',
    topic: 'Skala & Perbandingan',
    prompt: 'Sebuah foto berukuran 4 cm × 6 cm diperbesar sehingga panjang sisi 4 cm menjadi 12 cm. Berapakah panjang sisi lainnya agar sebangun?',
    options: [
      '14 cm',
      '16 cm',
      '18 cm',
      '24 cm',
    ],
    correctIndex: 2,
    explanation: 'Faktor perbesaran adalah 12 / 4 = 3 kali lipat, sehingga 6 cm × 3 = 18 cm.',
  },
];

export interface TopicFormulaRow {
  caseLabel: string;
  mapping: string;
  example: string;
}

export interface MateriChapter {
  id: 'translasi' | 'refleksi' | 'rotasi' | 'dilatasi' | 'komposisi';
  title: string;
  subtitle: string;
  summary: string;
  keyProperties: string[];
  formulas: TopicFormulaRow[];
  workedExample: {
    question: string;
    steps: string[];
    answer: string;
  };
}

export const MATERI_CHAPTERS: MateriChapter[] = [
  {
    id: 'translasi',
    title: '1. Translasi (Pergeseran)',
    subtitle: 'Memindahkan setiap titik bangun geometri dengan jarak dan arah tertentu tanpa mengubah bentuk maupun ukuran.',
    summary:
      'Translasi dinyatakan oleh pasangan bilangan T(a, b). Komponen a menunjukkan pergeseran mendatar (kanan jika a > 0, kiri jika a < 0), sedangkan komponen b menunjukkan pergeseran tegak (atas jika b > 0, bawah jika b < 0).',
    keyProperties: [
      'Bangun hasil translasi selalu kongruen (bentuk, ukuran, dan orientasi arah tetap sama).',
      'Setiap titik pada bangun bergerak mengikuti vektor pergeseran yang identik.',
      'Translasi berturut-turut T₁(a, b) dilanjutkan T₂(c, d) setara dengan T(a+c, b+d).',
    ],
    formulas: [
      {
        caseLabel: 'Translasi oleh T(a, b)',
        mapping: '(x, y) → (x + a, y + b)',
        example: 'A(2, -3) digeser T(4, 5) → A\'(6, 2)',
      },
      {
        caseLabel: 'Mencari vektor T dari A dan A\'',
        mapping: 'a = x\' - x,  b = y\' - y',
        example: 'P(1, 4) → P\'(-2, 7), maka T = (-3, 3)',
      },
    ],
    workedExample: {
      question: 'Segitiga ABC dengan A(1, 2), B(4, 2), dan C(2, 5) ditranslasikan oleh T(-3, 4). Tentukan koordinat bayangannya!',
      steps: [
        'Terapkan rumus (x, y) → (x - 3, y + 4) ke setiap titik sudut.',
        'A\' = (1 + (-3), 2 + 4) = (-2, 6)',
        'B\' = (4 + (-3), 2 + 4) = (1, 6)',
        'C\' = (2 + (-3), 5 + 4) = (-1, 9)',
      ],
      answer: 'A\'(-2, 6), B\'(1, 6), dan C\'(-1, 9).',
    },
  },
  {
    id: 'refleksi',
    title: '2. Refleksi (Pencerminan)',
    subtitle: 'Memindahkan titik atau bangun melalui garis atau titik cermin sehingga jarak objek ke cermin sama dengan jarak bayangan ke cermin.',
    summary:
      'Pada refleksi, ukuran dan bentuk bangun tidak berubah (kongruen), tetapi orientasi hadapnya berlawanan (seperti tangan kiri dan tangan kanan di depan cermin). Garis yang menghubungkan titik asal dan bayangannya selalu tegak lurus terhadap cermin.',
    keyProperties: [
      'Jarak titik asal ke sumbu cermin sama persis dengan jarak bayangan ke sumbu cermin.',
      'Titik yang berada tepat di atas garis cermin tidak berpindah posisi (titik invarian).',
      'Orientasi urutan titik sudut (misal searah jarum jam) berubah menjadi berlawanan arah.',
    ],
    formulas: [
      { caseLabel: 'Terhadap Sumbu-X (y = 0)', mapping: '(x, y) → (x, -y)', example: '(3, 5) → (3, -5)' },
      { caseLabel: 'Terhadap Sumbu-Y (x = 0)', mapping: '(x, y) → (-x, y)', example: '(3, 5) → (-3, 5)' },
      { caseLabel: 'Terhadap Titik Asal O(0, 0)', mapping: '(x, y) → (-x, -y)', example: '(3, 5) → (-3, -5)' },
      { caseLabel: 'Terhadap Garis y = x', mapping: '(x, y) → (y, x)', example: '(3, 5) → (5, 3)' },
      { caseLabel: 'Terhadap Garis y = -x', mapping: '(x, y) → (-y, -x)', example: '(3, 5) → (-5, -3)' },
      { caseLabel: 'Terhadap Garis x = h', mapping: '(x, y) → (2h - x, y)', example: 'x=4: (1, 5) → (7, 5)' },
      { caseLabel: 'Terhadap Garis y = k', mapping: '(x, y) → (x, 2k - y)', example: 'y=2: (3, 5) → (3, -1)' },
    ],
    workedExample: {
      question: 'Titik M(-2, 6) dicerminkan terhadap garis x = 3. Di manakah posisi bayangan M\'?',
      steps: [
        'Gunakan rumus refleksi terhadap garis vertikal x = h: (x, y) → (2h - x, y).',
        'Substitusi h = 3, x = -2, dan y = 6.',
        'x\' = 2(3) - (-2) = 6 + 2 = 8, sedangkan y\' tetap 6.',
      ],
      answer: 'M\'(8, 6).',
    },
  },
  {
    id: 'rotasi',
    title: '3. Rotasi (Perputaran)',
    subtitle: 'Memutar setiap titik pada bangun datar mengelilingi suatu titik pusat sejauh sudut tertentu dan arah tertentu.',
    summary:
      'Dalam matematika, sudut putar bertanda positif (+) berarti berlawanan arah jarum jam (counter-clockwise), sedangkan sudut bertanda negatif (-) berarti searah jarum jam (clockwise). Bangun hasil rotasi tetap kongruen dengan bangun semula.',
    keyProperties: [
      'Jarak setiap titik ke titik pusat rotasi selalu tetap sebelum dan sesudah diputar.',
      'Rotasi +90° (berlawanan jarum jam) ekuivalen dengan rotasi -270° (searah jarum jam).',
      'Rotasi +180° dan -180° menghasilkan posisi bayangan yang sama persis.',
    ],
    formulas: [
      { caseLabel: 'Pusat O(0,0), sudut +90° (atau -270°)', mapping: '(x, y) → (-y, x)', example: '(4, 2) → (-2, 4)' },
      { caseLabel: 'Pusat O(0,0), sudut -90° (atau +270°)', mapping: '(x, y) → (y, -x)', example: '(4, 2) → (2, -4)' },
      { caseLabel: 'Pusat O(0,0), sudut ±180°', mapping: '(x, y) → (-x, -y)', example: '(4, 2) → (-4, -2)' },
      { caseLabel: 'Pusat P(a,b), sudut +90°', mapping: '(x, y) → (-(y - b) + a, (x - a) + b)', example: 'Pusat (1,1): (4,2) → (0,4)' },
      { caseLabel: 'Pusat P(a,b), sudut -90°', mapping: '(x, y) → ((y - b) + a, -(x - a) + b)', example: 'Pusat (1,1): (4,2) → (2,-2)' },
      { caseLabel: 'Pusat P(a,b), sudut ±180°', mapping: '(x, y) → (2a - x, 2b - y)', example: 'Pusat (1,1): (4,2) → (-2,0)' },
    ],
    workedExample: {
      question: 'Titik R(5, -2) dirotasikan sebesar 90° searah jarum jam terhadap pusat O(0, 0). Tentukan R\'!',
      steps: [
        'Searah jarum jam berarti sudut bernilai negatif: θ = -90°.',
        'Aturan R[O, -90°] adalah (x, y) → (y, -x).',
        'Substitusi x = 5 dan y = -2 → R\'(-2, -5).',
      ],
      answer: 'R\'(-2, -5).',
    },
  },
  {
    id: 'dilatasi',
    title: '4. Dilatasi (Perkalian Ukuran)',
    subtitle: 'Mengubah ukuran (memperbesar atau memperkecil) bangun geometri berdasarkan titik pusat dan faktor skala k.',
    summary:
      'Berbeda dengan tiga transformasi sebelumnya, dilatasi mengubah ukuran bangun namun tetap mempertahankan bentuknya (sebangun). Besar perubahan ditentukan oleh faktor skala k.',
    keyProperties: [
      'Jika k > 1: bangun diperbesar dan searah dari titik pusat.',
      'Jika 0 < k < 1: bangun diperkecil dan searah dari titik pusat.',
      'Jika k < 0: posisi bangun terbalik berlawanan arah melewati titik pusat.',
      'Luas bangun hasil dilatasi menjadi k² kali luas bangun mula-mula.',
    ],
    formulas: [
      { caseLabel: 'Pusat O(0,0), faktor skala k', mapping: '(x, y) → (k·x, k·y)', example: 'k=3: (2, -1) → (6, -3)' },
      { caseLabel: 'Pusat P(a,b), faktor skala k', mapping: '(x, y) → (a + k(x - a), b + k(y - b))', example: 'P(1,2), k=2: (3,4) → (5,6)' },
    ],
    workedExample: {
      question: 'Titik D(3, 5) didilatasikan dengan pusat P(1, 2) dan faktor skala k = -2. Tentukan bayangan D\'!',
      steps: [
        'Gunakan rumus pusat P(a, b): x\' = a + k(x - a) dan y\' = b + k(y - b).',
        'x\' = 1 + (-2)(3 - 1) = 1 + (-2)(2) = 1 - 4 = -3.',
        'y\' = 2 + (-2)(5 - 2) = 2 + (-2)(3) = 2 - 6 = -4.',
      ],
      answer: 'D\'(-3, -4).',
    },
  },
  {
    id: 'komposisi',
    title: '5. Komposisi Transformasi',
    subtitle: 'Menggabungkan dua atau lebih transformasi secara berurutan pada objek yang sama.',
    summary:
      'Dalam notasi T₂ ∘ T₁ (dibaca T₂ bundaran T₁), transformasi T₁ dikerjakan terlebih dahulu untuk menghasilkan bayangan pertama P\', kemudian P\' dikenai transformasi T₂ untuk menghasilkan bayangan akhir P\'\'. Urutan pengerjaan sangat menentukan hasil akhir!',
    keyProperties: [
      'Pada umumnya komposisi transformasi TIDAK bersifat komutatif (T₂ ∘ T₁ ≠ T₁ ∘ T₂).',
      'Komposisi dua translasi selalu bersifat komutatif karena penjumlahan vektor berlaku bolak-balik.',
      'Dua refleksi terhadap garis sejajar x = a lalu x = b setara dengan translasi mendatar sejauh 2(b - a).',
    ],
    formulas: [
      { caseLabel: 'Notasi T₂ ∘ T₁(P)', mapping: 'P → T₁(P) = P\' → T₂(P\') = P\'\'', example: 'Kerjakan T₁ dulu, baru T₂' },
      { caseLabel: 'Translasi T₁(a,b) lalu T₂(c,d)', mapping: '(x, y) → (x + a + c, y + b + d)', example: 'T(2,1) lalu T(-1,4) = T(1,5)' },
    ],
    workedExample: {
      question: 'Titik K(2, -3) dicerminkan terhadap sumbu-Y, lalu hasilnya dirotasikan +90° terhadap pusat O(0,0). Tentukan K\'\'!',
      steps: [
        'Langkah 1 (Refleksi sumbu-Y): K(2, -3) → K\'(-2, -3).',
        'Langkah 2 (Rotasi +90° pusat O): (x, y) → (-y, x).',
        'Substitusi K\'(-2, -3): K\'\' = (-(-3), -2) = (3, -2).',
      ],
      answer: 'K\'\'(3, -2).',
    },
  },
];

export const GROUP_ASSIGNMENTS: GroupAssignment[] = [
  {
    id: 1,
    groupName: 'Kelompok 1',
    missionTitle: 'Arsitek Level Gim 2D (Translasi Beruntun)',
    focusTopic: 'Translasi & Jalur Vektor',
    challengeScenario:
      'Tim kalian merancang level gim platformer di bidang Kartesius. Karakter mulai di P(1, 2) dan harus mengambil 3 koin emas di titik K₁(5, 4), K₂(2, 8), dan K₃(-3, 5) sebelum tiba di pintu keluar G(0, 0).',
    tasks: [
      'Tentukan vektor translasi T₁ (dari P ke K₁), T₂ (dari K₁ ke K₂), T₃ (dari K₂ ke K₃), dan T₄ (dari K₃ ke G).',
      'Buktikan secara aljabar bahwa jumlah seluruh vektor T₁ + T₂ + T₃ + T₄ setara dengan vektor langsung dari P ke G.',
      'Rancang satu rintangan berbentuk segitiga ABC dengan koordinat bebas, lalu geser rintangan tersebut agar tepat menghalangi koordinat (3, 6).',
    ],
    presentationDeliverables: [
      'Peta koordinat rute karakter beserta panah vektor translasi berwarna.',
      'Bukti perhitungan penjumlahan vektor T₁ sampai T₄.',
      'Penjelasan apakah urutan pengambilan koin memengaruhi total perpindahan akhir dari P ke G.',
    ],
  },
  {
    id: 2,
    groupName: 'Kelompok 2',
    missionTitle: 'Desainer Motif Batik Simetris (Refleksi Ganda)',
    focusTopic: 'Refleksi Sumbu & Garis y = x, y = -x',
    challengeScenario:
      'Kalian diminta membuat satu blok motif dasar berbentuk segiempat tak beraturan di Kuadran I: A(1, 2), B(3, 1), C(4, 4), D(2, 4), lalu menggandakannya ke kuadran lain menggunakan cermin matematika agar membentuk pola kain simetris.',
    tasks: [
      'Cerminkan segiempat ABCD terhadap sumbu-Y untuk mengisi Kuadran II, lalu terhadap sumbu-X untuk mengisi Kuadran IV.',
      'Cerminkan segiempat hasil di Kuadran II terhadap sumbu-X untuk mengisi Kuadran III, dan bandingkan hasilnya jika ABCD langsung dicerminkan terhadap titik asal O(0,0).',
      'Uji apa yang terjadi jika ABCD dicerminkan terhadap garis y = x dan garis x = 5 pada Simulator 2D.',
    ],
    presentationDeliverables: [
      'Gambar utuh 4 kuadran hasil pencerminan dengan label seluruh titik sudut.',
      'Kesimpulan: apakah refleksi sumbu-Y dilanjutkan sumbu-X sama dengan refleksi terhadap O(0,0)?',
      'Demonstrasi langsung pergeseran cermin x = h di depan kelas.',
    ],
  },
  {
    id: 3,
    groupName: 'Kelompok 3',
    missionTitle: 'Navigator Radar & Baling-Baling Drone (Rotasi)',
    focusTopic: 'Rotasi Pusat O(0,0) dan Pusat (a,b)',
    challengeScenario:
      'Sebuah drone pengawas memantau titik koordinat dari menara kontrol di M(2, 1). Lengan pemindai drone memanjang ke titik S(6, 3) dan harus berputar mengamati 4 sektor berbeda.',
    tasks: [
      'Hitung posisi ujung pemindai S jika berputar mengelilingi titik pusat menara M(2, 1) sebesar +90°, +180°, dan -90° (gunakan rumus rotasi pusat P(a,b)!).',
      'Bandingkan hasilnya jika siswa keliru menganggap pusat putar adalah O(0,0), lalu hitung selisih jarak kesalahannya!',
      'Tentukan bangun segitiga yang jika diputar 180° terhadap pusatnya sendiri akan menempati posisi yang persis sama.',
    ],
    presentationDeliverables: [
      'Diagram lintasan melingkar ujung pemindai S mengelilingi menara M(2,1).',
      'Analisis kesalahan fatal antara rotasi pusat (0,0) dan pusat (2,1).',
      'Simulasi 3D putaran objek pada sumbu Y dan Z di proyektor kelas.',
    ],
  },
  {
    id: 4,
    groupName: 'Kelompok 4',
    missionTitle: 'Animator Kamera & Proyektor Skala (Dilatasi)',
    focusTopic: 'Dilatasi Faktor Skala Positif, Pecahan, & Negatif',
    challengeScenario:
      'Studio animasi kalian harus membuat efek zoom-in, zoom-out, dan lensa terbalik (efek kamera lubang jarum) untuk logo segitiga P(2, 1), Q(4, 1), R(3, 4).',
    tasks: [
      'Hitung koordinat bayangan jika logo didilatasikan dengan pusat O(0,0) dan faktor skala k = 2, k = 0,5, dan k = -2.',
      'Hitung luas segitiga awal PQR, lalu buktikan hubungan matematis antara faktor skala k dengan luas segitiga bayangan untuk ketiga nilai k tersebut.',
      'Uji dilatasi dengan pusat baru di titik P(2, 1) dan k = 3: titik sudut mana yang tidak bergerak sama sekali, dan mengapa?',
    ],
    presentationDeliverables: [
      'Tabel perbandingan panjang alas, tinggi, dan luas bangun sebelum vs sesudah dilatasi.',
      'Penjelasan visual makna tanda negatif pada k = -2.',
      'Demo interaktif slider faktor skala k pada grafik Kartesius.',
    ],
  },
  {
    id: 5,
    groupName: 'Kelompok 5',
    missionTitle: 'Detektif Urutan Transformasi (Komposisi Non-Komutatif)',
    focusTopic: 'Komposisi Transformasi & Uji Komutatif',
    challengeScenario:
      'Sebuah robot pengantar barang di gudang berada di posisi R(3, 1). Programmer A menjalankan perintah: "Refleksi sumbu-X dulu, baru Translasi T(2, 4)". Programmer B menukar urutan: "Translasi T(2, 4) dulu, baru Refleksi sumbu-X".',
    tasks: [
      'Hitung posisi akhir robot menurut Programmer A dan menurut Programmer B. Apakah robot tiba di titik yang sama?',
      'Uji lagi dua pasang transformasi lain: (a) Rotasi +90° & Refleksi sumbu-Y, serta (b) Translasi T(3, -1) & Translasi T(-2, 5).',
      'Rumuskan aturan umum kapan urutan transformasi BOLEH ditukar dan kapan TIDAK BOLEH ditukar!',
    ],
    presentationDeliverables: [
      'Jejak koordinat lengkap versi Programmer A vs Programmer B pada bidang Kartesius.',
      'Kesimpulan hukum komutatif pada komposisi transformasi.',
      'Tantangan 1 soal cepat untuk dijawab oleh kelompok lain saat presentasi.',
    ],
  },
  {
    id: 6,
    groupName: 'Kelompok 6',
    missionTitle: 'Inspektur Ruang 3D & Bangun Ruang (Transformasi 3D)',
    focusTopic: 'Transformasi di Ruang 3 Dimensi (X, Y, Z)',
    challengeScenario:
      'Kalian bertugas mengeksplorasi bagaimana bangun 3D berperilaku di ruang koordinat (x, y, z) menggunakan Simulator 3D GeometriLab 9.',
    tasks: [
      'Amati titik puncak atap model 3D pada Simulator 3D. Catat koordinat awalnya P(x, y, z).',
      'Lakukan tiga percobaan: (1) Translasi (+2, +1, -2), (2) Refleksi terhadap bidang YZ (x = 0), dan (3) Rotasi sumbu-Y sebesar 90°.',
      'Bandingkan perbedaan antara refleksi terhadap garis 2D dengan refleksi terhadap bidang cermin 3D (bidang XY, YZ, dan XZ).',
    ],
    presentationDeliverables: [
      'Demo langsung di Simulator 3D dengan memutar sudut kamera agar seluruh kelas melihat bayangan 3D.',
      'Tabel koordinat awal dan bayangan 3D hasil percobaan.',
      'Penjelasan tentang bagaimana rotasi terhadap sumbu-Y di 3D mirip dengan rotasi 2D pada bidang datar XZ.',
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'quiz-1',
    category: 'Translasi',
    prompt: 'Titik A(-3, 7) ditranslasikan oleh T(5, -4). Koordinat bayangan titik A adalah ...',
    hint: 'Tambahkan masing-masing komponen: x\' = x + a dan y\' = y + b.',
    options: ['A\'(2, 3)', 'A\'(-8, 11)', 'A\'(2, 11)', 'A\'(-8, 3)'],
    correctIndex: 0,
    explanation: 'x\' = -3 + 5 = 2 dan y\' = 7 + (-4) = 3, sehingga bayangannya adalah A\'(2, 3).',
  },
  {
    id: 'quiz-2',
    category: 'Refleksi',
    prompt: 'Bayangan titik B(4, -9) jika dicerminkan terhadap garis y = x adalah ...',
    hint: 'Pencerminan terhadap garis y = x menukar posisi koordinat x dan y.',
    options: ['B\'(-4, 9)', 'B\'(-9, 4)', 'B\'(9, -4)', 'B\'(-4, -9)'],
    correctIndex: 1,
    explanation: 'Aturan refleksi terhadap garis y = x adalah (x, y) → (y, x). Maka (4, -9) → (-9, 4).',
  },
  {
    id: 'quiz-3',
    category: 'Refleksi',
    prompt: 'Titik C(2, 5) dicerminkan terhadap garis x = 6. Koordinat bayangan C\' adalah ...',
    hint: 'Gunakan rumus (2h - x, y) dengan h = 6.',
    options: ['C\'(10, 5)', 'C\'(4, 5)', 'C\'(2, 7)', 'C\'(8, 5)'],
    correctIndex: 0,
    explanation: 'x\' = 2(6) - 2 = 12 - 2 = 10, dan y\' tetap 5. Jadi C\'(10, 5).',
  },
  {
    id: 'quiz-4',
    category: 'Rotasi',
    prompt: 'Titik D(-6, 2) dirotasikan 90° berlawanan arah jarum jam dengan pusat O(0, 0). Hasil bayangannya adalah ...',
    hint: 'Sudut +90° memiliki pola (x, y) → (-y, x).',
    options: ['D\'(2, 6)', 'D\'(-2, -6)', 'D\'(6, -2)', 'D\'(-2, 6)'],
    correctIndex: 1,
    explanation: 'Dengan pola (-y, x), x\' = -(2) = -2 dan y\' = -6, sehingga D\'(-2, -6).',
  },
  {
    id: 'quiz-5',
    category: 'Dilatasi',
    prompt: 'Sebuah persegi panjang memiliki luas 12 cm². Jika persegi panjang tersebut didilatasikan dengan faktor skala k = 3, berapakah luas bayangannya?',
    hint: 'Panjang dan lebar masing-masing dikalikan k, sehingga luas dikalikan k².',
    options: ['36 cm²', '72 cm²', '108 cm²', '144 cm²'],
    correctIndex: 2,
    explanation: 'Luas bayangan = k² × Luas awal = 3² × 12 = 9 × 12 = 108 cm².',
  },
  {
    id: 'quiz-6',
    category: 'Komposisi',
    prompt: 'Titik E(3, -1) ditranslasikan oleh T(1, 4), lalu hasilnya dicerminkan terhadap sumbu-X. Koordinat akhir E\'\' adalah ...',
    hint: 'Hitung dulu hasil translasi E\', kemudian ubah tanda y menjadi -y.',
    options: ['E\'\'(4, -3)', 'E\'\'(-4, 3)', 'E\'\'(4, 3)', 'E\'\'(-4, -3)'],
    correctIndex: 0,
    explanation: 'Tahap 1: E\' = (3+1, -1+4) = (4, 3). Tahap 2 (refleksi sumbu-X): (4, 3) → (4, -3).',
  },
];

/**
 * ASESMEN AKHIR: TEPAT 10 SOAL
 * - 5 Pilihan Ganda (PG): Nomor 1–5. Jawaban benar TIDAK selalu paling panjang!
 * - 2 MCMA (Multiple Choice Multiple Answers): Nomor 6–7.
 * - 3 True / False (Benar / Salah): Nomor 8–10.
 */
export const FINAL_ASSESSMENT_QUESTIONS: FinalQuestion[] = [
  // 5 SOAL PILIHAN GANDA
  {
    id: 'final-1',
    number: 1,
    type: 'PG',
    topic: 'Translasi',
    prompt:
      'Sebuah titik P(5, -3) digeser hingga menempati posisi bayangan P\'(-1, 4). Pasangan bilangan translasi T(a, b) yang memindahkan titik P ke P\' adalah ...',
    options: [
      { id: 'a', text: 'T(-6, 7)' },
      { id: 'b', text: 'T(4, 1) setelah dihitung selisih mundur' },
      { id: 'c', text: 'T(6, -7) karena bergerak ke kuadran empat' },
      { id: 'd', text: 'T(-4, 7) dengan arah geser ke kiri dan atas' },
    ],
    correctOptionIds: ['a'],
    explanation: 'a = x\' - x = -1 - 5 = -6 dan b = y\' - y = 4 - (-3) = 7. Jadi T(-6, 7).',
  },
  {
    id: 'final-2',
    number: 2,
    type: 'PG',
    topic: 'Refleksi',
    prompt:
      'Titik Q(-4, 7) dicerminkan terhadap garis y = -x. Manakah koordinat bayangan Q\' yang tepat?',
    options: [
      { id: 'a', text: 'Q\'(7, -4) karena kedua sumbu bertukar posisi saja' },
      { id: 'b', text: 'Q\'(-7, 4)' },
      { id: 'c', text: 'Q\'(4, -7) akibat pencerminan terhadap sumbu utama' },
      { id: 'd', text: 'Q\'(-7, -4) setelah tanda negatifnya dipindahkan' },
    ],
    correctOptionIds: ['b'],
    explanation: 'Aturan refleksi terhadap garis y = -x adalah (x, y) → (-y, -x). Maka (-4, 7) → (-7, 4).',
  },
  {
    id: 'final-3',
    number: 3,
    type: 'PG',
    topic: 'Rotasi',
    prompt:
      'Segitiga KLM dengan titik sudut K(3, 5) diputar sebesar 90° searah jarum jam dengan pusat putar O(0, 0). Koordinat bayangan K\' berada di ...',
    options: [
      { id: 'a', text: 'K\'(-5, 3) yang berada tepat di Kuadran II' },
      { id: 'b', text: 'K\'(-3, -5) karena berbalik setengah putaran' },
      { id: 'c', text: 'K\'(5, -3)' },
      { id: 'd', text: 'K\'(5, 3) setelah diputar seperempat putaran' },
    ],
    correctOptionIds: ['c'],
    explanation: 'Rotasi 90° searah jarum jam (θ = -90°) mengikuti aturan (x, y) → (y, -x). Jadi K(3, 5) → K\'(5, -3).',
  },
  {
    id: 'final-4',
    number: 4,
    type: 'PG',
    topic: 'Dilatasi',
    prompt:
      'Titik R(6, 2) didilatasikan dengan pusat P(2, -1) dan faktor skala k = 3. Koordinat bayangan R\' adalah ...',
    options: [
      { id: 'a', text: 'R\'(18, 6) hasil perkalian langsung dari titik pusat nol' },
      { id: 'b', text: 'R\'(14, 8)' },
      { id: 'c', text: 'R\'(12, 5) berdasarkan selisih koordinat awal dan akhir' },
      { id: 'd', text: 'R\'(10, 9) setelah dijumlahkan faktor pengalinya' },
    ],
    correctOptionIds: ['b'],
    explanation: 'x\' = 2 + 3(6 - 2) = 2 + 12 = 14, dan y\' = -1 + 3(2 - (-1)) = -1 + 9 = 8. Jadi R\'(14, 8).',
  },
  {
    id: 'final-5',
    number: 5,
    type: 'PG',
    topic: 'Komposisi Transformasi',
    prompt:
      'Titik S(-2, 4) dicerminkan terhadap garis y = 1, kemudian bayangannya ditranslasikan oleh T(5, -3). Letak bayangan akhir S\'\' adalah ...',
    options: [
      { id: 'a', text: 'S\'\'(3, -5)' },
      { id: 'b', text: 'S\'\'(3, -1) jika cerminnya dianggap sebagai sumbu datar' },
      { id: 'c', text: 'S\'\'(7, -5) karena pergeseran ke kanan menambah absis' },
      { id: 'd', text: 'S\'\'(-3, 5) sesudah dibalik kembali tanda ordinatnya' },
    ],
    correctOptionIds: ['a'],
    explanation:
      'Refleksi y = 1: S\' = (-2, 2(1) - 4) = (-2, -2). Kemudian translasi T(5, -3): S\'\' = (-2 + 5, -2 - 3) = (3, -5).',
  },

  // 2 SOAL MCMA (MULTIPLE CHOICE MULTIPLE ANSWERS)
  {
    id: 'final-6',
    number: 6,
    type: 'MCMA',
    topic: 'Sifat Isometri Transformasi',
    prompt:
      'Pilih SEMUA pernyataan yang BENAR mengenai sifat-sifat transformasi geometri berikut ini:',
    options: [
      { id: 'a', text: 'Translasi dan rotasi selalu menghasilkan bayangan yang kongruen dengan bangun asalnya.' },
      { id: 'b', text: 'Dilatasi dengan faktor skala k = 2 mengubah ukuran panjang sisi sekaligus mengubah besar sudut bangun.' },
      { id: 'c', text: 'Pada pencerminan (refleksi), setiap titik pada garis cermin tidak mengalami perpindahan posisi.' },
      { id: 'd', text: 'Rotasi +180° dan rotasi -180° pada pusat O(0,0) menghasilkan koordinat bayangan yang sama persis.' },
    ],
    correctOptionIds: ['a', 'c', 'd'],
    explanation:
      'Pernyataan (a), (c), dan (d) benar. Pernyataan (b) salah karena dilatasi mengubah panjang sisi, tetapi TIDAK mengubah besar sudut-sudut bangun (sebangun).',
  },
  {
    id: 'final-7',
    number: 7,
    type: 'MCMA',
    topic: 'Analisis Koordinat Bayangan',
    prompt:
      'Diketahui titik A(4, -2). Pilih SEMUA transformasi di bawah ini yang menghasilkan bayangan di koordinat A\'(-4, 2):',
    options: [
      { id: 'a', text: 'Refleksi terhadap titik asal O(0, 0)' },
      { id: 'b', text: 'Rotasi sebesar 180° dengan pusat O(0, 0)' },
      { id: 'c', text: 'Dilatasi dengan pusat O(0, 0) dan faktor skala k = -1' },
      { id: 'd', text: 'Refleksi terhadap garis y = x' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      'Refleksi O(0,0), Rotasi 180° pusat O, dan Dilatasi k = -1 pusat O semuanya memetakan (x, y) → (-x, -y), sehingga (4, -2) → (-4, 2). Sedangkan refleksi y = x menghasilkan (-2, 4).',
  },

  // 3 SOAL TRUE / FALSE (BENAR / SALAH)
  {
    id: 'final-8',
    number: 8,
    type: 'TF',
    topic: 'Translasi vs Refleksi',
    prompt:
      'Pernyataan: Jika sebuah segitiga ditranslasikan oleh T(3, -5) lalu hasilnya ditranslasikan lagi oleh T(-3, 5), maka seluruh titik sudut segitiga tersebut kembali ke koordinat semula.',
    options: [
      { id: 'benar', text: 'Benar' },
      { id: 'salah', text: 'Salah' },
    ],
    correctOptionIds: ['benar'],
    explanation:
      'Benar! Jumlah vektor translasinya adalah (3 + (-3), -5 + 5) = (0, 0), sehingga setiap titik kembali ke posisi awal.',
  },
  {
    id: 'final-9',
    number: 9,
    type: 'TF',
    topic: 'Dilatasi Faktor Skala Pecahan',
    prompt:
      'Pernyataan: Sebuah persegi dengan keliling 24 cm didilatasikan dengan faktor skala k = 1/2. Keliling bayangannya menjadi 6 cm.',
    options: [
      { id: 'benar', text: 'Benar' },
      { id: 'salah', text: 'Salah' },
    ],
    correctOptionIds: ['salah'],
    explanation:
      'Salah! Keliling adalah ukuran panjang (1 dimensi), sehingga keliling bayangan = |k| × keliling awal = 1/2 × 24 = 12 cm (bukan 6 cm).',
  },
  {
    id: 'final-10',
    number: 10,
    type: 'TF',
    topic: 'Komposisi Transformasi',
    prompt:
      'Pernyataan: Urutan pengerjaan komposisi antara Refleksi terhadap sumbu-X dan Translasi T(0, 4) selalu menghasilkan bayangan akhir yang sama meskipun urutannya dibalik.',
    options: [
      { id: 'benar', text: 'Benar' },
      { id: 'salah', text: 'Salah' },
    ],
    correctOptionIds: ['salah'],
    explanation:
      'Salah! Uji dengan titik (1, 2): Refleksi sumbu-X dulu → (1, -2), lalu T(0,4) → (1, 2). Jika dibalik: T(0,4) dulu → (1, 6), lalu refleksi sumbu-X → (1, -6). Hasilnya berbeda!',
  },
];

/**
 * ASESMEN REMIDI (KKM < 78): TEPAT 15 SOAL
 * - 10 Pilihan Ganda (PG): Nomor 1–10 (jawaban benar tidak selalu paling panjang)
 * - 3 MCMA (Multiple Choice Multiple Answers): Nomor 11–13
 * - 2 True / False (Benar / Salah): Nomor 14–15
 */
export const REMEDIAL_ASSESSMENT_QUESTIONS: FinalQuestion[] = [
  // 10 SOAL PILIHAN GANDA
  {
    id: 'rem-1',
    number: 1,
    type: 'PG',
    topic: 'Translasi',
    prompt:
      'Titik A(-2, 5) digeser oleh translasi T(6, -3). Koordinat bayangan titik A\' adalah ...',
    options: [
      { id: 'a', text: 'A\'(4, 2)' },
      { id: 'b', text: 'A\'(-8, 8) jika dihitung dengan arah berlawanan' },
      { id: 'c', text: 'A\'(4, 8) karena kedua komponen ordinat dijumlahkan' },
      { id: 'd', text: 'A\'(8, -2) setelah menukar posisi sumbu mendatar' },
    ],
    correctOptionIds: ['a'],
    explanation: 'A\' = (-2 + 6, 5 + (-3)) = (4, 2).',
  },
  {
    id: 'rem-2',
    number: 2,
    type: 'PG',
    topic: 'Translasi',
    prompt:
      'Sebuah titik B setelah digeser oleh T(-4, 7) menghasilkan bayangan B\'(3, 1). Koordinat titik B semula adalah ...',
    options: [
      { id: 'a', text: 'B(-1, 8) jika translasinya dijumlahkan langsung' },
      { id: 'b', text: 'B(7, -6)' },
      { id: 'c', text: 'B(-7, 6) karena tanda negatif pada absis dipertahankan' },
      { id: 'd', text: 'B(1, -8) setelah dikurangi dari titik asal nol' },
    ],
    correctOptionIds: ['b'],
    explanation: 'x = x\' - a = 3 - (-4) = 7 dan y = y\' - b = 1 - 7 = -6. Jadi B(7, -6).',
  },
  {
    id: 'rem-3',
    number: 3,
    type: 'PG',
    topic: 'Refleksi',
    prompt:
      'Bayangan titik C(-5, -8) jika dicerminkan terhadap sumbu-Y adalah ...',
    options: [
      { id: 'a', text: 'C\'(-5, 8) karena nilai ordinatnya berubah tanda' },
      { id: 'b', text: 'C\'(5, 8) setelah keduanya dibalik menjadi positif' },
      { id: 'c', text: 'C\'(5, -8)' },
      { id: 'd', text: 'C\'(-8, -5) akibat pertukaran posisi koordinat' },
    ],
    correctOptionIds: ['c'],
    explanation: 'Refleksi terhadap sumbu-Y memetakan (x, y) → (-x, y), sehingga (-5, -8) → (5, -8).',
  },
  {
    id: 'rem-4',
    number: 4,
    type: 'PG',
    topic: 'Refleksi',
    prompt:
      'Titik D(3, -4) dicerminkan terhadap garis y = x. Koordinat bayangan D\' adalah ...',
    options: [
      { id: 'a', text: 'D\'(-3, 4) dengan membalikkan tanda kedua koordinat' },
      { id: 'b', text: 'D\'(-4, 3)' },
      { id: 'c', text: 'D\'(4, -3) karena tanda negatif ikut berpindah tempat' },
      { id: 'd', text: 'D\'(-3, -4) akibat pencerminan terhadap sumbu mendatar' },
    ],
    correctOptionIds: ['b'],
    explanation: 'Refleksi terhadap garis y = x menukar x dan y: (3, -4) → (-4, 3).',
  },
  {
    id: 'rem-5',
    number: 5,
    type: 'PG',
    topic: 'Refleksi',
    prompt:
      'Titik E(1, 6) dicerminkan terhadap garis x = 5. Dimanakah letak bayangan E\'?',
    options: [
      { id: 'a', text: 'E\'(9, 6)' },
      { id: 'b', text: 'E\'(4, 6) berdasarkan selisih jarak titik ke cermin' },
      { id: 'c', text: 'E\'(1, 4) jika cerminnya dianggap sejajar sumbu-X' },
      { id: 'd', text: 'E\'(11, 6) setelah ditambahkan dua kali posisi garis' },
    ],
    correctOptionIds: ['a'],
    explanation: 'Rumus refleksi x = h adalah (2h - x, y). Maka x\' = 2(5) - 1 = 9 dan y\' = 6 → E\'(9, 6).',
  },
  {
    id: 'rem-6',
    number: 6,
    type: 'PG',
    topic: 'Rotasi',
    prompt:
      'Titik F(2, -7) dirotasikan 90° berlawanan arah jarum jam dengan pusat O(0, 0). Koordinat F\' adalah ...',
    options: [
      { id: 'a', text: 'F\'(-7, -2) jika arah putarnya searah jarum jam' },
      { id: 'b', text: 'F\'(-2, 7) karena diputar tepat setengah lingkaran' },
      { id: 'c', text: 'F\'(7, 2)' },
      { id: 'd', text: 'F\'(7, -2) setelah ditukar tanpa mengubah tanda' },
    ],
    correctOptionIds: ['c'],
    explanation: 'Rotasi +90° pusat O(0,0) memiliki aturan (x, y) → (-y, x), sehingga (2, -7) → (7, 2).',
  },
  {
    id: 'rem-7',
    number: 7,
    type: 'PG',
    topic: 'Rotasi',
    prompt:
      'Titik G(-4, 9) dirotasikan sebesar 180° terhadap pusat O(0, 0). Bayangan G\' berada di koordinat ...',
    options: [
      { id: 'a', text: 'G\'(9, 4) karena sumbu x dan y bertukar posisi' },
      { id: 'b', text: 'G\'(4, -9)' },
      { id: 'c', text: 'G\'(-9, -4) setelah diputar seperempat putaran ke kiri' },
      { id: 'd', text: 'G\'(4, 9) akibat pencerminan terhadap sumbu tegak' },
    ],
    correctOptionIds: ['b'],
    explanation: 'Rotasi ±180° pusat O(0,0) memetakan (x, y) → (-x, -y), sehingga (-4, 9) → (4, -9).',
  },
  {
    id: 'rem-8',
    number: 8,
    type: 'PG',
    topic: 'Dilatasi',
    prompt:
      'Titik H(-3, 6) didilatasikan dengan pusat O(0, 0) dan faktor skala k = 1/3. Koordinat H\' adalah ...',
    options: [
      { id: 'a', text: 'H\'(-9, 18) apabila ukurannya diperbesar tiga kali' },
      { id: 'b', text: 'H\'(1, -2) dengan arah bayangan yang berlawanan' },
      { id: 'c', text: 'H\'(-1, 2)' },
      { id: 'd', text: 'H\'(-3, 2) karena hanya ordinatnya yang diperkecil' },
    ],
    correctOptionIds: ['c'],
    explanation: 'x\' = (1/3)(-3) = -1 dan y\' = (1/3)(6) = 2, sehingga H\'(-1, 2).',
  },
  {
    id: 'rem-9',
    number: 9,
    type: 'PG',
    topic: 'Dilatasi',
    prompt:
      'Titik J(4, 5) didilatasikan dengan pusat P(1, 2) dan faktor skala k = 2. Koordinat bayangan J\' adalah ...',
    options: [
      { id: 'a', text: 'J\'(7, 8)' },
      { id: 'b', text: 'J\'(8, 10) jika dihitung langsung dari titik asal nol' },
      { id: 'c', text: 'J\'(6, 7) setelah ditambahkan selisih titik pusatnya' },
      { id: 'd', text: 'J\'(9, 12) karena dikalikan dua lalu ditambah pusat' },
    ],
    correctOptionIds: ['a'],
    explanation: 'x\' = 1 + 2(4 - 1) = 7 dan y\' = 2 + 2(5 - 2) = 8, jadi J\'(7, 8).',
  },
  {
    id: 'rem-10',
    number: 10,
    type: 'PG',
    topic: 'Komposisi Transformasi',
    prompt:
      'Titik L(2, 3) ditranslasikan oleh T(1, -5), lalu hasilnya dicerminkan terhadap sumbu-Y. Koordinat L\'\' adalah ...',
    options: [
      { id: 'a', text: 'L\'\'(3, 2) jika cermin terakhirnya adalah sumbu-X' },
      { id: 'b', text: 'L\'\'(-3, -2)' },
      { id: 'c', text: 'L\'\'(-3, 2) setelah kedua koordinat dibalik tandanya' },
      { id: 'd', text: 'L\'\'(3, -2) sebelum dikenakan pencerminan kedua' },
    ],
    correctOptionIds: ['b'],
    explanation: 'Tahap 1: L\' = (2+1, 3-5) = (3, -2). Tahap 2 (refleksi sumbu-Y): (3, -2) → (-3, -2).',
  },

  // 3 SOAL MCMA
  {
    id: 'rem-11',
    number: 11,
    type: 'MCMA',
    topic: 'Sifat Kongruensi & Kesebangunan',
    prompt:
      'Pilih SEMUA transformasi di bawah ini yang selalu mempertahankan ukuran dan bentuk bangun (kongruen):',
    options: [
      { id: 'a', text: 'Translasi oleh vektor T(a, b)' },
      { id: 'b', text: 'Refleksi terhadap garis y = x' },
      { id: 'c', text: 'Dilatasi dengan faktor skala k = 3' },
      { id: 'd', text: 'Rotasi sebesar 90° terhadap pusat P(a, b)' },
    ],
    correctOptionIds: ['a', 'b', 'd'],
    explanation:
      'Translasi, refleksi, dan rotasi merupakan transformasi isometri (kongruen). Dilatasi dengan k = 3 mengubah ukuran menjadi 3 kali lebih besar (sebangun, tidak kongruen).',
  },
  {
    id: 'rem-12',
    number: 12,
    type: 'MCMA',
    topic: 'Pemetaan Titik (3, 3)',
    prompt:
      'Diketahui titik M(3, 3). Pilih SEMUA transformasi yang membuat bayangan M\' tetap berada di koordinat (3, 3) (tidak berpindah):',
    options: [
      { id: 'a', text: 'Refleksi terhadap garis y = x' },
      { id: 'b', text: 'Refleksi terhadap garis x = 3' },
      { id: 'c', text: 'Dilatasi dengan pusat P(3, 3) dan faktor skala k = 5' },
      { id: 'd', text: 'Translasi oleh vektor T(3, 3)' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      'Titik (3, 3) terletak tepat di garis y = x, tepat di garis x = 3, dan tepat di pusat dilatasi (3, 3), sehingga bayangannya tetap di (3, 3). Translasi T(3, 3) memindahkannya ke (6, 6).',
  },
  {
    id: 'rem-13',
    number: 13,
    type: 'MCMA',
    topic: 'Analisis Rotasi Ekuivalen',
    prompt:
      'Pilih SEMUA operasi rotasi dengan pusat O(0, 0) yang menghasilkan bayangan sama dengan rotasi +90°:',
    options: [
      { id: 'a', text: 'Rotasi 90° berlawanan arah jarum jam' },
      { id: 'b', text: 'Rotasi 270° searah jarum jam (-270°)' },
      { id: 'c', text: 'Rotasi 90° searah jarum jam (-90°)' },
      { id: 'd', text: 'Rotasi 450° berlawanan arah jarum jam (+450°)' },
    ],
    correctOptionIds: ['a', 'b', 'd'],
    explanation:
      'Sudut +90° (berlawanan jarum jam) ekuivalen dengan -270° (searah jarum jam) dan +450° (1 putaran penuh + 90°).',
  },

  // 2 SOAL TRUE / FALSE (BENAR / SALAH)
  {
    id: 'rem-14',
    number: 14,
    type: 'TF',
    topic: 'Dilatasi Faktor Skala Negatif',
    prompt:
      'Pernyataan: Jika sebuah segitiga didilatasikan dengan pusat O(0, 0) dan faktor skala k = -2, maka luas segitiga bayangannya menjadi 4 kali luas segitiga semula.',
    options: [
      { id: 'benar', text: 'Benar' },
      { id: 'salah', text: 'Salah' },
    ],
    correctOptionIds: ['benar'],
    explanation:
      'Benar! Luas bayangan = k² × Luas semula = (-2)² × Luas semula = 4 × Luas semula (tanda negatif hanya membalik posisi, bukan membuat luas negatif).',
  },
  {
    id: 'rem-15',
    number: 15,
    type: 'TF',
    topic: 'Komposisi Dua Translasi',
    prompt:
      'Pernyataan: Hasil akhir dari Translasi T₁(2, -1) dilanjutkan T₂(-4, 5) akan berbeda jika urutannya ditukar menjadi T₂(-4, 5) dilanjutkan T₁(2, -1).',
    options: [
      { id: 'benar', text: 'Benar' },
      { id: 'salah', text: 'Salah' },
    ],
    correctOptionIds: ['salah'],
    explanation:
      'Salah! Komposisi dua translasi bersifat komutatif: (2 + (-4), -1 + 5) = (-2, 4), dan (-4 + 2, 5 + (-1)) = (-2, 4). Hasilnya selalu sama.',
  },
];

