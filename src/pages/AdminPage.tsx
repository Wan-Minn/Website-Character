import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Download,
  Upload,
  RotateCcw,
  Search,
  Eye,
  Pencil,
  Copy,
  Trash2,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Github,
  Layers,
  Swords,
  BookOpen,
} from 'lucide-react';
import { championService } from '../services/championService';
import type {
  Champion,
  ChampionInput,
  SkinCollection,
  SkinCollectionInput,
} from '../types/champion';
import { resolveAssetUrl } from '../utils/assetUrl';
import { SafeImage } from '../components/SafeImage';
import { RoleIcon } from '../components/RoleIcon';
import { ChampionFormModal } from '../components/admin/ChampionFormModal';
import { CollectionFormModal } from '../components/admin/CollectionFormModal';
import { LoreStudioPanel } from '../components/admin/LoreStudioPanel';
import { JsonPreviewModal } from '../components/admin/JsonPreviewModal';

type AdminTab = 'champions' | 'collections' | 'lore';

export function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    const t = searchParams.get('tab');
    if (t === 'collections') return 'collections';
    if (t === 'lore') return 'lore';
    return 'champions';
  });
  const [loreInitialCollectionId, setLoreInitialCollectionId] = useState<
    string | null
  >(() => searchParams.get('collection'));
  const [champions, setChampions] = useState<Champion[]>([]);
  const [collections, setCollections] = useState<SkinCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasLocalEdits, setHasLocalEdits] = useState(false);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingChampion, setEditingChampion] = useState<Champion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Champion | null>(null);

  const [collectionFormOpen, setCollectionFormOpen] = useState(false);
  const [editingCollection, setEditingCollection] =
    useState<SkinCollection | null>(null);
  const [deleteCollectionTarget, setDeleteCollectionTarget] =
    useState<SkinCollection | null>(null);

  const [jsonPreview, setJsonPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const db = await championService.getDatabase();
      setChampions(
        [...db.champions].sort((a, b) => a.name.localeCompare(b.name, 'vi'))
      );
      setCollections(
        [...db.collections].sort((a, b) => a.name.localeCompare(b.name, 'vi'))
      );
      setHasLocalEdits(championService.hasLocalChanges());
    } catch (err: unknown) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Không tải được dữ liệu'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Support deep link /admin?edit=<id>, /admin?tab=collections, /admin?tab=lore&collection=<id>
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const colParam = searchParams.get('collection');
    if (tabParam === 'collections') {
      setActiveTab('collections');
    } else if (tabParam === 'lore') {
      setActiveTab('lore');
      if (colParam) setLoreInitialCollectionId(colParam);
    }

    const editId = searchParams.get('edit');
    if (editId && champions.length > 0) {
      const target = champions.find((c) => c.id === editId || c.slug === editId);
      if (target) {
        setActiveTab('champions');
        setEditingChampion(target);
        setFormOpen(true);
        searchParams.delete('edit');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [champions, searchParams, setSearchParams]);

  const filteredChampions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return champions;
    return champions.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.roles.some((r) => r.toLowerCase().includes(q))
    );
  }, [champions, search]);

  const filteredCollections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return collections;
    return collections.filter(
      (col) =>
        col.name.toLowerCase().includes(q) ||
        col.description.toLowerCase().includes(q)
    );
  }, [collections, search]);

  const collectionUsage = useMemo(() => {
    const map = new Map<string, { skins: number; champions: Set<string> }>();
    for (const champ of champions) {
      for (const skin of champ.skins) {
        if (!skin.collectionId) continue;
        const entry = map.get(skin.collectionId) ?? {
          skins: 0,
          champions: new Set<string>(),
        };
        entry.skins += 1;
        entry.champions.add(champ.name);
        map.set(skin.collectionId, entry);
      }
    }
    return map;
  }, [champions]);

  const totalSkills = useMemo(
    () => champions.reduce((acc, c) => acc + c.skills.length, 0),
    [champions]
  );
  const totalSkins = useMemo(
    () => champions.reduce((acc, c) => acc + c.skins.length, 0),
    [champions]
  );

  const handleSaveChampion = async (
    input: ChampionInput,
    editingId?: string
  ) => {
    if (editingId) {
      await championService.updateChampion(editingId, input);
      showToast('success', `Đã cập nhật tướng "${input.name}"`);
    } else {
      await championService.createChampion(input);
      showToast('success', `Đã thêm tướng mới "${input.name}"`);
    }
    await loadData();
  };

  const handleDuplicate = async (champ: Champion) => {
    await championService.duplicateChampion(champ.id);
    showToast('success', `Đã nhân bản "${champ.name}"`);
    await loadData();
  };

  const handleConfirmDeleteChampion = async () => {
    if (!deleteTarget) return;
    const name = deleteTarget.name;
    await championService.deleteChampion(deleteTarget.id);
    setDeleteTarget(null);
    showToast('success', `Đã xóa tướng "${name}"`);
    await loadData();
  };

  const handleSaveCollection = async (
    input: SkinCollectionInput,
    editingId?: string
  ) => {
    if (editingId) {
      await championService.updateCollection(editingId, input);
      showToast('success', `Đã cập nhật dòng "${input.name}"`);
    } else {
      await championService.createCollection(input);
      showToast('success', `Đã tạo dòng trang phục "${input.name}"`);
    }
    await loadData();
  };

  const handleConfirmDeleteCollection = async () => {
    if (!deleteCollectionTarget) return;
    const name = deleteCollectionTarget.name;
    await championService.deleteCollection(deleteCollectionTarget.id);
    setDeleteCollectionTarget(null);
    showToast('success', `Đã xóa dòng trang phục "${name}"`);
    await loadData();
  };

  const handleDownloadJson = async () => {
    const json = await championService.exportDatabaseJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'champions.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Đã xuất file champions.json');
  };

  const handleOpenJsonPreview = async () => {
    const json = await championService.exportDatabaseJson();
    setJsonPreview(json);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const db = await championService.importDatabaseJson(text);
      showToast(
        'success',
        `Đã nhập ${db.champions.length} tướng & ${db.collections.length} bộ sưu tập từ "${file.name}"`
      );
      await loadData();
    } catch (err: unknown) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'File JSON không hợp lệ'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleSyncChampions = async () => {
    try {
      const { addedChampions, addedSkins } =
        await championService.syncChampionsFromSeed();
      showToast(
        'success',
        addedChampions > 0 || addedSkins > 0
          ? `Đã đồng bộ thêm ${addedChampions} tướng và ${addedSkins} trang phục (Vũ trụ được giữ nguyên)`
          : 'Danh sách tướng đã đồng bộ mới nhất với champions.json'
      );
      await loadData();
    } catch (err: unknown) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Lỗi đồng bộ từ champions.json'
      );
    }
  };

  const handleResetDefault = async () => {
    if (
      !window.confirm(
        'Khôi phục toàn bộ dữ liệu về file public/data/champions.json gốc? Các thay đổi chưa Export sẽ bị xóa.'
      )
    ) {
      return;
    }
    await championService.resetToDefault();
    showToast('success', 'Đã khôi phục về dữ liệu JSON gốc');
    await loadData();
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0a1428] text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Toast notification */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 shadow-xl border text-sm font-medium ${
              toast.type === 'success'
                ? 'bg-[#081f24] border-[#0ac8b9] text-[#d5fbf7]'
                : 'bg-[#2a0d14] border-red-500 text-red-200'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#0ac8b9]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400" />
            )}
            {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#c8aa6e]">
              Quản trị dữ liệu không cần Database
            </p>
            <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tight text-white mt-1">
              ADMIN • QUẢN LÝ TƯỚNG & BỘ SƯU TẬP
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeTab === 'champions' && (
              <button
                type="button"
                onClick={() => {
                  setEditingChampion(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Thêm tướng mới
              </button>
            )}
            {activeTab === 'collections' && (
              <button
                type="button"
                onClick={() => {
                  setEditingCollection(null);
                  setCollectionFormOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Thêm dòng trang phục
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenJsonPreview}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#0d1930] hover:bg-[#132342] border border-[#c8aa6e]/40 text-[#f0e6d2] text-xs font-bold uppercase tracking-wider"
            >
              <FileJson className="w-4 h-4 text-[#c8aa6e]" />
              Xem JSON
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#0d1930] hover:bg-[#132342] border border-slate-600 text-slate-200 text-xs font-bold uppercase tracking-wider"
            >
              <Upload className="w-4 h-4" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* GitHub JSON Workflow Banner */}
        <div className="bg-[#08101f] border border-[#c8aa6e]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Github className="w-5 h-5 text-[#c8aa6e] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <span className="font-bold text-[#f0e6d2]">
                Trạng thái lưu trữ:{' '}
                {hasLocalEdits ? (
                  <span className="text-[#0ac8b9]">
                    Đang có bản chỉnh sửa lưu trong trình duyệt (localStorage)
                  </span>
                ) : (
                  <span className="text-emerald-400">
                    Đang đồng bộ với public/data/champions.json
                  </span>
                )}
              </span>
              <p className="text-xs text-slate-400 mt-0.5">
                Mọi chỉnh sửa Tướng, Kỹ năng, Trang phục và Dòng Bộ sưu tập đều lưu
                chung trong 1 file JSON. Bấm <strong>Export JSON</strong> và thay
                vào <code className="text-[#c8aa6e]">public/data/champions.json</code>{' '}
                để push lên GitHub.
              </p>
            </div>
          </div>

          {hasLocalEdits && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSyncChampions}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#0bc6e3]/50 bg-[#0bc6e3]/10 hover:bg-[#0bc6e3]/20 text-[#0bc6e3] text-xs font-bold uppercase tracking-wider"
                title="Chỉ thêm tướng & skin mới từ champions.json, giữ nguyên toàn bộ phần Vũ trụ đã sửa"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Đồng bộ Tướng mới (Giữ Vũ trụ)
              </button>
              <button
                type="button"
                onClick={handleResetDefault}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-600 hover:border-red-400 text-slate-300 hover:text-red-300 text-xs font-bold uppercase tracking-wider"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Khôi phục JSON gốc
              </button>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#08101f] border border-white/10 p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Tổng số tướng
            </p>
            <p className="text-3xl font-black italic text-white mt-1">
              {champions.length}
            </p>
          </div>
          <div className="bg-[#08101f] border border-white/10 p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Tổng số kỹ năng
            </p>
            <p className="text-3xl font-black italic text-[#0ac8b9] mt-1">
              {totalSkills}
            </p>
          </div>
          <div className="bg-[#08101f] border border-white/10 p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Tổng trang phục
            </p>
            <p className="text-3xl font-black italic text-[#c8aa6e] mt-1">
              {totalSkins}
            </p>
          </div>
          <div className="bg-[#08101f] border border-white/10 p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Dòng Bộ sưu tập
            </p>
            <p className="text-3xl font-black italic text-purple-300 mt-1">
              {collections.length}
            </p>
          </div>
        </div>

        {/* Admin Workspace Switcher Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('champions');
              setSearch('');
            }}
            className={`inline-flex items-center gap-2 px-5 py-3 text-xs font-extrabold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'champions'
                ? 'border-[#0bc6e3] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Swords className="w-4 h-4" />
            Quản lý Tướng ({champions.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('collections');
              setSearch('');
            }}
            className={`inline-flex items-center gap-2 px-5 py-3 text-xs font-extrabold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'collections'
                ? 'border-[#c8aa6e] text-[#f0e6d2]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            Quản lý Bộ sưu tập / Dòng trang phục ({collections.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('lore');
              setSearch('');
            }}
            className={`inline-flex items-center gap-2 px-5 py-3 text-xs font-extrabold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'lore'
                ? 'border-purple-400 text-purple-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Xây dựng Cốt truyện (Lore Studio)
          </button>
        </div>

        {/* TAB 1: CHAMPIONS TABLE */}
        {activeTab === 'champions' && (
          <div className="bg-[#08101f] border border-white/10 overflow-hidden">
            <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm kiếm tướng trong bảng quản trị..."
                  className="w-full pl-10 pr-4 py-2 bg-[#060e1f] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#c8aa6e]"
                />
              </div>
              <span className="text-xs text-slate-400">
                Hiển thị {filteredChampions.length} / {champions.length} tướng
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-[#060e1f] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4">Tướng</th>
                    <th className="py-3.5 px-4">Vai trò</th>
                    <th className="py-3.5 px-4">Độ khó</th>
                    <th className="py-3.5 px-4 text-center">Kỹ năng</th>
                    <th className="py-3.5 px-4 text-center">Trang phục</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-12 text-center text-slate-400"
                      >
                        Đang tải dữ liệu...
                      </td>
                    </tr>
                  ) : filteredChampions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-12 text-center text-slate-400"
                      >
                        Không tìm thấy tướng nào phù hợp.
                      </td>
                    </tr>
                  ) : (
                    filteredChampions.map((champ) => (
                      <tr
                        key={champ.id}
                        className="hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-14 shrink-0 bg-[#060e1f] border border-[#c8aa6e]/30 overflow-hidden">
                              <SafeImage
                                src={resolveAssetUrl(champ.portraitUrl)}
                                alt={champ.name}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div>
                              <Link
                                to={`/champions/${champ.slug}`}
                                className="font-extrabold italic uppercase text-white hover:text-[#c8aa6e] transition-colors"
                              >
                                {champ.name}
                              </Link>
                              <p className="text-xs text-slate-400">
                                {champ.title}
                              </p>
                              <p className="text-[11px] text-slate-500 font-mono">
                                /{champ.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {champ.roles.map((r) => (
                              <span
                                key={r}
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0a1428] border border-slate-700 text-[11px] font-semibold text-slate-200"
                              >
                                <RoleIcon
                                  role={r}
                                  className="w-3 h-3 text-[#c8aa6e]"
                                />
                                {r}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider border ${
                              champ.difficulty === 'Cao'
                                ? 'border-red-500/40 bg-red-500/10 text-red-300'
                                : champ.difficulty === 'Trung Bình'
                                  ? 'border-[#c8aa6e]/40 bg-[#c8aa6e]/10 text-[#f0e6d2]'
                                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                            }`}
                          >
                            {champ.difficulty}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-center font-bold text-[#0ac8b9]">
                          {champ.skills.length}
                        </td>

                        <td className="py-3.5 px-4 text-center font-bold text-[#c8aa6e]">
                          {champ.skins.length}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/champions/${champ.slug}`}
                              className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors"
                              title="Xem trang chi tiết"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingChampion(champ);
                                setFormOpen(true);
                              }}
                              className="p-2 text-[#0bc6e3] hover:bg-[#0bc6e3]/15 rounded transition-colors"
                              title="Chỉnh sửa"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(champ)}
                              className="p-2 text-[#c8aa6e] hover:bg-[#c8aa6e]/15 rounded transition-colors"
                              title="Nhân bản"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(champ)}
                              className="p-2 text-red-400 hover:bg-red-500/15 rounded transition-colors"
                              title="Xóa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: COLLECTIONS CRUD */}
        {activeTab === 'collections' && (
          <div className="bg-[#08101f] border border-white/10 overflow-hidden">
            <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm kiếm dòng trang phục (Sứ Thanh Hoa, Hắc Tinh...)..."
                  className="w-full pl-10 pr-4 py-2 bg-[#060e1f] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#c8aa6e]"
                />
              </div>
              <span className="text-xs text-slate-400">
                Hiển thị {filteredCollections.length} / {collections.length}{' '}
                dòng trang phục
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-[#060e1f] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4">Dòng trang phục</th>
                    <th className="py-3.5 px-4">Mô tả</th>
                    <th className="py-3.5 px-4 text-center">Trang phục</th>
                    <th className="py-3.5 px-4 text-center">Tướng thuộc dòng</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-slate-400"
                      >
                        Đang tải dữ liệu...
                      </td>
                    </tr>
                  ) : filteredCollections.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-slate-400"
                      >
                        Chưa có dòng trang phục nào. Hãy nhấn &quot;Thêm dòng trang
                        phục&quot;.
                      </td>
                    </tr>
                  ) : (
                    filteredCollections.map((col) => {
                      const usage = collectionUsage.get(col.id);
                      const champNames = usage
                        ? Array.from(usage.champions)
                        : [];
                      return (
                        <tr
                          key={col.id}
                          className="hover:bg-white/[0.03] transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-24 aspect-video shrink-0 bg-[#060e1f] border border-[#c8aa6e]/30 overflow-hidden">
                                <SafeImage
                                  src={resolveAssetUrl(col.bannerUrl)}
                                  alt={col.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full inline-block"
                                    style={{
                                      backgroundColor:
                                        col.accentColor || '#c8aa6e',
                                    }}
                                  />
                                  <span className="font-extrabold italic uppercase text-white">
                                    {col.name}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                                  id: {col.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 max-w-sm">
                            <p className="text-xs text-slate-300 line-clamp-2">
                              {col.description}
                            </p>
                          </td>

                          <td className="py-3.5 px-4 text-center font-bold text-[#c8aa6e]">
                            {usage?.skins ?? 0}
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            {champNames.length > 0 ? (
                              <span className="text-xs text-slate-300">
                                {champNames.join(', ')}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500">
                                Chưa gắn trang phục
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setLoreInitialCollectionId(col.id);
                                  setActiveTab('lore');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-purple-500/15 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200 text-[11px] font-bold uppercase tracking-wider rounded transition-colors"
                                title="Xây dựng cốt truyện & phân cấp chức vị"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                Cốt truyện
                              </button>
                              <Link
                                to={`/collections?collection=${encodeURIComponent(col.id)}`}
                                className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors"
                                title="Xem trên trang Bộ sưu tập"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCollection(col);
                                  setCollectionFormOpen(true);
                                }}
                                className="p-2 text-[#0bc6e3] hover:bg-[#0bc6e3]/15 rounded transition-colors"
                                title="Chỉnh sửa dòng trang phục"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteCollectionTarget(col)}
                                className="p-2 text-red-400 hover:bg-red-500/15 rounded transition-colors"
                                title="Xóa dòng trang phục"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: LORE STUDIO (WORLDBUILDING & HIERARCHY) */}
        {activeTab === 'lore' && (
          <LoreStudioPanel
            collections={collections}
            champions={champions}
            initialCollectionId={loreInitialCollectionId}
            onSaved={async (msg) => {
              showToast('success', msg);
              await loadData();
            }}
            onError={(msg) => showToast('error', msg)}
          />
        )}
      </div>

      {/* Create / Edit Champion Modal */}
      {formOpen && (
        <ChampionFormModal
          initialChampion={editingChampion}
          collections={collections}
          onClose={() => {
            setFormOpen(false);
            setEditingChampion(null);
          }}
          onSave={handleSaveChampion}
        />
      )}

      {/* Create / Edit Collection Modal */}
      {collectionFormOpen && (
        <CollectionFormModal
          initialCollection={editingCollection}
          onClose={() => {
            setCollectionFormOpen(false);
            setEditingCollection(null);
          }}
          onSave={handleSaveCollection}
        />
      )}

      {/* JSON Preview Modal */}
      {jsonPreview && (
        <JsonPreviewModal
          jsonText={jsonPreview}
          onClose={() => setJsonPreview(null)}
          onDownload={handleDownloadJson}
        />
      )}

      {/* Delete Champion Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0d1629] border border-red-500/40 p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-black italic uppercase text-white">
              Xác nhận xóa tướng
            </h3>
            <p className="text-sm text-slate-300">
              Bạn có chắc chắn muốn xóa tướng{' '}
              <strong className="text-white">{deleteTarget.name}</strong> khỏi
              dữ liệu?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-slate-600 text-slate-300 hover:text-white text-xs font-bold uppercase tracking-wider"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteChampion}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold uppercase tracking-wider"
              >
                Xóa tướng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Collection Confirmation Modal */}
      {deleteCollectionTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0d1629] border border-red-500/40 p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-black italic uppercase text-white">
              Xác nhận xóa dòng trang phục
            </h3>
            <p className="text-sm text-slate-300">
              Xóa dòng{' '}
              <strong className="text-white">
                {deleteCollectionTarget.name}
              </strong>
              ? Các trang phục đang gắn với dòng này sẽ được giữ nguyên và
              chuyển sang trạng thái Độc lập.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCollectionTarget(null)}
                className="px-4 py-2 border border-slate-600 text-slate-300 hover:text-white text-xs font-bold uppercase tracking-wider"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCollection}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold uppercase tracking-wider"
              >
                Xóa dòng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
