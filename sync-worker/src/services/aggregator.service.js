const localDbPool = require('../config/localDbPool');
const { redisPublisher } = require('../config/redisClient');
const { pingSlimsBranch } = require('../config/slimsPool');
const { fetchKoleksiStats } = require('../queries/koleksi.query');
const { fetchKunjunganStats } = require('../queries/kunjungan.query');
const { fetchTransaksiStats } = require('../queries/transaksi.query');
const { fetchKaryaIlmiahStats } = require('../queries/karyaIlmiah.query');
const { fetchKeterlambatanStats, maskNim } = require('../queries/keterlambatan.query');
const { fetchDashboardFromViews } = require('../queries/views.query');

const previousSnapshotMap = new Map();

const DDC_SEED = [
  ['000', 'Karya Umum', 14200],
  ['100', 'Filsafat & Psikologi', 8640],
  ['200', 'Agama', 7310],
  ['300', 'Ilmu Sosial', 48500],
  ['400', 'Bahasa', 11200],
  ['500', 'Sains Murni', 31200],
  ['600', 'Teknologi & Terapan', 56400],
  ['700', 'Kesenian', 9800],
  ['800', 'Kesusastraan', 6940],
  ['900', 'Sejarah & Geografi', 8210]
];

const HOURLY_SEED = [
  ['08:00', 84, 24], ['09:00', 132, 42], ['10:00', 195, 68],
  ['11:00', 238, 85], ['12:00', 264, 92], ['13:00', 210, 74],
  ['14:00', 176, 58], ['15:00', 112, 36], ['16:00', 58, 18]
];

const OVERDUE_CENTRAL_SEED = [
  [101, 'BS', 'Budi Santoso', '210402184', 'Fak. Teknik & Ilmu Komputer', 'Dasar Sistem Kendali Industri (Ed. 5)', 5, 25000],
  [102, 'SA', 'Siti Aminah', '220109032', 'Fak. Ekonomi & Bisnis', 'Akuntansi Biaya: Konsep & Implementasi Edisi 4', 3, 15000],
  [103, 'RP', 'Rizky Pratama', '200811490', 'Fak. Hukum', 'Hukum Acara Perdata & Praktik Peradilan', 8, 40000],
  [104, 'NP', 'Nadia Putri', '230504712', 'Fak. Ilmu Budaya & Sastra', 'Pengantar Linguistik Umum & Fonologi', 2, 10000],
  [105, 'AR', 'Andi Rahmat', '210903518', 'Fak. Kedokteran', 'Anatomi & Fisiologi Manusia Klinis', 4, 20000],
  [106, 'MK', 'Maya Kartika', '220612094', 'Fak. Ilmu Sosial & Politik', 'Teori Kebijakan Publik Kontemporer', 7, 35000],
  [107, 'HS', 'Hendra Saputra', '200215337', 'Fak. MIPA', 'Kalkulus Lanjut & Persamaan Diferensial', 3, 15000],
  [108, 'RW', 'Rina Wijaya', '230107645', 'Fak. Pertanian', 'Agronomi Berkelanjutan & Bioteknologi', 6, 30000]
];

const OVERDUE_BRANCH_SEED = [
  [201, 'AF', 'Ahmad Fauzi', '210308411', 'Ekonomi Mikro Kontemporer', 3, 15000],
  [202, 'DL', 'Dewi Lestari', '220714209', 'Statistika Terapan untuk Sains', 2, 10000],
  [203, 'FN', 'Fajar Nugroho', '200419881', 'Manajemen Proyek & Logistik', 6, 30000],
  [204, 'TP', 'Tari Permata', '210814502', 'Sistem Informasi Manajemen Modern', 4, 20000],
  [205, 'YG', 'Yoga Pratama', '220510733', 'Rekayasa Perangkat Lunak Agile', 5, 25000]
];

const POPULAR_CENTRAL_SEED = [
  ['01', 'Algoritma & Struktur Data Modern', 'CS & Software Engineering', 'Rinaldi Munir', 184],
  ['02', 'Manajemen Keuangan Korporat', 'Bisnis & Manajemen', 'Bambang Riyanto', 152],
  ['03', 'Metodologi Penelitian Kualitatif', 'Ilmu Sosial & Humaniora', 'Lexy J. Moleong', 139],
  ['04', 'Pengantar Kecerdasan Buatan', 'Sains Data & AI', 'Stuart Russell & Peter Norvig', 121],
  ['05', 'Arsitektur & Organisasi Komputer', 'Teknik Informatika', 'William Stallings', 108],
  ['06', 'Ekonomi Pembangunan & Kebijakan Publik', 'Ilmu Ekonomi', 'Michael P. Todaro', 96],
  ['07', 'Sistem Basis Data Terdistribusi', 'Ilmu Komputer', 'Raghu Ramakrishnan', 89]
];

const POPULAR_BRANCH_SEED = [
  ['01', 'Pengantar Ilmu Komputer & Jaringan', 'Ilmu Komputer', 'Tim Dosen', 42],
  ['02', 'Manajemen Operasional & Rantai Pasok', 'Manajemen', 'Heizer & Render', 38],
  ['03', 'Metode Riset Terapan & Statistik', 'Metodologi', 'Sugiyono', 31],
  ['04', 'Analisis Data & Machine Learning', 'Sains Data', 'Aurélien Géron', 27],
  ['05', 'Hukum Bisnis & Etika Profesi', 'Hukum Ekonomi', 'Abdul R. Saliman', 23]
];

const LATEST_THESIS_SEED = [
  ['#TA-26081', 'SKRIPSI - S1', 'Analisis Sistem Informasi Perpustakaan Real-Time Berbasis RFID & IoT', 'Fakultas Teknik & Ilmu Komputer', '2026'],
  ['#TS-26034', 'TESIS - S2', 'Optimasi Jaringan Server Terdistribusi pada Infrastruktur Multi-Kampus', 'Fakultas Teknik Pascasarjana', '2026'],
  ['#DS-26009', 'DISERTASI - S3', 'Model Tata Kelola Literasi Digital Nasional untuk Akselerasi Riset Akademik', 'Sekolah Pascasarjana Terpadu', '2026'],
  ['#TA-26079', 'SKRIPSI - S1', 'Implementasi Pencarian Semantik Katalog OPAC Menggunakan Vector Embedding', 'Fakultas Teknik & Ilmu Komputer', '2026'],
  ['#D3-26045', 'D3 / TA', 'Sistem Otomatisasi Pengembalian Koleksi Drop Box Berbasis Barcode Scanner', 'Program Vokasi & Diploma', '2026']
];

function buildDemoPayload(branch) {
  const isCentral = Boolean(branch.is_central || branch.branch_code === 'pusat');
  const scale = isCentral ? 1 : branch.branch_code === 'cabang-a' ? 0.32 : branch.branch_code === 'cabang-b' ? 0.25 : 0.18;

  const totalVisitors = isCentral ? 1245 : Math.round(1245 * scale + 7);
  const femalePct = isCentral ? 56 : 52;
  const femaleCount = Math.round((totalVisitors * femalePct) / 100);
  const ddcFactor = isCentral ? 1 : scale * 0.4;

  const overdueItems = isCentral
    ? OVERDUE_CENTRAL_SEED.map(([loanId, initials, memberName, nim, faculty, bookTitle, daysLate, fineAmount]) => ({
        loanId, initials, memberName, maskedNim: maskNim(nim), faculty, bookTitle, daysLate, fineAmount
      }))
    : OVERDUE_BRANCH_SEED.map(([loanId, initials, memberName, nim, bookTitle, daysLate, fineAmount]) => ({
        loanId, initials, memberName, maskedNim: maskNim(nim), faculty: branch.name, bookTitle, daysLate, fineAmount
      }));

  return {
    branchCode: branch.branch_code,
    branchName: branch.name,
    isCentral,
    kunjungan: {
      totalToday: totalVisitors,
      totalYesterday: isCentral ? 1090 : Math.round(totalVisitors * 0.88),
      deltaPct: isCentral ? 14.2 : 12.6,
      capacityPct: isCentral ? 74 : 68,
      floors: isCentral
        ? [
            { name: 'Lt. 1 Sirkulasi', count: 520 },
            { name: 'Lt. 2 Referensi', count: 415 },
            { name: 'Ruang Baca', count: 310 }
          ]
        : [{ name: `Ruang Baca ${branch.name}`, count: totalVisitors }],
      faculties: [
        { name: 'Fakultas Ekonomi & Bisnis', count: 340 },
        { name: 'Fakultas Teknik & Ilmu Komputer', count: 310 },
        { name: 'Fakultas Hukum', count: 245 },
        { name: 'Fak. Lainnya & Pascasarjana', count: 350 }
      ],
      gender: { femaleCount, maleCount: totalVisitors - femaleCount, femalePct, malePct: 100 - femalePct },
      ageGroups: [
        { label: '18–21 thn', pct: 68 },
        { label: '22–25 thn', pct: 27 }
      ],
      topPrograms: ['Manajemen', 'T. Informatika', 'Hukum'],
      hourlyTrend: HOURLY_SEED.map(([hour, cCount, bCount]) => ({ hour, count: isCentral ? cCount : bCount }))
    },
    transaksi: {
      totalAkumulasi: isCentral ? 482910 : Math.round(482910 * scale),
      academicYear: 'TA 2026/2027',
      rfidIntegrity: '99.8%',
      peminjamanHariIni: isCentral ? 142 : 64,
      peminjamanTargetPct: isCentral ? 76 : 128,
      pengembalianHariIni: isCentral ? 128 : 59,
      ketepatanWaktuPct: 92.4,
      validasiAktivasiHariIni: isCentral ? 45 : 18,
      bebasPustakaHariIni: isCentral ? 34 : 14,
      rataVerifikasiMenit: 3.8,
      pendaftaranBaruHariIni: isCentral ? 19 : 7,
      penyelesaianDendaHariIni: isCentral ? 12 : 5,
      totalDendaTerbayarHariIni: isCentral ? 285000 : 95000
    },
    koleksi: {
      totalJudul: isCentral ? 84520 : Math.round(84520 * scale),
      totalEksemplar: isCentral ? 192400 : Math.round(192400 * scale),
      totalFakultas: isCentral ? 10 : 4,
      totalResourceInternal: isCentral ? 28450 : Math.round(28450 * scale),
      aksesMandiriPct: '99.4%',
      ddcClasses: DDC_SEED.map(([code, label, base]) => ({ code, label, count: Math.round(base * ddcFactor) })),
      popularBooks: (isCentral ? POPULAR_CENTRAL_SEED : POPULAR_BRANCH_SEED).map(
        ([rank, title, category, author, borrowCount]) => ({ rank, title, category, author, borrowCount })
      )
    },
    karyaIlmiah: {
      periodeLabel: 'Akumulasi Periode Wisuda Ganjil 2026/2027',
      counts: {
        d3Ta: isCentral ? 1210 : 280,
        skripsiS1: isCentral ? 8430 : 1940,
        tesisS2: isCentral ? 1450 : 310,
        disertasiS3: isCentral ? 320 : 45,
        total: isCentral ? 11410 : 2575
      },
      latest: LATEST_THESIS_SEED.map(([id, badge, title, faculty, year]) => ({ id, badge, title, faculty, year }))
    },
    keterlambatan: {
      totalOverdueCount: overdueItems.length,
      items: overdueItems
    }
  };
}

function applyLocalOverrides(payload, overrides) {
  if (!overrides || overrides.length === 0) return payload;

  const floorOverrides = overrides.filter((o) => o.category === 'ruang_baca');
  if (floorOverrides.length > 0) {
    payload.kunjungan.floors = floorOverrides.map((o) => ({
      name: o.title,
      count: Number(o.metric_value || 0)
    }));
  }

  const bebasOverride = overrides.find((o) => o.category === 'bebas_pustaka');
  if (bebasOverride && bebasOverride.metric_value !== null) {
    const val = Number(bebasOverride.metric_value);
    if (!Number.isNaN(val)) {
      payload.transaksi.bebasPustakaHariIni = val;
    }
  }

  const resOverride = overrides.find((o) => o.category === 'resource_internal');
  if (resOverride && resOverride.metric_value !== null) {
    const val = Number(resOverride.metric_value);
    if (!Number.isNaN(val)) {
      payload.koleksi.totalResourceInternal = val;
    }
  }

  const kpiOverrides = overrides.filter((o) => o.category === 'kpi_manual');
  for (const item of kpiOverrides) {
    const num = Number(item.metric_value);
    if (Number.isNaN(num)) continue;
    const key = (item.title || '').toLowerCase();
    if (key.includes('validasi') || key.includes('aktivasi')) {
      payload.transaksi.validasiAktivasiHariIni = num;
    } else if (key.includes('kunjungan')) {
      payload.kunjungan.totalToday = num;
    }
  }

  const notices = overrides
    .filter((o) => o.category === 'pengumuman')
    .map((o) => ({ title: o.title, text: o.subtitle || o.metric_value || '' }));
  payload.localNotices = notices;

  return payload;
}

const demoToastCycle = new Map();
const DEMO_TOAST_TEMPLATES = [
  (branchName, t) => ({
    type: 'bebas_pustaka',
    title: `Bebas Pustaka Terbit • ${branchName}`,
    subtitle: `Total hari ini: ${t.bebasPustakaHariIni} berkas tervalidasi`
  }),
  (branchName, t) => ({
    type: 'peminjaman',
    title: `Sirkulasi Peminjaman Baru • ${branchName}`,
    subtitle: `Total peminjaman hari ini: ${t.peminjamanHariIni} buku`
  }),
  (branchName, t) => ({
    type: 'pengembalian',
    title: `Pengembalian Koleksi Tercatat • ${branchName}`,
    subtitle: `Total pengembalian hari ini: ${t.pengembalianHariIni} buku`
  })
];

function detectToastEvent(branchCode, currentPayload, sourceStatus) {
  const prev = previousSnapshotMap.get(branchCode);
  previousSnapshotMap.set(branchCode, {
    bebasPustaka: currentPayload.transaksi.bebasPustakaHariIni,
    peminjaman: currentPayload.transaksi.peminjamanHariIni,
    pengembalian: currentPayload.transaksi.pengembalianHariIni,
    kunjungan: currentPayload.kunjungan.totalToday
  });

  const nowIso = new Date().toISOString();
  if (prev) {
    const t = currentPayload.transaksi;
    const checks = [
      [t.bebasPustakaHariIni > prev.bebasPustaka, 'bebas_pustaka', `Bebas Pustaka Terbit • ${currentPayload.branchName}`, `Total hari ini: ${t.bebasPustakaHariIni} berkas tervalidasi`],
      [t.peminjamanHariIni > prev.peminjaman, 'peminjaman', `Sirkulasi Peminjaman Baru • ${currentPayload.branchName}`, `Total peminjaman hari ini: ${t.peminjamanHariIni} buku`],
      [t.pengembalianHariIni > prev.pengembalian, 'pengembalian', `Pengembalian Koleksi Tercatat • ${currentPayload.branchName}`, `Total pengembalian hari ini: ${t.pengembalianHariIni} buku`],
      [currentPayload.kunjungan.totalToday > prev.kunjungan, 'kunjungan', `Kunjungan Pemustaka Masuk • ${currentPayload.branchName}`, `Total pemustaka hari ini: ${currentPayload.kunjungan.totalToday} orang`]
    ];
    const hit = checks.find(([cond]) => cond);
    if (hit) {
      return { id: Date.now(), type: hit[1], title: hit[2], subtitle: hit[3], timestamp: nowIso };
    }
  }

  if (sourceStatus !== 'live_slims') {
    const idx = demoToastCycle.get(branchCode) || 0;
    demoToastCycle.set(branchCode, (idx + 1) % DEMO_TOAST_TEMPLATES.length);
    return {
      id: Date.now() + idx,
      ...DEMO_TOAST_TEMPLATES[idx](currentPayload.branchName, currentPayload.transaksi),
      timestamp: nowIso
    };
  }
  return null;
}

async function syncSingleBranch(branch, overrides) {
  const ping = await pingSlimsBranch(branch);
  const allowDemoFallback = process.env.SLIMS_DEMO_FALLBACK !== 'false';
  let payload;
  let sourceStatus = 'demo_fallback';

  if (ping.connected && ping.pool) {
    let viewData = null;
    try {
      viewData = await fetchDashboardFromViews(ping.pool);
    } catch (viewErr) {
      console.warn(`[SyncWorker] View query unavailable for ${branch.branch_code}, using base fallback:`, viewErr.message);
    }

    const [koleksi, kunjungan, transaksi, karyaIlmiah, keterlambatan] = viewData
      ? [
          viewData.koleksi,
          viewData.kunjungan,
          viewData.transaksi,
          viewData.karyaIlmiah,
          viewData.keterlambatan
        ]
      : await Promise.all([
          fetchKoleksiStats(ping.pool),
          fetchKunjunganStats(ping.pool),
          fetchTransaksiStats(ping.pool),
          fetchKaryaIlmiahStats(ping.pool),
          fetchKeterlambatanStats(ping.pool)
        ]);

    const demoTemplate = buildDemoPayload(branch);
    const isCentral = Boolean(branch.is_central || branch.branch_code === 'pusat');
    const liveFaculties = Array.isArray(kunjungan.faculties) ? kunjungan.faculties : [];
    const liveTotalToday = Number(kunjungan.totalToday || 0);
    const liveBorrowToday = Number(transaksi.peminjamanHariIni || 0);
    const liveReturnToday = Number(transaksi.pengembalianHariIni || 0);

    payload = {
      ...demoTemplate,
      branchCode: branch.branch_code,
      branchName: branch.name,
      isCentral,
      koleksi: {
        ...demoTemplate.koleksi,
        ...koleksi,
        totalFakultas: liveFaculties.length,
        popularBooks: Array.isArray(koleksi.popularBooks) ? koleksi.popularBooks : []
      },
      kunjungan: {
        ...demoTemplate.kunjungan,
        ...kunjungan,
        totalToday: liveTotalToday,
        capacityPct: liveTotalToday > 0
          ? Math.min(100, Math.round((liveTotalToday / (isCentral ? 1500 : 500)) * 100))
          : 0,
        floors: isCentral ? [] : [{ name: branch.name, count: liveTotalToday }],
        faculties: liveFaculties,
        topPrograms: liveFaculties.slice(0, 3).map((f) => f.name)
      },
      transaksi: {
        ...demoTemplate.transaksi,
        ...transaksi,
        peminjamanHariIni: liveBorrowToday,
        pengembalianHariIni: liveReturnToday,
        peminjamanTargetPct: liveBorrowToday > 0
          ? Math.min(100, Math.round((liveBorrowToday / (isCentral ? 200 : 50)) * 100))
          : 0,
        ketepatanWaktuPct: liveReturnToday > 0 ? 100 : 0,
        validasiAktivasiHariIni: Number(transaksi.validasiAktivasiHariIni || 0),
        bebasPustakaHariIni: Number(transaksi.bebasPustakaHariIni || 0)
      },
      karyaIlmiah: {
        ...demoTemplate.karyaIlmiah,
        ...karyaIlmiah,
        latest: Array.isArray(karyaIlmiah.latest) ? karyaIlmiah.latest : []
      },
      keterlambatan
    };
    sourceStatus = overrides.length > 0 ? 'hybrid_local' : 'live_slims';

    await localDbPool.query(
      `UPDATE branches SET last_ping_ms = ?, last_status = 'online', last_checked_at = NOW() WHERE id = ?`,
      [ping.pingMs, branch.id]
    );
  } else {
    if (!allowDemoFallback) {
      await localDbPool.query(
        `UPDATE branches SET last_ping_ms = NULL, last_status = 'offline', last_checked_at = NOW() WHERE id = ?`,
        [branch.id]
      );
      return null;
    }

    payload = buildDemoPayload(branch);
    sourceStatus = overrides.length > 0 ? 'hybrid_local' : 'demo_fallback';
    const statusLabel = ping.reason === 'unconfigured' ? 'demo' : 'offline';
    await localDbPool.query(
      `UPDATE branches SET last_ping_ms = NULL, last_status = ?, last_checked_at = NOW() WHERE id = ?`,
      [statusLabel, branch.id]
    );
  }

  payload = applyLocalOverrides(payload, overrides);
  payload.sourceStatus = sourceStatus;
  payload.syncedAt = new Date().toISOString();

  const toastEvent = detectToastEvent(branch.branch_code, payload, sourceStatus);
  if (toastEvent) {
    payload.toastEvent = toastEvent;
  }

  const serialized = JSON.stringify(payload);

  await localDbPool.query(
    `INSERT INTO snapshots (branch_code, payload, source_status, synced_at)
     VALUES (?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE payload = VALUES(payload), source_status = VALUES(source_status), synced_at = NOW()`,
    [branch.branch_code, serialized, sourceStatus]
  );

  await redisPublisher.set(`slims:snapshot:${branch.branch_code}`, serialized, { EX: 300 });
  await redisPublisher.publish(`slims:telemetry:${branch.branch_code}`, serialized);
  await redisPublisher.publish('slims:telemetry:updates', JSON.stringify({
    branchCode: branch.branch_code,
    sourceStatus,
    syncedAt: payload.syncedAt
  }));

  return payload;
}

async function runSyncCycle() {
  const [branches] = await localDbPool.query(
    'SELECT * FROM branches WHERE is_active = 1 ORDER BY is_central DESC, id ASC'
  );
  const [allOverrides] = await localDbPool.query(
    'SELECT * FROM local_overrides WHERE is_active = 1 ORDER BY id ASC'
  );

  const results = [];
  for (const branch of branches) {
    const branchOverrides = allOverrides.filter((o) => o.branch_code === branch.branch_code);
    try {
      const res = await syncSingleBranch(branch, branchOverrides);
      if (res) results.push(res.branchCode);
    } catch (err) {
      console.error(`[SyncWorker] Failed syncing ${branch.branch_code}:`, err.message);
    }
  }
  return results;
}

module.exports = {
  runSyncCycle,
  buildDemoPayload
};
