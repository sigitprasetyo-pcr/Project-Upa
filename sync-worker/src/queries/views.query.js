const { runReadOnlyQuery } = require('../config/slimsPool');
const { DDC_LABELS } = require('./koleksi.query');
const { getInitials } = require('./keterlambatan.query');

function mapThesisBadge(docType) {
  const upper = String(docType || '').toUpperCase();
  if (upper.includes('DISERTASI') || upper.includes('S3')) return 'DISERTASI - S3';
  if (upper.includes('TESIS') || upper.includes('S2')) return 'TESIS - S2';
  if (upper.includes('SKRIPSI') || upper.includes('S1')) return 'SKRIPSI - S1';
  if (upper.includes('D3') || upper.includes('TUGAS AKHIR')) return 'D3 / TA';
  return 'KARYA ILMIAH';
}

/**
 * Fetch all dashboard metrics exclusively from prebuilt SLiMS SQL views (vw_tv_*),
 * avoiding direct queries against base SLiMS tables.
 */
async function fetchDashboardFromViews(pool) {
  const [
    kpiRows,
    ddcRows,
    popularRows,
    facultyRows,
    demoRows,
    hourlyRows,
    thesisCountRows,
    thesisLatestRows,
    overdueRows
  ] = await Promise.all([
    runReadOnlyQuery(pool, 'SELECT * FROM vw_tv_ringkasan_kpi LIMIT 1'),
    runReadOnlyQuery(pool, 'SELECT kode_ddc, label_ddc, total_eksemplar FROM vw_tv_klasifikasi_ddc'),
    runReadOnlyQuery(
      pool,
      'SELECT biblio_id, title, kategori, pengarang, jumlah_pinjam FROM vw_tv_koleksi_terpopuler LIMIT 10'
    ),
    runReadOnlyQuery(
      pool,
      'SELECT faculty_name, total_kunjungan FROM vw_tv_kunjungan_fakultas LIMIT 4'
    ),
    runReadOnlyQuery(pool, 'SELECT * FROM vw_tv_kunjungan_demografi LIMIT 1'),
    runReadOnlyQuery(pool, 'SELECT jam, label_jam, total_kunjungan FROM vw_tv_kunjungan_per_jam'),
    runReadOnlyQuery(pool, 'SELECT * FROM vw_tv_karya_ilmiah_rekap LIMIT 1'),
    runReadOnlyQuery(
      pool,
      'SELECT repos_id, jenis_dokumen, title, tahun_terbit FROM vw_tv_karya_ilmiah_terbaru LIMIT 8'
    ),
    runReadOnlyQuery(
      pool,
      'SELECT loan_id, member_name, masked_nim, fakultas, judul_buku, hari_terlambat, total_denda FROM vw_tv_keterlambatan_buku LIMIT 15'
    )
  ]);

  const kpi = kpiRows[0] || {};
  const demo = demoRows[0] || {};
  const thesisCount = thesisCountRows[0] || {};

  const ddcClasses = Object.keys(DDC_LABELS).map((digit) => {
    const code = `${digit}00`;
    const found = ddcRows.find((r) => String(r.kode_ddc) === code);
    return {
      code,
      label: DDC_LABELS[digit],
      count: found ? Number(found.total_eksemplar || 0) : 0
    };
  });

  const female = Number(demo.total_wanita || 0);
  const male = Number(demo.total_pria || 0);
  const genderSum = Math.max(1, female + male);

  const a1 = Number(demo.usia_18_21 || 0);
  const a2 = Number(demo.usia_22_25 || 0);
  const a3 = Number(demo.usia_26_plus || 0);
  const ageTotal = Math.max(1, a1 + a2 + a3);

  const hourlyMap = new Map(hourlyRows.map((r) => [Number(r.jam), Number(r.total_kunjungan || 0)]));
  const hourlyTrend = [];
  for (let h = 8; h <= 16; h += 1) {
    hourlyTrend.push({
      hour: `${String(h).padStart(2, '0')}:00`,
      count: hourlyMap.get(h) || 0
    });
  }

  const d3 = Number(thesisCount.d3_ta || 0);
  const s1 = Number(thesisCount.skripsi_s1 || 0);
  const s2 = Number(thesisCount.tesis_s2 || 0);
  const s3 = Number(thesisCount.disertasi_s3 || 0);

  return {
    koleksi: {
      totalJudul: Number(kpi.total_judul || 0),
      totalEksemplar: Number(kpi.total_eksemplar || 0),
      totalResourceInternal: Number(kpi.total_resource_internal || 0),
      ddcClasses,
      popularBooks: popularRows.map((row, idx) => ({
        rank: String(idx + 1).padStart(2, '0'),
        title: row.title || 'Judul Koleksi',
        category: row.kategori ? `DDC ${row.kategori}` : 'Koleksi Umum',
        author: row.pengarang || 'Tim Penulis',
        borrowCount: Number(row.jumlah_pinjam || 0)
      }))
    },
    kunjungan: {
      totalToday: Number(kpi.kunjungan_hari_ini || 0),
      totalYesterday: 0,
      deltaPct: 0,
      faculties: facultyRows.map((r) => ({
        name: r.faculty_name || 'Umum & Lainnya',
        count: Number(r.total_kunjungan || 0)
      })),
      gender: {
        femaleCount: female,
        maleCount: male,
        femalePct: Math.round((female / genderSum) * 100),
        malePct: Math.round((male / genderSum) * 100)
      },
      ageGroups: [
        { label: '18–21 thn', pct: Math.round((a1 / ageTotal) * 100) },
        { label: '22–25 thn', pct: Math.round((a2 / ageTotal) * 100) }
      ],
      hourlyTrend
    },
    transaksi: {
      totalAkumulasi: Number(kpi.total_transaksi_akumulasi || 0),
      peminjamanHariIni: Number(kpi.peminjaman_hari_ini || 0),
      pengembalianHariIni: Number(kpi.pengembalian_hari_ini || 0),
      pendaftaranBaruHariIni: Number(kpi.pendaftaran_baru_hari_ini || 0),
      penyelesaianDendaHariIni: Number(kpi.penyelesaian_denda_hari_ini || 0),
      totalDendaTerbayarHariIni: Number(kpi.total_denda_terbayar_hari_ini || 0)
    },
    karyaIlmiah: {
      counts: {
        d3Ta: d3,
        skripsiS1: s1,
        tesisS2: s2,
        disertasiS3: s3,
        total: d3 + s1 + s2 + s3
      },
      latest: thesisLatestRows.map((row) => ({
        id: row.repos_id || '#REPOS',
        badge: mapThesisBadge(row.jenis_dokumen),
        title: row.title,
        faculty: 'Repositori Universitas',
        year: String(row.tahun_terbit || new Date().getFullYear())
      }))
    },
    keterlambatan: {
      totalOverdueCount: Number(kpi.total_keterlambatan || 0),
      items: overdueRows.map((row) => ({
        loanId: row.loan_id,
        initials: getInitials(row.member_name),
        memberName: row.member_name || 'Pemustaka',
        maskedNim: row.masked_nim || '***',
        faculty: row.fakultas || 'Civitas Akademika',
        bookTitle: row.judul_buku || 'Koleksi Perpustakaan',
        daysLate: Math.max(1, Number(row.hari_terlambat || 1)),
        fineAmount: Number(row.total_denda || 0)
      }))
    }
  };
}

module.exports = {
  fetchDashboardFromViews
};
