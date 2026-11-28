import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Tv,
  Eye,
  Database,
  QrCode,
  KeyRound,
  ExternalLink,
  LogOut,
  Save,
  User,
  CheckCircle2,
  ShieldCheck,
  Radio,
  Layers
} from 'lucide-react';
import ConfigPanel from '../components/admin/ConfigPanel.jsx';
import WidgetToggle, { WIDGET_ITEMS } from '../components/admin/WidgetToggle.jsx';
import DatabaseManager from '../components/admin/DatabaseManager.jsx';
import QrContactCard from '../components/tv/QrContactCard.jsx';

const FIELD_LABEL_CLS = 'block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold';
const FIELD_INPUT_CLS = 'w-full bg-surface-container-low border border-surface-variant/45 hover:border-surface-variant/75 rounded-lg px-3.5 py-2.5 text-[13px] text-on-surface placeholder:text-outline/60 focus:border-secondary focus:bg-surface-container-lowest focus:outline-none transition-colors';

const KONTAK_FIELDS = [
  { key: 'qrLabel', label: 'Judul Widget QR', type: 'text' },
  { key: 'portalUrl', label: 'URL Portal / QR Target', type: 'url' },
  { key: 'qrDescription', label: 'Deskripsi QR Layanan', type: 'text', full: true },
  { key: 'contactPhone', label: 'Nomor Helpdesk / WA', type: 'text' },
  { key: 'contactEmail', label: 'Email Perpustakaan', type: 'email' },
  { key: 'serviceHours', label: 'Jam Operasional', type: 'text' },
  { key: 'terminalNode', label: 'Kode Terminal Footer', type: 'text' }
];

const SECURITY_ITEMS = [
  { label: 'Model Akses Admin', value: '1 Akun Admin Utama (JWT)', tone: 'text-secondary' },
  { label: 'Akses Database SLiMS', value: 'Read-Only Terisolasi', tone: 'text-primary' },
  { label: 'Privasi NIM Keterlambatan', value: 'Masking 3 Digit Akhir (***)', tone: 'text-secondary' }
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('tampilan');
  const [config, setConfig] = useState(null);
  const [branches, setBranches] = useState([]);
  const [localOverrides, setLocalOverrides] = useState([]);
  const [systemStatus, setSystemStatus] = useState({ redisConnected: false, connectedTvClients: 0 });
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const token = localStorage.getItem('slims_tv_admin_token');

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  async function fetchAdminData() {
    try {
      const res = await fetch('/api/admin/config', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        localStorage.removeItem('slims_tv_admin_token');
        navigate('/login');
        return;
      }
      const data = await res.json();
      setConfig(data.settings);
      setBranches(data.branches || []);
      setLocalOverrides(data.localOverrides || []);
      setSystemStatus(data.systemStatus || {});
    } catch (_) {
      setBannerMsg('Gagal memuat konfigurasi dari backend');
    }
  }

  useEffect(() => {
    fetchAdminData();
  }, []);

  const flashBanner = (msg) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(''), 4000);
  };

  const persistConfig = async (nextConfig) => {
    if (!nextConfig) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(nextConfig)
      });
      const data = await res.json();
      if (!res.ok) {
        flashBanner(data.error || 'Gagal menyimpan');
        return;
      }
      setConfig(data.settings);
      flashBanner('Perubahan disimpan & disiarkan langsung ke Layar TV');
    } finally {
      setSaving(false);
    }
  };

  const handlePatchConfig = (patch) => {
    const instantKeys = [
      'activeMode',
      'activeBranchCode',
      'slideDurationSec',
      'tickerSpeed',
      'popupEnabled',
      'isOpenNow',
      'logoUrl'
    ];
    const shouldAutoSave = Object.keys(patch).some((k) => instantKeys.includes(k));
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      if (shouldAutoSave) {
        persistConfig(next);
      }
      return next;
    });
  };

  const handleToggleWidget = (key, value) => {
    setConfig((prev) => {
      const next = {
        ...prev,
        widgetVisibility: {
          ...(prev.widgetVisibility || {}),
          [key]: value
        }
      };
      persistConfig(next);
      return next;
    });
  };

  const handleSaveAll = async () => {
    await persistConfig(config);
  };

  const handleUploadLogo = async (file) => {
    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('logo', file);
      const res = await fetch('/api/admin/logo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setConfig(data.settings);
        flashBanner('Logo header diperbarui secara real-time');
      } else {
        flashBanner(data.error || 'Gagal upload logo');
      }
    } finally {
      setUploadingLogo(false);
    }
  };

  const runAdminApi = async (url, options, onSuccess, okMessage) => {
    const res = await fetch(url, { headers: authHeaders, ...options });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      await onSuccess?.(data);
      if (okMessage) flashBanner(okMessage);
    }
    return { ok: res.ok, data };
  };

  const handleSaveBranch = (branchPayload) =>
    runAdminApi('/api/admin/branches', { method: 'POST', body: JSON.stringify(branchPayload) }, (d) => d.branches && setBranches(d.branches), 'Koneksi SLiMS diperbarui');

  const handleTestConnections = () =>
    runAdminApi('/api/admin/branches/test', { method: 'POST' }, () => fetchAdminData(), 'Pengujian koneksi semua DB selesai');

  const handleManualSync = () =>
    runAdminApi('/api/admin/sync-now', { method: 'POST' }, () => { setTimeout(fetchAdminData, 1200); }, 'Sinkronisasi manual dipicu ke Sync Worker');

  const handleCreateLocalData = (payload) =>
    runAdminApi('/api/admin/local-data', { method: 'POST', body: JSON.stringify(payload) }, (d) => d.localOverrides && setLocalOverrides(d.localOverrides), 'Data lokal mandiri ditambahkan');

  const handleDeleteLocalData = (id) =>
    runAdminApi(`/api/admin/local-data/${id}`, { method: 'DELETE' }, (d) => d.localOverrides && setLocalOverrides(d.localOverrides), 'Data lokal dihapus');

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      flashBanner('Konfirmasi password baru tidak cocok');
      return;
    }
    const res = await fetch('/api/admin/auth/password', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      })
    });
    const data = await res.json();
    if (res.ok) {
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      flashBanner('Password admin berhasil diperbarui');
    } else {
      flashBanner(data.error || 'Gagal mengubah password');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('slims_tv_admin_token');
    localStorage.removeItem('slims_tv_admin_user');
    navigate('/login');
  };

  const navItems = [
    { id: 'tampilan', label: 'Pengaturan Tampilan TV', icon: Tv },
    { id: 'visibilitas', label: 'Visibilitas Item Data', icon: Eye },
    { id: 'database', label: 'Database Lokal & SLiMS', icon: Database },
    { id: 'kontak', label: 'Kontak & QR Code', icon: QrCode },
    { id: 'password', label: 'Ubah Password Admin', icon: KeyRound }
  ];

  const slide1Widgets = WIDGET_ITEMS.filter((w) => w.slide === 'Slide 1');
  const slide2Widgets = WIDGET_ITEMS.filter((w) => w.slide === 'Slide 2' || w.slide === 'Footer');

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface">
      {/* Left Sidebar (240px) */}
      <aside className="fixed left-0 top-0 h-full w-[240px] bg-surface-container-low border-r border-surface-variant/45 z-50 flex flex-col justify-between select-none">
        <div>
          <div className="h-16 px-4 flex items-center justify-between border-b border-surface-variant/40">
            <div className="flex items-center gap-2.5">
              <img
                src="/default-logo.png"
                alt="Logo"
                className="w-8 h-8 object-contain shrink-0 rounded-md bg-surface-container/80 p-0.5 border border-surface-variant/35"
              />
              <div>
                <span className="font-display text-[14px] text-on-surface font-bold block leading-tight tracking-tight">
                  SLiMS TV Admin
                </span>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-[0.1em] block mt-0.5">
                  v2.4 Telemetry
                </span>
              </div>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-secondary/10 text-secondary border border-secondary/30 font-semibold">
              Admin
            </span>
          </div>

          <div className="px-3 pt-5">
            <span className="px-2.5 text-[10px] uppercase text-outline tracking-[0.12em] font-semibold">
              Konfigurasi Modul
            </span>
            <nav className="mt-2.5 flex flex-col gap-1">
              {navItems.map((item) => {
                const IconComp = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] text-left transition-all cursor-pointer border ${
                      active
                        ? 'bg-surface-container-high text-secondary border-secondary/40 font-semibold shadow-[0_0_18px_-4px_rgba(68,226,205,0.22)]'
                        : 'border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-medium'
                    }`}
                  >
                    <IconComp className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-3 border-t border-surface-variant/40 flex flex-col gap-1.5">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-surface-container text-secondary hover:bg-surface-container-high transition-colors text-[13px] font-medium border border-secondary/25 hover:border-secondary/45"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4" />
              <span>Buka Layar TV</span>
            </span>
            <span className="font-display text-[10px] font-bold px-1.5 py-0.5 rounded bg-secondary/15 border border-secondary/25">
              1080p
            </span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-error hover:bg-error-container/25 border border-transparent hover:border-error/30 transition-colors text-[13px] font-medium text-left cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="pl-[240px]">
        <header className="fixed top-0 left-[240px] right-0 h-16 bg-surface-container-low/90 backdrop-blur-md border-b border-surface-variant/45 z-40 px-7 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/10 border border-secondary/30 text-secondary text-[12px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span className="font-display tracking-wide tabular-nums">
                Redis Cache: {systemStatus.redisConnected ? 'Connected' : 'Disconnected'} • TV Aktif:{' '}
                {systemStatus.connectedTvClients ?? 0}
              </span>
            </div>
            {bannerMsg && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary-container/15 border border-primary-container/35 text-primary text-[12px] font-medium truncate">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{bannerMsg}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3.5 shrink-0">
            <button
              type="button"
              disabled={saving || !config}
              onClick={handleSaveAll}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-on-secondary text-[13px] hover:bg-secondary/90 active:scale-[0.99] transition-all font-bold shadow-[0_0_20px_-4px_rgba(68,226,205,0.4)] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
            <div className="w-9 h-9 rounded-full bg-primary/90 flex items-center justify-center text-on-primary ring-2 ring-primary/25 shadow-sm">
              <User className="w-4 h-4" />
            </div>
          </div>
        </header>

        <main className="w-full pt-[84px] pb-6 px-7 min-h-screen bg-surface-container-lowest flex flex-col justify-between gap-5">
          {!config ? (
            <div className="flex-1 flex items-center justify-center text-on-surface-variant text-[14px]">
              Memuat panel konfigurasi...
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-5 flex-1">
                {/* System Status Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface-container-low/90 border border-surface-variant/45 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-surface-container-high border border-surface-variant/45 text-secondary">
                      <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                      <span className="font-display text-[11px] uppercase tracking-[0.08em] text-on-surface font-semibold">
                        Monitor Engine v2.4
                      </span>
                    </div>
                    <span className="text-outline/60 text-[12px]">|</span>
                    <span className="text-[12px] text-on-surface-variant font-medium">
                      Panel Konfigurasi Layar Utama SLiMS TV (1080p Telemetry Viewport)
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] text-on-surface-variant flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-secondary" />
                      <span>Auto-Save Toggle Aktif</span>
                    </span>
                    <span className="font-display px-2.5 py-0.5 rounded-full bg-primary-container/15 border border-primary-container/30 text-primary-container text-[11px] font-semibold">
                      Mode Siaran: {config.activeMode === 'cabang' ? 'Cabang' : 'Pusat'}
                    </span>
                  </div>
                </div>

                {/* TAB 1: Pengaturan Tampilan TV (Full Width Balanced 2-Col) */}
                {activeTab === 'tampilan' && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    <div className="xl:col-span-6 flex flex-col">
                      <ConfigPanel
                        config={config}
                        branches={branches}
                        onChange={handlePatchConfig}
                        onUploadLogo={handleUploadLogo}
                        uploadingLogo={uploadingLogo}
                      />
                    </div>
                    <div className="xl:col-span-6 flex flex-col gap-5">
                      <WidgetToggle
                        visibility={config.widgetVisibility}
                        onToggle={handleToggleWidget}
                      />
                      <DatabaseManager
                        branches={branches}
                        localOverrides={localOverrides}
                        onSaveBranch={handleSaveBranch}
                        onTestConnections={handleTestConnections}
                        onManualSync={handleManualSync}
                        onCreateLocalData={handleCreateLocalData}
                        onDeleteLocalData={handleDeleteLocalData}
                      />
                    </div>
                  </div>
                )}

                {/* TAB 2: Visibilitas Item Data (Full Width 12-Col) */}
                {activeTab === 'visibilitas' && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                    <div className="xl:col-span-8">
                      <WidgetToggle
                        visibility={config.widgetVisibility}
                        onToggle={handleToggleWidget}
                      />
                    </div>
                    <aside className="xl:col-span-4 bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary-container border border-primary-container/25 shrink-0">
                            <Layers className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-display text-[18px] font-semibold text-on-surface leading-tight">
                              Pemetaan Slide TV
                            </h3>
                            <p className="text-[12px] text-on-surface-variant mt-0.5">
                              Distribusi modul aktif per slide
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3.5">
                          {[
                            { title: 'Slide 1 — Operasional & Kunjungan', titleTone: 'text-secondary', list: slide1Widgets },
                            { title: 'Slide 2 & Footer DDC', titleTone: 'text-primary-container', list: slide2Widgets }
                          ].map((group) => (
                            <div key={group.title} className="p-3.5 rounded-xl bg-surface-container-low/90 border border-surface-variant/40">
                              <div className={`text-[11px] font-semibold uppercase tracking-[0.09em] ${group.titleTone} mb-2.5`}>
                                {group.title}
                              </div>
                              <ul className="space-y-2 text-[12px]">
                                {group.list.map((w) => {
                                  const shown = config.widgetVisibility?.[w.key] !== false;
                                  return (
                                    <li key={w.key} className="flex items-center justify-between gap-2">
                                      <span className="text-on-surface">{w.label}</span>
                                      <span className={`font-display text-[10px] px-2 py-0.5 rounded-full font-semibold ${shown ? 'bg-secondary/15 text-secondary border border-secondary/25' : 'bg-surface-container-high text-outline border border-surface-variant/35'}`}>
                                        {shown ? 'TAMPIL' : 'SEMBUNYI'}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    </aside>
                  </div>
                )}

                {/* TAB 3: Database Lokal & SLiMS (Full Width Split) */}
                {activeTab === 'database' && (
                  <div className="w-full flex flex-col">
                    <DatabaseManager
                      branches={branches}
                      localOverrides={localOverrides}
                      onSaveBranch={handleSaveBranch}
                      onTestConnections={handleTestConnections}
                      onManualSync={handleManualSync}
                      onCreateLocalData={handleCreateLocalData}
                      onDeleteLocalData={handleDeleteLocalData}
                      expanded
                    />
                  </div>
                )}

                {/* TAB 4: Kontak & QR Code + Live Preview (Full Width 12-Col) */}
                {activeTab === 'kontak' && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                    <section className="xl:col-span-6 bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm space-y-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary border border-secondary/25 shrink-0">
                          <QrCode className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="font-display text-[19px] font-semibold text-on-surface leading-tight">
                            Kontak Layanan, Jam Operasional & QR Code
                          </h2>
                          <p className="text-[13px] text-on-surface-variant mt-0.5">
                            Informasi kontak helpdesk dan QR portal OPAC pada Slide 1 TV
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                        {KONTAK_FIELDS.map((field) => (
                          <div key={field.key} className={field.full ? 'md:col-span-2' : ''}>
                            <label className={FIELD_LABEL_CLS}>{field.label}</label>
                            <input
                              type={field.type}
                              value={config[field.key] || ''}
                              onChange={(e) => handlePatchConfig({ [field.key]: e.target.value })}
                              className={FIELD_INPUT_CLS}
                            />
                          </div>
                        ))}
                        <div className="md:col-span-2 flex items-center justify-between p-3.5 bg-surface-container-low/90 rounded-xl border border-surface-variant/40 hover:border-secondary/35 transition-colors">
                          <span className="text-[13px] text-on-surface font-medium">
                            Status Layanan Saat Ini (Badge BUKA SEKARANG / TUTUP)
                          </span>
                          <input
                            type="checkbox"
                            checked={Boolean(config.isOpenNow)}
                            onChange={(e) => handlePatchConfig({ isOpenNow: e.target.checked })}
                            className="accent-[#44e2cd] w-4 h-4 cursor-pointer"
                          />
                        </div>
                      </div>
                    </section>

                    <aside className="xl:col-span-6 bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-display text-[18px] font-semibold text-on-surface mb-1">
                          Pratinjau Widget QR & Kontak TV
                        </h3>
                        <p className="text-[12px] text-on-surface-variant mb-4">
                          Tampilan kartu kontak yang muncul pada layar Smart TV
                        </p>
                        <QrContactCard config={config} compact stacked />
                      </div>
                      <div className="p-3.5 rounded-xl bg-surface-container-low/90 border border-surface-variant/40 text-[12px] text-on-surface-variant">
                        Setelah mengubah teks atau URL portal di sebelah kiri, klik{' '}
                        <strong className="text-secondary">Simpan Perubahan</strong> di kanan atas agar QR Code pada layar TV diperbarui.
                      </div>
                    </aside>
                  </div>
                )}

                {/* TAB 5: Ubah Password Admin (Full Width 12-Col) */}
                {activeTab === 'password' && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                    <section className="xl:col-span-6 bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm">
                      <div className="flex items-center gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary-container border border-primary-container/25 shrink-0">
                          <KeyRound className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="font-display text-[19px] font-semibold text-on-surface leading-tight">
                            Ubah Password Admin
                          </h2>
                          <p className="text-[13px] text-on-surface-variant mt-0.5">
                            Perbarui kredensial akun pengelola utama SLiMS TV
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleChangePassword} className="space-y-4 text-[13px]">
                        {[
                          { key: 'currentPassword', label: 'Password Saat Ini' },
                          { key: 'newPassword', label: 'Password Baru (Min. 6 Karakter)', minLength: 6 },
                          { key: 'confirmPassword', label: 'Konfirmasi Password Baru', minLength: 6 }
                        ].map((f) => (
                          <div key={f.key}>
                            <label className={FIELD_LABEL_CLS}>{f.label}</label>
                            <input
                              type="password"
                              required
                              minLength={f.minLength}
                              value={pwForm[f.key]}
                              onChange={(e) => setPwForm({ ...pwForm, [f.key]: e.target.value })}
                              className={FIELD_INPUT_CLS}
                            />
                          </div>
                        ))}
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-xl bg-secondary text-on-secondary font-bold text-[13px] hover:bg-secondary/90 transition-all shadow-[0_0_18px_-4px_rgba(68,226,205,0.35)] cursor-pointer"
                        >
                          Perbarui Password
                        </button>
                      </form>
                    </section>

                    <aside className="xl:col-span-6 bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-5">
                          <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary border border-secondary/25 shrink-0">
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-display text-[19px] font-semibold text-on-surface leading-tight">
                              Keamanan & Akses Sistem
                            </h3>
                            <p className="text-[13px] text-on-surface-variant mt-0.5">
                              Status otentikasi tunggal dan proteksi koneksi SLiMS
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3 text-[13px]">
                          {SECURITY_ITEMS.map((item) => (
                            <div key={item.label} className="p-3.5 rounded-xl bg-surface-container-low/90 border border-surface-variant/40 flex items-center justify-between gap-3">
                              <span className="text-on-surface-variant">{item.label}</span>
                              <span className={`font-display ${item.tone} font-semibold text-right`}>{item.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-surface-container-low/90 border border-surface-variant/40 text-[12px] text-on-surface-variant">
                        Disarankan mengganti password default (<code className="text-primary font-semibold">admin123</code>) sebelum perangkat TV dipasang di area publik perpustakaan.
                      </div>
                    </aside>
                  </div>
                )}
              </div>

              {/* Telemetry Live Status Footer Card */}
              <div className="px-4 py-3 rounded-xl bg-surface-container-low/90 border border-surface-variant/45 flex flex-col md:flex-row items-center justify-between gap-3 text-[12px] shrink-0">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-secondary shadow-[0_0_8px_#44e2cd]" />
                  <div className="flex flex-wrap items-center gap-2 font-mono">
                    <span className="text-on-surface font-semibold">
                      TV NODE: {config.terminalNode || 'TERMINAL NODE 01'}
                    </span>
                    <span className="text-outline/60">•</span>
                    <span className="text-on-surface-variant">
                      Mode: {config.activeMode?.toUpperCase()} ({config.activeBranchCode})
                    </span>
                    <span className="text-outline/60">•</span>
                    <span className="text-secondary">Target Viewport: 1920x1080 @ 60Hz</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-on-surface-variant">Status Siaran Monitor:</span>
                  <span className="font-display px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary text-[11px] font-bold border border-secondary/30">
                    BROADCASTING
                  </span>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
