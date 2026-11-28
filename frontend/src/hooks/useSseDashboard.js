import { useEffect, useRef, useState } from 'react';
import { loadOfflineState, saveOfflineState } from '../utils/offlineStorage.js';

const DEFAULT_CONFIG = {
  activeMode: 'pusat',
  activeBranchCode: 'pusat',
  headerTitle: 'PERPUSTAKAAN PUSAT',
  headerSubtitle: 'Kampus Bina Widya, Jl. Bangau Sakti KM. 12,5, Simpang Baru, Binawidya, Kota Pekanbaru, Riau 28293',
  logoUrl: '/dashboard-logo.png',
  slideDurationSec: 30,
  tickerSpeed: 1,
  popupEnabled: true,
  terminalNode: 'TERMINAL NODE 01',
  contactPhone: '0812-3456-7890',
  contactEmail: 'perpus@univ.ac.id',
  portalUrl: 'https://opac.univ.ac.id',
  serviceHours: '08.00 – 20.00 WIB',
  isOpenNow: true,
  qrLabel: 'Pusat Layanan Mandiri',
  qrDescription: 'Scan QR untuk Akses Cepat OPAC, Peminjaman Mandiri, dan E-Bebas Pustaka Online.',
  widgetVisibility: {
    koleksi_judul_eks: true,
    running_text_ddc: true,
    karya_ilmiah_ta: true,
    total_transaksi_slims: true,
    koleksi_terpopuler: true,
    kunjungan_per_lantai: true,
    anggota_gender: true,
    sirkulasi_hari_ini: true,
    keterlambatan_masking: true,
    ebook_repositori: true
  }
};

const COLD_START_PREVIEW_SNAPSHOT = {
  branchCode: 'pusat',
  branchName: 'Perpustakaan Pusat',
  isCentral: true,
  sourceStatus: 'demo_fallback',
  kunjungan: {
    totalToday: 1245,
    totalYesterday: 1090,
    deltaPct: 14.2,
    capacityPct: 74,
    floors: [
      { name: 'Lt. 1 Sirkulasi', count: 520 },
      { name: 'Lt. 2 Referensi', count: 415 },
      { name: 'Ruang Baca', count: 310 }
    ],
    faculties: [
      { name: 'Fakultas Ekonomi & Bisnis', count: 340 },
      { name: 'Fakultas Teknik & Ilmu Komputer', count: 310 },
      { name: 'Fakultas Hukum', count: 245 },
      { name: 'Fak. Lainnya & Pascasarjana', count: 350 }
    ],
    gender: { femaleCount: 697, maleCount: 548, femalePct: 56, malePct: 44 },
    ageGroups: [
      { label: '18–21 thn', pct: 68 },
      { label: '22–25 thn', pct: 27 }
    ],
    topPrograms: ['Manajemen', 'T. Informatika', 'Hukum'],
    hourlyTrend: [
      { hour: '08:00', count: 84 },
      { hour: '09:00', count: 132 },
      { hour: '10:00', count: 195 },
      { hour: '11:00', count: 238 },
      { hour: '12:00', count: 264 },
      { hour: '13:00', count: 210 },
      { hour: '14:00', count: 176 },
      { hour: '15:00', count: 112 },
      { hour: '16:00', count: 58 }
    ]
  },
  transaksi: {
    totalAkumulasi: 482910,
    academicYear: 'TA 2026/2027',
    rfidIntegrity: '99.8%',
    peminjamanHariIni: 142,
    pengembalianHariIni: 128,
    ketepatanWaktuPct: 92.4,
    validasiAktivasiHariIni: 45,
    bebasPustakaHariIni: 34,
    rataVerifikasiMenit: 3.8,
    pendaftaranBaruHariIni: 19,
    penyelesaianDendaHariIni: 12
  },
  koleksi: {
    totalJudul: 84520,
    totalEksemplar: 192400,
    totalFakultas: 10,
    totalResourceInternal: 28450,
    aksesMandiriPct: '99.4%',
    ddcClasses: [
      { code: '000', label: 'Karya Umum', count: 14200 },
      { code: '300', label: 'Ilmu Sosial', count: 48500 },
      { code: '500', label: 'Sains Murni', count: 31200 },
      { code: '600', label: 'Teknologi & Terapan', count: 56400 },
      { code: '700', label: 'Kesenian', count: 9800 }
    ],
    popularBooks: [
      { rank: '01', title: 'Algoritma & Struktur Data Modern', category: 'CS & Software Engineering', author: 'Rinaldi Munir', borrowCount: 184 },
      { rank: '02', title: 'Manajemen Keuangan Korporat', category: 'Bisnis & Manajemen', author: 'Bambang Riyanto', borrowCount: 152 },
      { rank: '03', title: 'Metodologi Penelitian Kualitatif', category: 'Ilmu Sosial & Humaniora', author: 'Lexy J. Moleong', borrowCount: 139 },
      { rank: '04', title: 'Pengantar Kecerdasan Buatan', category: 'Sains Data & AI', author: 'Stuart Russell & Peter Norvig', borrowCount: 121 },
      { rank: '05', title: 'Arsitektur & Organisasi Komputer', category: 'Teknik Informatika', author: 'William Stallings', borrowCount: 108 },
      { rank: '06', title: 'Ekonomi Pembangunan & Kebijakan Publik', category: 'Ilmu Ekonomi', author: 'Michael P. Todaro', borrowCount: 96 }
    ]
  },
  karyaIlmiah: {
    periodeLabel: 'Akumulasi Periode Wisuda Ganjil 2026/2027',
    counts: { d3Ta: 1210, skripsiS1: 8430, tesisS2: 1450, disertasiS3: 320, total: 11410 },
    latest: [
      { id: '#TA-26081', badge: 'SKRIPSI - S1', title: 'Analisis Sistem Informasi Perpustakaan Real-Time Berbasis RFID & IoT', faculty: 'Fakultas Teknik & Ilmu Komputer', year: '2026' },
      { id: '#TS-26034', badge: 'TESIS - S2', title: 'Optimasi Jaringan Server Terdistribusi pada Infrastruktur Multi-Kampus', faculty: 'Fakultas Teknik Pascasarjana', year: '2026' },
      { id: '#DS-26009', badge: 'DISERTASI - S3', title: 'Model Tata Kelola Literasi Digital Nasional untuk Akselerasi Riset Akademik', faculty: 'Sekolah Pascasarjana Terpadu', year: '2026' },
      { id: '#TA-26079', badge: 'SKRIPSI - S1', title: 'Implementasi Pencarian Semantik Katalog OPAC Menggunakan Vector Embedding', faculty: 'Fakultas Teknik & Ilmu Komputer', year: '2026' },
      { id: '#D3-26045', badge: 'D3 / TA', title: 'Sistem Otomatisasi Pengembalian Koleksi Drop Box Berbasis Barcode Scanner', faculty: 'Program Vokasi & Diploma', year: '2026' }
    ]
  },
  keterlambatan: {
    totalOverdueCount: 8,
    items: [
      { loanId: 101, initials: 'BS', memberName: 'Budi Santoso', maskedNim: '210402***', faculty: 'Fak. Teknik & Ilmu Komputer', bookTitle: 'Dasar Sistem Kendali Industri (Ed. 5)', daysLate: 5, fineAmount: 25000 },
      { loanId: 102, initials: 'SA', memberName: 'Siti Aminah', maskedNim: '220109***', faculty: 'Fak. Ekonomi & Bisnis', bookTitle: 'Akuntansi Biaya: Konsep & Implementasi Edisi 4', daysLate: 3, fineAmount: 15000 },
      { loanId: 103, initials: 'RP', memberName: 'Rizky Pratama', maskedNim: '200811***', faculty: 'Fak. Hukum', bookTitle: 'Hukum Acara Perdata & Praktik Peradilan', daysLate: 8, fineAmount: 40000 },
      { loanId: 104, initials: 'NP', memberName: 'Nadia Putri', maskedNim: '230504***', faculty: 'Fak. Ilmu Budaya & Sastra', bookTitle: 'Pengantar Linguistik Umum & Fonologi', daysLate: 2, fineAmount: 10000 },
      { loanId: 105, initials: 'AR', memberName: 'Andi Rahmat', maskedNim: '210903***', faculty: 'Fak. Kedokteran', bookTitle: 'Anatomi & Fisiologi Manusia Klinis', daysLate: 4, fineAmount: 20000 },
      { loanId: 106, initials: 'MK', memberName: 'Maya Kartika', maskedNim: '220612***', faculty: 'Fak. Ilmu Sosial & Politik', bookTitle: 'Teori Kebijakan Publik Kontemporer', daysLate: 7, fineAmount: 35000 },
      { loanId: 107, initials: 'HS', memberName: 'Hendra Saputra', maskedNim: '200215***', faculty: 'Fak. MIPA', bookTitle: 'Kalkulus Lanjut & Persamaan Diferensial', daysLate: 3, fineAmount: 15000 },
      { loanId: 108, initials: 'RW', memberName: 'Rina Wijaya', maskedNim: '230107***', faculty: 'Fak. Pertanian', bookTitle: 'Agronomi Berkelanjutan & Bioteknologi', daysLate: 6, fineAmount: 30000 }
    ]
  }
};

function sanitizeOfflineConfig(cfg) {
  if (!cfg) return DEFAULT_CONFIG;
  const next = { ...cfg };
  if (!next.logoUrl || next.logoUrl === '/default-logo.png' || next.logoUrl.startsWith('/uploads/')) {
    next.logoUrl = '/dashboard-logo.png';
  }
  if (!next.headerSubtitle || next.headerSubtitle === 'MISSION-CONTROL TELEMETRY') {
    next.headerSubtitle = DEFAULT_CONFIG.headerSubtitle;
  }
  return next;
}

export function useSseDashboard(branchParam = 'active') {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [snapshot, setSnapshot] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('CONNECTING'); // LIVE | OFFLINE | CONNECTING
  const [lastUpdated, setLastUpdated] = useState(null);
  const [toastQueue, setToastQueue] = useState([]);

  const reconnectTimerRef = useRef(null);
  const eventSourceRef = useRef(null);
  const lastToastIdRef = useRef(null);

  useEffect(() => {
    let isUnmounted = false;
    let retryDelayMs = 10000;

    const cacheKey = `dashboard:${branchParam}`;

    function enqueueToastIfNew(evtToast, fallbackSnapshot) {
      let candidate = evtToast;
      if (!candidate && fallbackSnapshot && fallbackSnapshot.sourceStatus !== 'live_slims') {
        const t = fallbackSnapshot.transaksi || {};
        candidate = {
          id: `demo-${fallbackSnapshot.syncedAt || Date.now()}`,
          type: 'bebas_pustaka',
          title: `Bebas Pustaka Terbit • ${fallbackSnapshot.branchName || 'Perpustakaan Pusat'}`,
          subtitle: `Total hari ini: ${t.bebasPustakaHariIni ?? 34} berkas tervalidasi`,
          timestamp: new Date().toISOString()
        };
      }
      if (!candidate?.id || lastToastIdRef.current === candidate.id) return;
      lastToastIdRef.current = candidate.id;
      setToastQueue((prev) => [...prev.slice(-2), candidate]);
    }

    async function hydrateFromOffline() {
      const cached = await loadOfflineState(cacheKey);
      if (!isUnmounted && cached?.data) {
        if (cached.data.config) setConfig((prev) => sanitizeOfflineConfig({ ...prev, ...cached.data.config }));
        if (cached.data.snapshot) setSnapshot(cached.data.snapshot);
        setLastUpdated(cached.savedAt);
      }
    }

    async function fetchFallbackHttp() {
      try {
        const res = await fetch(`/api/dashboard/${branchParam}`);
        if (!res.ok) {
          if (!isUnmounted) {
            setConnectionStatus('OFFLINE');
            setSnapshot((prev) => prev || COLD_START_PREVIEW_SNAPSHOT);
          }
          return false;
        }
        const data = await res.json();
        if (isUnmounted) return false;
        if (data.devBackendOffline) {
          setConnectionStatus('OFFLINE');
          setConfig((prev) => sanitizeOfflineConfig(prev));
          setSnapshot((prev) => {
            const next = prev || COLD_START_PREVIEW_SNAPSHOT;
            enqueueToastIfNew(next.toastEvent, next);
            return next;
          });
          return false;
        }
        if (data.config) setConfig((prev) => ({ ...prev, ...data.config }));
        if (data.snapshot) {
          setSnapshot(data.snapshot);
          enqueueToastIfNew(data.snapshot.toastEvent, data.snapshot);
        } else {
          setSnapshot((prev) => prev || COLD_START_PREVIEW_SNAPSHOT);
        }
        setLastUpdated(new Date().toISOString());
        await saveOfflineState(cacheKey, { config: data.config, snapshot: data.snapshot });
        return true;
      } catch (_) {
        // Offline or frontend-only preview mode: keep IndexedDB cache or preview snapshot
        if (!isUnmounted) {
          setConnectionStatus('OFFLINE');
          setConfig((prev) => sanitizeOfflineConfig(prev));
          setSnapshot((prev) => {
            const next = prev || COLD_START_PREVIEW_SNAPSHOT;
            enqueueToastIfNew(next.toastEvent, next);
            return next;
          });
        }
        return false;
      }
    }

    function connectSse() {
      if (isUnmounted) return;
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const es = new EventSource(`/api/stream/${branchParam}`);
      eventSourceRef.current = es;

      es.addEventListener('open', () => {
        if (isUnmounted) return;
        retryDelayMs = 2000;
        setConnectionStatus('LIVE');
      });

      es.addEventListener('init', async (evt) => {
        if (isUnmounted) return;
        try {
          const payload = JSON.parse(evt.data);
          if (payload.config) setConfig((prev) => ({ ...prev, ...payload.config }));
          if (payload.snapshot) {
            setSnapshot(payload.snapshot);
            enqueueToastIfNew(payload.snapshot.toastEvent, payload.snapshot);
          }
          setConnectionStatus('LIVE');
          setLastUpdated(new Date().toISOString());
          await saveOfflineState(cacheKey, {
            config: payload.config,
            snapshot: payload.snapshot
          });
        } catch (_) { }
      });

      es.addEventListener('telemetry', async (evt) => {
        if (isUnmounted) return;
        try {
          const nextSnapshot = JSON.parse(evt.data);
          setSnapshot(nextSnapshot);
          setConnectionStatus('LIVE');
          setLastUpdated(new Date().toISOString());
          enqueueToastIfNew(nextSnapshot.toastEvent, nextSnapshot);

          setConfig((latestConfig) => {
            saveOfflineState(cacheKey, { config: latestConfig, snapshot: nextSnapshot });
            return latestConfig;
          });
        } catch (_) { }
      });

      es.addEventListener('config', async (evt) => {
        if (isUnmounted) return;
        try {
          const nextConfig = JSON.parse(evt.data);
          setConfig((prev) => ({ ...prev, ...nextConfig }));
          setSnapshot((latestSnap) => {
            saveOfflineState(cacheKey, { config: nextConfig, snapshot: latestSnap });
            return latestSnap;
          });
        } catch (_) { }
      });

      es.onerror = () => {
        if (isUnmounted) return;
        es.close();
        setConnectionStatus('OFFLINE');

        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = setTimeout(async () => {
          retryDelayMs = Math.min(30000, retryDelayMs * 1.5);
          const reachable = await fetchFallbackHttp();
          if (reachable) {
            connectSse();
          } else {
            reconnectTimerRef.current = setTimeout(async () => {
              const ok = await fetchFallbackHttp();
              if (ok) connectSse();
            }, retryDelayMs);
          }
        }, retryDelayMs);
      };
    }

    const scheduleOfflinePoll = () => {
      reconnectTimerRef.current = setTimeout(async () => {
        if (isUnmounted) return;
        const ok = await fetchFallbackHttp();
        if (ok) connectSse();
        else scheduleOfflinePoll();
      }, 15000);
    };

    hydrateFromOffline().then(async () => {
      const reachable = await fetchFallbackHttp();
      if (reachable) {
        connectSse();
      } else {
        scheduleOfflinePoll();
      }
    });

    const handleOnline = () => {
      connectSse();
    };
    const handleOffline = () => {
      setConnectionStatus('OFFLINE');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      isUnmounted = true;
      clearTimeout(reconnectTimerRef.current);
      if (eventSourceRef.current) eventSourceRef.current.close();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [branchParam]);

  const dismissToast = (id) => {
    setToastQueue((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    config,
    snapshot,
    connectionStatus,
    lastUpdated,
    toastQueue,
    dismissToast
  };
}
