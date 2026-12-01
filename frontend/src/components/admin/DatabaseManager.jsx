import React, { useState } from 'react';
import { Database, Plus, RefreshCw, Activity, Trash2, Edit3, X } from 'lucide-react';

const LABEL_CLS = 'text-[11px] text-on-surface-variant uppercase tracking-wider font-semibold block mb-1.5';
const INPUT_CLS = 'w-full bg-surface-container-low border border-surface-variant/45 hover:border-surface-variant/75 rounded-lg px-3.5 py-2.5 text-[13px] text-on-surface placeholder:text-outline/60 focus:border-secondary focus:bg-surface-container-lowest focus:outline-none transition-colors';

const BRANCH_INPUT_FIELDS = [
  { key: 'db_host', label: 'Host / IP SLiMS', type: 'text', placeholder: '192.168.1.10' },
  { key: 'db_name', label: 'Nama Database', type: 'text', placeholder: 'senayan' },
  { key: 'db_user', label: 'User Read-Only', type: 'text', placeholder: 'slims_readonly' },
  { key: 'db_password', label: 'Password Baru', type: 'password', placeholder: '(kosongkan jika tetap)' }
];

const LOCAL_DATA_FIELDS = [
  { key: 'title', label: 'Judul / Label', placeholder: 'Contoh: Lt. 3 Ruang Skripsi', required: true },
  { key: 'metric_value', label: 'Nilai / Angka', placeholder: 'Contoh: 210' },
  { key: 'subtitle', label: 'Keterangan / Teks', placeholder: 'Keterangan singkat...' }
];

function ModalShell({ title, submitLabel, onClose, onSubmit, children }) {
  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md bg-surface-container rounded-2xl border border-surface-variant/55 p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-surface-variant/35">
          <h3 className="font-display text-[18px] font-semibold text-on-surface">{title}</h3>
          <button type="button" onClick={onClose} className="text-outline hover:text-on-surface p-1 rounded-lg hover:bg-surface-container-high transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3.5 text-[13px]">{children}</div>
        <div className="flex justify-end gap-2.5 pt-3 border-t border-surface-variant/35">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-on-surface text-[13px] border border-surface-variant/45 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/90 text-on-secondary font-bold text-[13px] transition-colors cursor-pointer">
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function DatabaseManager({
  branches = [],
  localOverrides = [],
  onSaveBranch,
  onTestConnections,
  onManualSync,
  onCreateLocalData,
  onDeleteLocalData,
  expanded = false
}) {
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [showLocalModal, setShowLocalModal] = useState(false);
  const [localForm, setLocalForm] = useState({
    branch_code: 'pusat',
    category: 'ruang_baca',
    title: '',
    metric_value: '',
    subtitle: ''
  });

  const handleTestAll = async () => {
    setTesting(true);
    try {
      await onTestConnections?.();
    } finally {
      setTesting(false);
    }
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await onManualSync?.();
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveBranchForm = async (e) => {
    e.preventDefault();
    if (!editingBranch) return;
    await onSaveBranch?.(editingBranch);
    setEditingBranch(null);
  };

  const handleCreateLocal = async (e) => {
    e.preventDefault();
    await onCreateLocalData?.(localForm);
    setLocalForm({ branch_code: 'pusat', category: 'ruang_baca', title: '', metric_value: '', subtitle: '' });
    setShowLocalModal(false);
  };

  return (
    <section className="bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm flex flex-col">
      <div>
        <div className="flex flex-wrap items-start justify-between mb-4 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary border border-secondary/25 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-[19px] leading-6 font-semibold tracking-tight text-on-surface">
                Koneksi SLiMS & Data Lokal
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                Konfigurasi DB Read-Only SLiMS & entri data lokal mandiri
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLocalModal(true)}
            className="px-3.5 py-2 rounded-xl bg-secondary/15 hover:bg-secondary/25 text-secondary text-[12px] font-bold border border-secondary/40 transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Data Lokal</span>
          </button>
        </div>

        <div className={expanded ? 'grid grid-cols-1 xl:grid-cols-12 gap-4 items-start' : 'flex flex-col gap-4'}>
          {/* Connected DB Rows */}
          <div className={expanded ? 'xl:col-span-6' : ''}>
            {expanded && (
              <div className="text-[11px] text-on-surface-variant uppercase tracking-[0.09em] font-semibold mb-2">
                Server Database SLiMS ({branches.length})
              </div>
            )}
            <div className="flex flex-col gap-2 bg-surface-container-lowest/80 p-3.5 rounded-xl border border-surface-variant/40">
              {branches.map((br) => {
                const isOnline = br.last_status === 'online';
                const isDemo = br.last_status === 'demo' || !br.db_host;
                return (
                  <div
                    key={br.branch_code}
                    className="p-3 rounded-xl bg-surface-container-low border border-surface-variant/40 hover:border-surface-variant/70 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isOnline ? 'bg-secondary' : isDemo ? 'bg-primary-container' : 'bg-error'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-on-surface font-semibold truncate text-[13px]">
                          {br.name} ({br.db_type?.toUpperCase() || 'MYSQL'})
                        </div>
                        <div className="text-outline text-[11px] font-mono truncate mt-0.5">
                          {br.db_host
                            ? `${br.db_host}:${br.db_port} • ${br.db_name}`
                            : `Mode Cache Lokal / Fallback (${br.branch_code})`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`font-display text-[11px] px-2.5 py-0.5 rounded-full font-semibold tabular-nums border ${
                          isOnline
                            ? 'bg-secondary/10 text-secondary border-secondary/25'
                            : isDemo
                            ? 'bg-primary-container/10 text-primary-container border-primary-container/25'
                            : 'bg-error-container/20 text-error border-error/30'
                        }`}
                      >
                        {isOnline ? `${br.last_ping_ms ?? 4}ms • Online` : isDemo ? 'Lokal / Demo' : 'Offline'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingBranch({ ...br, db_password: '', clear_password: false })}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-secondary text-[12px] border border-surface-variant/40 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Local Overrides List */}
          {(expanded || localOverrides.length > 0) && (
            <div className={expanded ? 'xl:col-span-6' : ''}>
              <div className="text-[11px] text-on-surface-variant uppercase tracking-[0.09em] font-semibold mb-2">
                Entri Data Lokal Mandiri ({localOverrides.length})
              </div>
              <div
                className={`${
                  expanded ? 'max-h-[340px]' : 'max-h-48'
                } overflow-y-auto flex flex-col gap-2 bg-surface-container-lowest/80 p-3.5 rounded-xl border border-surface-variant/40`}
              >
                {localOverrides.length === 0 ? (
                  <span className="text-[12px] text-outline p-4 text-center">
                    Belum ada entri data lokal mandiri.
                  </span>
                ) : (
                  localOverrides.map((ov) => (
                    <div
                      key={ov.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface-container-low border border-surface-variant/40 hover:border-surface-variant/70 transition-colors text-[12px]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary-container/15 text-primary text-[10px] font-mono uppercase shrink-0 border border-primary-container/20">
                            {ov.branch_code} • {ov.category}
                          </span>
                          <span className="text-on-surface font-medium truncate">{ov.title}</span>
                        </div>
                        {ov.subtitle && (
                          <span className="text-[11px] text-outline truncate block mt-0.5">{ov.subtitle}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-display text-secondary font-bold tabular-nums">{ov.metric_value}</span>
                        <button
                          type="button"
                          onClick={() => onDeleteLocalData?.(ov.id)}
                          className="text-error hover:text-on-error-container p-1.5 rounded-lg hover:bg-error-container/30 transition-colors cursor-pointer"
                          title="Hapus data lokal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 pt-3.5 border-t border-surface-variant/40">
        <button
          type="button"
          onClick={handleManualSync}
          disabled={syncing}
          className="px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-bright hover:border-secondary/40 text-on-surface text-[13px] border border-surface-variant/45 transition-colors flex items-center gap-2 font-medium cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-secondary ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Menyinkronkan...' : 'Sinkronisasi Manual Sekarang'}</span>
        </button>

        <button
          type="button"
          onClick={handleTestAll}
          disabled={testing}
          className="px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface text-[13px] border border-surface-variant/40 transition-colors flex items-center gap-2 font-medium cursor-pointer disabled:opacity-60"
        >
          <Activity className="w-4 h-4 text-secondary" />
          <span>{testing ? 'Menguji...' : 'Uji Koneksi Semua DB'}</span>
        </button>
      </div>

      {/* Modal Edit Branch DB */}
      {editingBranch && (
        <ModalShell
          title={`Edit Koneksi SLiMS: ${editingBranch.branch_code}`}
          submitLabel="Simpan Koneksi"
          onClose={() => setEditingBranch(null)}
          onSubmit={handleSaveBranchForm}
        >
          <div className="col-span-2">
            <label className={LABEL_CLS}>Nama Unit</label>
            <input
              type="text"
              required
              value={editingBranch.name}
              onChange={(e) => setEditingBranch({ ...editingBranch, name: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Tipe DB</label>
            <select
              value={editingBranch.db_type}
              onChange={(e) => setEditingBranch({ ...editingBranch, db_type: e.target.value })}
              className={INPUT_CLS}
            >
              <option value="mysql">MySQL</option>
              <option value="mariadb">MariaDB</option>
              <option value="local_only">Lokal / Fallback Only</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Port</label>
            <input
              type="number"
              value={editingBranch.db_port || 3306}
              onChange={(e) => setEditingBranch({ ...editingBranch, db_port: Number(e.target.value) })}
              className={INPUT_CLS}
            />
          </div>
          {BRANCH_INPUT_FIELDS.map((f) => (
            <div key={f.key}>
              <label className={LABEL_CLS}>{f.label}</label>
              <input
                type={f.type}
                autoComplete={f.type === 'password' ? 'new-password' : 'off'}
                disabled={f.key === 'db_password' && Boolean(editingBranch.clear_password)}
                value={f.key === 'db_password' && editingBranch.clear_password ? '' : (editingBranch[f.key] || '')}
                onChange={(e) => setEditingBranch({ ...editingBranch, [f.key]: e.target.value })}
                placeholder={
                  f.key === 'db_password' && !editingBranch.has_password
                    ? '(saat ini kosong)'
                    : f.placeholder
                }
                className={INPUT_CLS}
              />
            </div>
          ))}
          {editingBranch.id && (
            <label className="col-span-2 flex items-center gap-2 text-[12px] text-on-surface-variant cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={Boolean(editingBranch.clear_password)}
                onChange={(e) =>
                  setEditingBranch({
                    ...editingBranch,
                    clear_password: e.target.checked,
                    db_password: e.target.checked ? '' : editingBranch.db_password
                  })
                }
                className="accent-[#44e2cd] w-4 h-4 cursor-pointer"
              />
              <span>Kosongkan password (database tanpa password)</span>
            </label>
          )}
        </ModalShell>
      )}

      {/* Modal Add Local Data */}
      {showLocalModal && (
        <ModalShell
          title="Tambah Data Lokal Mandiri"
          submitLabel="Simpan Data Lokal"
          onClose={() => setShowLocalModal(false)}
          onSubmit={handleCreateLocal}
        >
          <div>
            <label className={LABEL_CLS}>Target Unit</label>
            <select
              value={localForm.branch_code}
              onChange={(e) => setLocalForm({ ...localForm, branch_code: e.target.value })}
              className={INPUT_CLS}
            >
              {branches.map((b) => (
                <option key={b.branch_code} value={b.branch_code}>
                  {b.branch_code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Kategori</label>
            <select
              value={localForm.category}
              onChange={(e) => setLocalForm({ ...localForm, category: e.target.value })}
              className={INPUT_CLS}
            >
              <option value="ruang_baca">Kunjungan Per Lantai / Ruang Baca</option>
              <option value="bebas_pustaka">Override Bebas Pustaka</option>
              <option value="resource_internal">Resource Internal</option>
              <option value="kpi_manual">KPI Manual</option>
              <option value="pengumuman">Pengumuman Lokal</option>
            </select>
          </div>
          {LOCAL_DATA_FIELDS.map((f) => (
            <div key={f.key} className="col-span-2">
              <label className={LABEL_CLS}>{f.label}</label>
              <input
                type="text"
                required={Boolean(f.required)}
                value={localForm[f.key]}
                onChange={(e) => setLocalForm({ ...localForm, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className={INPUT_CLS}
              />
            </div>
          ))}
        </ModalShell>
      )}
    </section>
  );
}
