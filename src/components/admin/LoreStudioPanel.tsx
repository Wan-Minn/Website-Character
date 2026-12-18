import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Crown,
  ExternalLink,
  Globe,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Users,
  Wand2,
} from 'lucide-react';
import {
  championService,
  createEmptyUniverseLore,
} from '../../services/championService';
import type {
  Champion,
  SkinCollection,
  UniverseChapter,
  UniverseCharacterEntry,
  UniverseFaction,
  UniverseFactionRank,
  UniverseLore,
} from '../../types/champion';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { SafeImage } from '../SafeImage';
import { FactionEmblem } from '../FactionEmblem';

type StudioSection = 'world' | 'factions' | 'characters' | 'chapters';

interface LoreStudioPanelProps {
  collections: SkinCollection[];
  champions: Champion[];
  initialCollectionId?: string | null;
  onSaved: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

const COLOR_PRESETS = [
  '#c8aa6e',
  '#0bc6e3',
  '#ec4899',
  '#a855f7',
  '#ef4444',
  '#38bdf8',
  '#f59e0b',
  '#10b981',
];

function cloneLore(lore: UniverseLore): UniverseLore {
  return JSON.parse(JSON.stringify(lore)) as UniverseLore;
}

export function LoreStudioPanel({
  collections,
  champions,
  initialCollectionId,
  onSaved,
  onError,
}: LoreStudioPanelProps) {
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(
    () =>
      initialCollectionId &&
      collections.some((c) => c.id === initialCollectionId)
        ? initialCollectionId
        : collections[0]?.id ?? ''
  );
  const [section, setSection] = useState<StudioSection>('world');
  const [draft, setDraft] = useState<UniverseLore>(() =>
    createEmptyUniverseLore()
  );
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Sync if initialCollectionId changes via URL deep link
  useEffect(() => {
    if (
      initialCollectionId &&
      collections.some((c) => c.id === initialCollectionId)
    ) {
      setSelectedCollectionId(initialCollectionId);
    }
  }, [initialCollectionId, collections]);

  // Ensure selectedCollectionId remains valid if collections list updates
  useEffect(() => {
    if (!collections.length) {
      setSelectedCollectionId('');
      return;
    }
    if (!collections.some((c) => c.id === selectedCollectionId)) {
      setSelectedCollectionId(collections[0].id);
    }
  }, [collections, selectedCollectionId]);

  const activeCollection = useMemo(
    () => collections.find((c) => c.id === selectedCollectionId) ?? null,
    [collections, selectedCollectionId]
  );

  // Load draft whenever activeCollection changes
  useEffect(() => {
    if (!activeCollection) return;
    const base = activeCollection.lore
      ? cloneLore(activeCollection.lore)
      : createEmptyUniverseLore(activeCollection);
    setDraft(base);
    setDirty(false);
  }, [activeCollection]);

  const updateDraft = (updater: (prev: UniverseLore) => UniverseLore) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  const handleSelectCollection = (nextId: string) => {
    if (nextId === selectedCollectionId) return;
    if (
      dirty &&
      !window.confirm(
        'Bạn đang có thay đổi chưa lưu ở dòng trang phục hiện tại. Chuyển dòng khác sẽ bỏ qua thay đổi chưa lưu?'
      )
    ) {
      return;
    }
    setSelectedCollectionId(nextId);
  };

  const handleSaveLore = async () => {
    if (!activeCollection) return;
    setSaving(true);
    try {
      const cleaned: UniverseLore = {
        ...draft,
        factions: draft.factions.map((f) => ({
          ...f,
          name: f.name.trim() || 'Phe phái chưa đặt tên',
          ranks: [...f.ranks]
            .sort((a, b) => a.level - b.level)
            .map((r, idx) => ({
              ...r,
              level: Number(r.level) || idx + 1,
              title: r.title.trim() || `Cấp ${idx + 1}`,
            })),
        })),
        chapters: [...draft.chapters]
          .sort((a, b) => a.order - b.order)
          .map((ch, idx) => ({
            ...ch,
            order: idx + 1,
            title: ch.title.trim() || `Chương ${idx + 1}`,
          })),
        characters: draft.characters.map((c) => ({
          ...c,
          universeTitle: c.universeTitle.trim() || 'Nhân vật chưa đặt danh hiệu',
        })),
      };
      await championService.updateCollectionLore(activeCollection.id, cleaned);
      setDraft(cleaned);
      setDirty(false);
      await onSaved(`Đã lưu cốt truyện & phân cấp cho "${activeCollection.name}"`);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Lỗi khi lưu cốt truyện');
    } finally {
      setSaving(false);
    }
  };

  // --- FACTION & RANK HELPERS ---
  const addFaction = () => {
    const fac: UniverseFaction = {
      id: `fac-${Date.now()}`,
      name: `Phe Phái ${draft.factions.length + 1}`,
      motto: '',
      description: '',
      color: activeCollection?.accentColor || '#c8aa6e',
      ranks: [
        {
          id: `rank-${Date.now()}-1`,
          level: 1,
          title: 'Thủ Lĩnh Tối Cao',
          description: 'Người đứng đầu và ra quyết định cao nhất',
          badgeColor: '#f59e0b',
        },
        {
          id: `rank-${Date.now()}-2`,
          level: 2,
          title: 'Thành Viên Chính Thức',
          description: 'Lực lượng nòng cốt thực thi nhiệm vụ',
          badgeColor: '#0bc6e3',
        },
      ],
    };
    updateDraft((prev) => ({ ...prev, factions: [...prev.factions, fac] }));
  };

  const applyPresetHierarchy = (preset: 'hero' | 'empire' | 'idol') => {
    const now = Date.now();
    const presets: Record<typeof preset, UniverseFaction> = {
      hero: {
        id: `fac-${now}`,
        name: 'Tổ Chức Hộ Vệ Ánh Sáng',
        motto: 'Bảo vệ trật tự và hy vọng của thế giới',
        description: 'Liên minh các chiến binh được chọn để chống lại hiểm họa.',
        color: '#0bc6e3',
        ranks: [
          {
            id: `r-${now}-1`,
            level: 1,
            title: 'Đội Trưởng / Thủ Lĩnh',
            description: 'Chỉ huy tối cao của toàn tổ chức',
            badgeColor: '#f59e0b',
          },
          {
            id: `r-${now}-2`,
            level: 2,
            title: 'Tinh Anh Tiền Tuyến',
            description: 'Thành viên dày dạn kinh nghiệm chiến đấu',
            badgeColor: '#ec4899',
          },
          {
            id: `r-${now}-3`,
            level: 3,
            title: 'Tân Binh Học Việc',
            description: 'Thế hệ kế cận đang rèn luyện sức mạnh',
            badgeColor: '#38bdf8',
          },
        ],
      },
      empire: {
        id: `fac-${now}`,
        name: 'Triều Đình / Giáo Phái Tối Cao',
        motto: 'Quyền lực tuyệt đối định đoạt vận mệnh',
        description: 'Hệ thống thứ bậc nghiêm ngặt nắm giữ bí thuật cổ xưa.',
        color: '#ef4444',
        ranks: [
          {
            id: `r-${now}-1`,
            level: 1,
            title: 'Chúa Tể / Giáo Chủ',
            description: 'Đứng đầu giáo phái, nắm giữ cổ vật tối thượng',
            badgeColor: '#ef4444',
          },
          {
            id: `r-${now}-2`,
            level: 2,
            title: 'Hộ Pháp / Đại Tướng',
            description: 'Chỉ huy quân đoàn và bảo vệ điện thờ',
            badgeColor: '#a855f7',
          },
          {
            id: `r-${now}-3`,
            level: 3,
            title: 'Sứ Giả / Tín Đồ',
            description: 'Thực thi mệnh lệnh khắp các vùng lãnh thổ',
            badgeColor: '#c8aa6e',
          },
        ],
      },
      idol: {
        id: `fac-${now}`,
        name: 'Nhóm Nghệ Sĩ / Ekip Sáng Tạo',
        motto: 'Tỏa sáng trên mọi sân khấu toàn cầu',
        description: 'Cơ cấu phân công vai trò âm nhạc và sản xuất.',
        color: '#a855f7',
        ranks: [
          {
            id: `r-${now}-1`,
            level: 1,
            title: 'Nhóm Trưởng & Nhà Sản Xuất',
            description: 'Định hướng hình ảnh, âm nhạc và chiến lược nhóm',
            badgeColor: '#f59e0b',
          },
          {
            id: `r-${now}-2`,
            level: 2,
            title: 'Giọng Ca Chính / Rapper Chính',
            description: 'Đảm nhận phần trình diễn trung tâm trên sân khấu',
            badgeColor: '#ec4899',
          },
          {
            id: `r-${now}-3`,
            level: 3,
            title: 'Vũ Công & Nghệ Sĩ Cộng Tác',
            description: 'Hỗ trợ biên đạo và trình diễn đồng đội',
            badgeColor: '#38bdf8',
          },
        ],
      },
    };
    updateDraft((prev) => ({
      ...prev,
      factions: [...prev.factions, presets[preset]],
    }));
  };

  const updateFaction = (
    factionId: string,
    patch: Partial<UniverseFaction>
  ) => {
    updateDraft((prev) => ({
      ...prev,
      factions: prev.factions.map((f) =>
        f.id === factionId ? { ...f, ...patch } : f
      ),
    }));
  };

  const removeFaction = (factionId: string) => {
    updateDraft((prev) => ({
      ...prev,
      factions: prev.factions.filter((f) => f.id !== factionId),
      characters: prev.characters.map((ch) =>
        ch.factionId === factionId ? { ...ch, factionId: '', rankId: '' } : ch
      ),
    }));
  };

  const addRankToFaction = (factionId: string) => {
    const fac = draft.factions.find((f) => f.id === factionId);
    const nextLevel =
      (fac?.ranks.reduce((m, r) => Math.max(m, r.level), 0) ?? 0) + 1;
    const rank: UniverseFactionRank = {
      id: `rank-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      level: nextLevel,
      title: `Chức vị cấp ${nextLevel}`,
      description: '',
      badgeColor: '#c8aa6e',
    };
    updateFaction(factionId, { ranks: [...(fac?.ranks ?? []), rank] });
  };

  const updateRank = (
    factionId: string,
    rankId: string,
    patch: Partial<UniverseFactionRank>
  ) => {
    const fac = draft.factions.find((f) => f.id === factionId);
    if (!fac) return;
    updateFaction(factionId, {
      ranks: fac.ranks.map((r) => (r.id === rankId ? { ...r, ...patch } : r)),
    });
  };

  const removeRank = (factionId: string, rankId: string) => {
    const fac = draft.factions.find((f) => f.id === factionId);
    if (!fac) return;
    updateFaction(factionId, {
      ranks: fac.ranks
        .filter((r) => r.id !== rankId)
        .map((r) => ({
          ...r,
          parentRankIds: r.parentRankIds?.filter((pid) => pid !== rankId),
        })),
    });
    updateDraft((prev) => ({
      ...prev,
      characters: prev.characters.map((ch) =>
        ch.rankId === rankId ? { ...ch, rankId: '' } : ch
      ),
    }));
  };

  const toggleParentRank = (
    factionId: string,
    rankId: string,
    parentId: string
  ) => {
    const fac = draft.factions.find((f) => f.id === factionId);
    const rank = fac?.ranks.find((r) => r.id === rankId);
    if (!rank) return;
    const current = rank.parentRankIds ?? [];
    const next = current.includes(parentId)
      ? current.filter((id) => id !== parentId)
      : [...current, parentId];
    updateRank(factionId, rankId, { parentRankIds: next });
  };

  // --- CHARACTER HELPERS ---
  const addCharacterEntry = () => {
    const firstFaction = draft.factions[0];
    const firstRank = firstFaction?.ranks[0];
    // Prefer a champion who has a skin in this collection
    const matchingChamp =
      champions.find((c) =>
        c.skins.some((s) => s.collectionId === selectedCollectionId)
      ) ?? champions[0];
    const matchingSkin =
      matchingChamp?.skins.find(
        (s) => s.collectionId === selectedCollectionId
      ) ?? matchingChamp?.skins[0];

    const entry: UniverseCharacterEntry = {
      id: `uchar-${Date.now()}`,
      championId: matchingChamp?.id ?? '',
      skinId: matchingSkin?.id ?? '',
      factionId: firstFaction?.id ?? '',
      rankId: firstRank?.id ?? '',
      universeTitle: matchingSkin?.name || matchingChamp?.title || 'Danh hiệu mới',
      roleSummary: '',
      story: '',
      relations: '',
    };
    updateDraft((prev) => ({
      ...prev,
      characters: [...prev.characters, entry],
    }));
  };

  const updateCharacterEntry = (
    entryId: string,
    patch: Partial<UniverseCharacterEntry>
  ) => {
    updateDraft((prev) => ({
      ...prev,
      characters: prev.characters.map((c) =>
        c.id === entryId ? { ...c, ...patch } : c
      ),
    }));
  };

  const removeCharacterEntry = (entryId: string) => {
    updateDraft((prev) => ({
      ...prev,
      characters: prev.characters.filter((c) => c.id !== entryId),
    }));
  };

  // --- CHAPTER HELPERS ---
  const addChapter = () => {
    const nextOrder = draft.chapters.length + 1;
    const chapter: UniverseChapter = {
      id: `ch-${Date.now()}`,
      order: nextOrder,
      eraLabel: `Chương ${nextOrder}`,
      title: 'Tiêu đề chương mới',
      summary: '',
      content: '',
      imageUrl: activeCollection?.bannerUrl || '',
    };
    updateDraft((prev) => ({
      ...prev,
      chapters: [...prev.chapters, chapter],
    }));
  };

  const updateChapter = (
    chapterId: string,
    patch: Partial<UniverseChapter>
  ) => {
    updateDraft((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch) =>
        ch.id === chapterId ? { ...ch, ...patch } : ch
      ),
    }));
  };

  const moveChapter = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.chapters.length) return;
    const next = [...draft.chapters];
    [next[idx], next[target]] = [next[target], next[idx]];
    const reordered = next.map((ch, i) => ({ ...ch, order: i + 1 }));
    updateDraft((prev) => ({ ...prev, chapters: reordered }));
  };

  const removeChapter = (chapterId: string) => {
    updateDraft((prev) => ({
      ...prev,
      chapters: prev.chapters
        .filter((ch) => ch.id !== chapterId)
        .map((ch, idx) => ({ ...ch, order: idx + 1 })),
    }));
  };

  if (collections.length === 0) {
    return (
      <div className="bg-[#08101f] border border-white/10 p-10 text-center">
        <Sparkles className="w-8 h-8 text-[#c8aa6e] mx-auto mb-3" />
        <p className="text-base font-bold uppercase text-white">
          Chưa có Dòng trang phục nào để xây dựng cốt truyện
        </p>
        <p className="text-sm text-slate-400 mt-1">
          Hãy sang tab &quot;Quản lý Bộ sưu tập&quot; để tạo ít nhất 1 dòng trang
          phục trước.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* TOP BAR: COLLECTION SELECTOR + SAVE */}
      <div className="bg-[#08101f] border border-[#c8aa6e]/40 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1 space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
              1. Chọn Dòng trang phục để xây dựng câu chuyện & phân cấp
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedCollectionId}
                onChange={(e) => handleSelectCollection(e.target.value)}
                className="min-w-[260px] flex-1 max-w-md px-3.5 py-2.5 bg-[#060e1f] border border-[#c8aa6e]/50 text-sm font-bold text-white focus:outline-none focus:border-[#0bc6e3]"
              >
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.lore?.factions.length ?? 0} phe •{' '}
                    {c.lore?.characters.length ?? 0} nhân vật •{' '}
                    {c.lore?.chapters.length ?? 0} chương)
                  </option>
                ))}
              </select>

              {activeCollection && (
                <Link
                  to={`/universe/${activeCollection.slug}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#0a1428] hover:bg-slate-800 border border-white/15 text-xs font-bold uppercase tracking-wider text-slate-200"
                >
                  Xem trang Vũ trụ
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {dirty && (
              <span className="px-2.5 py-1 bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-bold">
                Có thay đổi chưa lưu
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveLore}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider shadow-lg disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Đang lưu...' : 'Lưu Cốt Truyện'}
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs inside Lore Studio */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
          {[
            {
              id: 'world' as const,
              icon: Globe,
              label: 'Tổng quan Thế giới',
            },
            {
              id: 'factions' as const,
              icon: Crown,
              label: `Phe phái & Phân cấp (${draft.factions.length})`,
            },
            {
              id: 'characters' as const,
              icon: Users,
              label: `Nhân vật & Truyện riêng (${draft.characters.length})`,
            },
            {
              id: 'chapters' as const,
              icon: BookOpen,
              label: `Chương truyện (${draft.chapters.length})`,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors ${
                  active
                    ? 'bg-[#c8aa6e] text-[#0a1428] border-[#c8aa6e]'
                    : 'bg-[#060e1f] text-slate-300 border-white/10 hover:border-white/30'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION A: WORLD OVERVIEW */}
      {section === 'world' && activeCollection && (
        <div className="bg-[#08101f] border border-white/10 p-6 space-y-5">
          <div className="flex flex-col md:flex-row gap-5 items-start">
            <div className="w-full md:w-72 aspect-video shrink-0 bg-[#060e1f] border border-[#c8aa6e]/30 overflow-hidden">
              <SafeImage
                src={resolveAssetUrl(activeCollection.bannerUrl)}
                alt={activeCollection.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 space-y-4 w-full">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Khẩu hiệu / Tagline vũ trụ
                </label>
                <input
                  type="text"
                  value={draft.tagline}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, tagline: e.target.value }))
                  }
                  placeholder="VD: Cổ vật men lam phong ấn linh hồn Thập Nhị Linh Thú"
                  className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Tên Thế giới / Kỷ nguyên
                  </label>
                  <input
                    type="text"
                    value={draft.eraName ?? ''}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, eraName: e.target.value }))
                    }
                    placeholder="VD: Thành Phố Valoran • Kỷ Nguyên Ánh Sao"
                    className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Nguồn sức mạnh / Cổ vật trung tâm
                  </label>
                  <input
                    type="text"
                    value={draft.powerSystem ?? ''}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, powerSystem: e.target.value }))
                    }
                    placeholder="VD: Ngọc Tinh Tú & Ánh Sao Đầu Tiên"
                    className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Bối cảnh tổng quan & Xung đột chính của Dòng trang phục
            </label>
            <textarea
              rows={5}
              value={draft.worldPremise}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, worldPremise: e.target.value }))
              }
              placeholder="Mô tả lịch sử, quy luật thế giới, mâu thuẫn giữa các phe phái trong vũ trụ này..."
              className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
            />
          </div>
        </div>
      )}

      {/* SECTION B: FACTIONS & RANK HIERARCHY */}
      {section === 'factions' && (
        <div className="space-y-5">
          <div className="bg-[#08101f] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              Tự do tạo các <strong>Phe phái</strong> và hệ thống{' '}
              <strong>Phân cấp chức vị</strong> (Cấp 1 là cao nhất) riêng cho
              dòng <strong>{activeCollection?.name}</strong>.
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyPresetHierarchy('hero')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0a1428] hover:bg-slate-800 border border-[#0bc6e3]/40 text-[#0bc6e3] text-xs font-bold uppercase tracking-wider"
              >
                <Wand2 className="w-3.5 h-3.5" />
                Mẫu Anh Hùng
              </button>
              <button
                type="button"
                onClick={() => applyPresetHierarchy('empire')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0a1428] hover:bg-slate-800 border border-red-400/40 text-red-300 text-xs font-bold uppercase tracking-wider"
              >
                <Wand2 className="w-3.5 h-3.5" />
                Mẫu Giáo Phái
              </button>
              <button
                type="button"
                onClick={() => applyPresetHierarchy('idol')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0a1428] hover:bg-slate-800 border border-purple-400/40 text-purple-300 text-xs font-bold uppercase tracking-wider"
              >
                <Wand2 className="w-3.5 h-3.5" />
                Mẫu Nhóm Nhạc
              </button>
              <button
                type="button"
                onClick={addFaction}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm Phe phái
              </button>
            </div>
          </div>

          {draft.factions.length === 0 ? (
            <div className="bg-[#08101f] border border-white/10 p-10 text-center text-sm text-slate-400">
              Chưa có phe phái nào. Bấm &quot;Thêm Phe phái&quot; hoặc chọn một
              mẫu cơ cấu nhanh ở trên.
            </div>
          ) : (
            draft.factions.map((fac, fIdx) => (
              <div
                key={fac.id}
                className="bg-[#08101f] border border-[#c8aa6e]/30 p-5 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-3">
                    <FactionEmblem
                      name={fac.name}
                      logoUrl={fac.logoUrl}
                      color={fac.color}
                      size="sm"
                    />
                    <span className="text-sm font-extrabold uppercase text-[#f0e6d2]">
                      Phe #{fIdx + 1}: {fac.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFaction(fac.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-red-400 hover:bg-red-500/15 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa phe
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Tên Phe phái / Tổ chức
                    </label>
                    <input
                      type="text"
                      value={fac.name}
                      onChange={(e) =>
                        updateFaction(fac.id, { name: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Khẩu hiệu / Tuyên ngôn
                    </label>
                    <input
                      type="text"
                      value={fac.motto ?? ''}
                      onChange={(e) =>
                        updateFaction(fac.id, { motto: e.target.value })
                      }
                      placeholder="VD: Ánh sáng dẫn lối"
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Màu phe
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      {COLOR_PRESETS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => updateFaction(fac.id, { color: hex })}
                          className={`w-6 h-6 rounded-full border-2 ${
                            fac.color === hex
                              ? 'border-white scale-110'
                              : 'border-transparent opacity-70'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      URL Logo / Biểu tượng phe (để trống = huy hiệu mặc định)
                    </label>
                    <div className="flex items-center gap-3">
                      <FactionEmblem
                        name={fac.name}
                        logoUrl={fac.logoUrl}
                        color={fac.color}
                        size="md"
                      />
                      <input
                        type="text"
                        value={fac.logoUrl ?? ''}
                        onChange={(e) =>
                          updateFaction(fac.id, { logoUrl: e.target.value })
                        }
                        placeholder="https://... hoặc ./images/..."
                        className="flex-1 px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-7">
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Mô tả phe phái
                    </label>
                    <textarea
                      rows={2}
                      value={fac.description}
                      onChange={(e) =>
                        updateFaction(fac.id, { description: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                {/* Ranks inside Faction */}
                <div className="bg-[#060e1f] border border-white/10 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#c8aa6e]">
                        Các tầng phân cấp chức vị (Cấp 1 = Cao nhất)
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Đặt cùng số Cấp (VD: cùng Cấp 3) để xếp các chức vị đồng
                        cấp nằm ngang hàng nhau trên sơ đồ.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addRankToFaction(fac.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#0bc6e3] text-[#0a1428] text-[11px] font-extrabold uppercase tracking-wider"
                    >
                      <Plus className="w-3 h-3" />
                      Thêm tầng chức vị
                    </button>
                  </div>

                  {fac.ranks.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      Chưa có chức vị nào trong phe này.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {[...fac.ranks]
                        .sort((a, b) => a.level - b.level)
                        .map((rank) => {
                          const peerCount = fac.ranks.filter(
                            (r) => r.level === rank.level
                          ).length;
                          const upperRanks = [...fac.ranks]
                            .filter((r) => r.id !== rank.id && r.level < rank.level)
                            .sort((a, b) => a.level - b.level);
                          const selectedParents = (rank.parentRankIds ?? []).filter(
                            (pid) => upperRanks.some((u) => u.id === pid)
                          );

                          return (
                            <div
                              key={rank.id}
                              className="bg-[#0a1428] border border-white/10 p-3 space-y-3"
                            >
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                                <div className="md:col-span-2">
                                  <label className="flex items-center justify-between text-[10px] uppercase text-slate-400 mb-1">
                                    <span>Thứ bậc (Cấp)</span>
                                    {peerCount > 1 && (
                                      <span className="text-[9px] font-bold text-[#c8aa6e]">
                                        Đồng cấp
                                      </span>
                                    )}
                                  </label>
                                  <input
                                    type="number"
                                    min={1}
                                    max={20}
                                    value={rank.level}
                                    onChange={(e) => {
                                      const nextLevel = Math.max(
                                        1,
                                        Number(e.target.value) || 1
                                      );
                                      updateRank(fac.id, rank.id, {
                                        level: nextLevel,
                                        parentRankIds: (
                                          rank.parentRankIds ?? []
                                        ).filter((pid) => {
                                          const p = fac.ranks.find(
                                            (r) => r.id === pid
                                          );
                                          return p ? p.level < nextLevel : false;
                                        }),
                                      });
                                    }}
                                    className="w-full px-2.5 py-1.5 bg-[#060e1f] border border-slate-700 text-xs text-white font-bold"
                                  />
                                </div>
                                <div className="md:col-span-4">
                                  <label className="block text-[10px] uppercase text-slate-400 mb-1">
                                    Tên chức vị
                                  </label>
                                  <input
                                    type="text"
                                    value={rank.title}
                                    onChange={(e) =>
                                      updateRank(fac.id, rank.id, {
                                        title: e.target.value,
                                      })
                                    }
                                    placeholder="VD: Đội Trưởng"
                                    className="w-full px-2.5 py-1.5 bg-[#060e1f] border border-slate-700 text-xs text-white"
                                  />
                                </div>
                                <div className="md:col-span-4">
                                  <label className="block text-[10px] uppercase text-slate-400 mb-1">
                                    Mô tả quyền hạn
                                  </label>
                                  <input
                                    type="text"
                                    value={rank.description ?? ''}
                                    onChange={(e) =>
                                      updateRank(fac.id, rank.id, {
                                        description: e.target.value,
                                      })
                                    }
                                    placeholder="VD: Chỉ huy tối cao..."
                                    className="w-full px-2.5 py-1.5 bg-[#060e1f] border border-slate-700 text-xs text-white"
                                  />
                                </div>
                                <div className="md:col-span-2 flex items-end justify-between gap-2 pt-3 md:pt-0">
                                  <input
                                    type="color"
                                    value={rank.badgeColor || '#c8aa6e'}
                                    onChange={(e) =>
                                      updateRank(fac.id, rank.id, {
                                        badgeColor: e.target.value,
                                      })
                                    }
                                    className="w-8 h-8 bg-transparent border-0 cursor-pointer"
                                    title="Màu huy hiệu cấp bậc"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removeRank(fac.id, rank.id)}
                                    className="p-1.5 text-red-400 hover:text-red-300"
                                    title="Xóa chức vị"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {upperRanks.length > 0 && (
                                <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                                    Trực thuộc:
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateRank(fac.id, rank.id, {
                                        parentRankIds: [],
                                      })
                                    }
                                    className={`px-2 py-0.5 text-[10px] font-bold uppercase border transition-colors ${
                                      selectedParents.length === 0
                                        ? 'bg-[#c8aa6e] text-[#0a1428] border-[#c8aa6e]'
                                        : 'bg-[#060e1f] text-slate-300 border-slate-700 hover:border-slate-500'
                                    }`}
                                  >
                                    Tất cả cấp trên
                                  </button>
                                  {upperRanks.map((up) => {
                                    const active = selectedParents.includes(up.id);
                                    return (
                                      <button
                                        key={up.id}
                                        type="button"
                                        onClick={() =>
                                          toggleParentRank(
                                            fac.id,
                                            rank.id,
                                            up.id
                                          )
                                        }
                                        className={`px-2 py-0.5 text-[10px] font-bold border transition-colors ${
                                          active
                                            ? 'bg-[#0bc6e3] text-[#0a1428] border-[#0bc6e3]'
                                            : 'bg-[#060e1f] text-slate-300 border-slate-700 hover:border-slate-500'
                                        }`}
                                      >
                                        Cấp {up.level}: {up.title}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION C: CHARACTER ASSIGNMENTS & REWRITTEN LORE */}
      {section === 'characters' && (
        <div className="space-y-5">
          <div className="bg-[#08101f] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              Gắn từng <strong>Tướng & Trang phục</strong> vào{' '}
              <strong>Phe phái / Chức vị</strong> và viết câu chuyện riêng cho
              nhân vật đó trong dòng <strong>{activeCollection?.name}</strong>.
            </div>
            <button
              type="button"
              onClick={addCharacterEntry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
            >
              <Plus className="w-3.5 h-3.5" />
              Gắn nhân vật mới
            </button>
          </div>

          {draft.factions.length === 0 && (
            <div className="p-4 bg-amber-500/10 border border-amber-400/40 text-xs text-amber-200">
              Gợi ý: Bạn nên tạo ít nhất 1 Phe phái & Chức vị ở tab{' '}
              <strong>&quot;Phe phái & Phân cấp&quot;</strong> để có thể gắn
              chức vị cho nhân vật.
            </div>
          )}

          {draft.characters.length === 0 ? (
            <div className="bg-[#08101f] border border-white/10 p-10 text-center text-sm text-slate-400">
              Chưa có nhân vật nào được phân bổ vào dòng này. Bấm &quot;Gắn nhân
              vật mới&quot; để bắt đầu.
            </div>
          ) : (
            draft.characters.map((entry, idx) => {
              const selectedChamp = champions.find(
                (c) => c.id === entry.championId
              );
              const champSkins = selectedChamp?.skins ?? [];
              const selectedSkin = champSkins.find(
                (s) => s.id === entry.skinId
              );
              const selectedFaction = draft.factions.find(
                (f) => f.id === entry.factionId
              );
              const availableRanks = [...(selectedFaction?.ranks ?? [])].sort(
                (a, b) => a.level - b.level
              );
              const previewImg =
                selectedSkin?.thumbnailUrl ||
                selectedSkin?.splashUrl ||
                selectedChamp?.portraitUrl ||
                '';

              return (
                <div
                  key={entry.id}
                  className="bg-[#08101f] border border-white/10 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#c8aa6e]">
                      Nhân vật #{idx + 1} •{' '}
                      {selectedChamp?.name || 'Chưa chọn tướng'}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCharacterEntry(entry.id)}
                      className="p-1.5 text-red-400 hover:text-red-300"
                      title="Xóa nhân vật khỏi vũ trụ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-3 aspect-video bg-[#060e1f] border border-slate-700 overflow-hidden">
                      <SafeImage
                        src={resolveAssetUrl(previewImg)}
                        alt={entry.universeTitle}
                        className="w-full h-full object-cover"
                        fallbackLabel="Ảnh nhân vật"
                      />
                    </div>

                    <div className="md:col-span-9 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Chọn Tướng
                          </label>
                          <select
                            value={entry.championId}
                            onChange={(e) => {
                              const nextChamp = champions.find(
                                (c) => c.id === e.target.value
                              );
                              const preferredSkin =
                                nextChamp?.skins.find(
                                  (s) => s.collectionId === selectedCollectionId
                                ) ?? nextChamp?.skins[0];
                              updateCharacterEntry(entry.id, {
                                championId: e.target.value,
                                skinId: preferredSkin?.id ?? '',
                              });
                            }}
                            className="w-full px-2.5 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          >
                            <option value="">-- Chọn tướng --</option>
                            {champions.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Trang phục đại diện
                          </label>
                          <select
                            value={entry.skinId ?? ''}
                            onChange={(e) =>
                              updateCharacterEntry(entry.id, {
                                skinId: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          >
                            <option value="">-- Ảnh mặc định --</option>
                            {champSkins.map((sk) => (
                              <option key={sk.id} value={sk.id}>
                                {sk.collectionId === selectedCollectionId
                                  ? `★ ${sk.name}`
                                  : sk.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Phe phái
                          </label>
                          <select
                            value={entry.factionId}
                            onChange={(e) => {
                              const nextFac = draft.factions.find(
                                (f) => f.id === e.target.value
                              );
                              updateCharacterEntry(entry.id, {
                                factionId: e.target.value,
                                rankId: nextFac?.ranks[0]?.id ?? '',
                              });
                            }}
                            className="w-full px-2.5 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          >
                            <option value="">-- Chọn phe phái --</option>
                            {draft.factions.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Chức vị phân cấp
                          </label>
                          <select
                            value={entry.rankId}
                            onChange={(e) =>
                              updateCharacterEntry(entry.id, {
                                rankId: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          >
                            <option value="">-- Chọn chức vị --</option>
                            {availableRanks.map((r) => (
                              <option key={r.id} value={r.id}>
                                Cấp {r.level}: {r.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Danh hiệu mới trong vũ trụ này *
                          </label>
                          <input
                            type="text"
                            value={entry.universeTitle}
                            onChange={(e) =>
                              updateCharacterEntry(entry.id, {
                                universeTitle: e.target.value,
                              })
                            }
                            placeholder="VD: Đội Trưởng Ngôi Sao Hoàng Hôn"
                            className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                            Vai trò / Quyền hạn tóm tắt
                          </label>
                          <input
                            type="text"
                            value={entry.roleSummary ?? ''}
                            onChange={(e) =>
                              updateCharacterEntry(entry.id, {
                                roleSummary: e.target.value,
                              })
                            }
                            placeholder="VD: Chỉ huy tối cao của tiểu đội Valoran"
                            className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                          Câu chuyện riêng viết lại cho nhân vật
                        </label>
                        <textarea
                          rows={3}
                          value={entry.story}
                          onChange={(e) =>
                            updateCharacterEntry(entry.id, {
                              story: e.target.value,
                            })
                          }
                          placeholder="Viết lại xuất thân, động lực và số phận của nhân vật trong dòng trang phục này..."
                          className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                          Mối quan hệ với nhân vật khác (tuỳ chọn)
                        </label>
                        <input
                          type="text"
                          value={entry.relations ?? ''}
                          onChange={(e) =>
                            updateCharacterEntry(entry.id, {
                              relations: e.target.value,
                            })
                          }
                          placeholder="VD: Sư phụ của Lux, đối thủ của..."
                          className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SECTION D: CHAPTERS & TIMELINE */}
      {section === 'chapters' && (
        <div className="space-y-5">
          <div className="bg-[#08101f] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              Xây dựng nhiều <strong>Chương truyện / Mốc thời gian</strong> nối
              tiếp nhau cho dòng <strong>{activeCollection?.name}</strong>.
            </div>
            <button
              type="button"
              onClick={addChapter}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm chương truyện
            </button>
          </div>

          {draft.chapters.length === 0 ? (
            <div className="bg-[#08101f] border border-white/10 p-10 text-center text-sm text-slate-400">
              Chưa có chương truyện nào. Bấm &quot;Thêm chương truyện&quot; để
              bắt đầu viết.
            </div>
          ) : (
            draft.chapters.map((ch, idx) => (
              <div
                key={ch.id}
                className="bg-[#08101f] border border-white/10 p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#c8aa6e]">
                    Chương #{idx + 1} • {ch.title}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveChapter(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                      title="Đưa lên trước"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveChapter(idx, 1)}
                      disabled={idx === draft.chapters.length - 1}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                      title="Đưa xuống sau"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeChapter(ch.id)}
                      className="p-1.5 text-red-400 hover:text-red-300"
                      title="Xóa chương"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Nhãn chương / Mốc thời gian
                    </label>
                    <input
                      type="text"
                      value={ch.eraLabel}
                      onChange={(e) =>
                        updateChapter(ch.id, { eraLabel: e.target.value })
                      }
                      placeholder="VD: Chương I • Khởi Nguyên"
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Tiêu đề chương *
                    </label>
                    <input
                      type="text"
                      value={ch.title}
                      onChange={(e) =>
                        updateChapter(ch.id, { title: e.target.value })
                      }
                      placeholder="VD: Lời Thề Dưới Mưa Sao Băng"
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Tóm tắt ngắn
                  </label>
                  <input
                    type="text"
                    value={ch.summary}
                    onChange={(e) =>
                      updateChapter(ch.id, { summary: e.target.value })
                    }
                    placeholder="1-2 câu tóm lược sự kiện chính của chương..."
                    className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-4 space-y-2">
                    <label className="block text-[11px] font-bold uppercase text-slate-400">
                      URL Ảnh minh họa chương
                    </label>
                    <input
                      type="text"
                      value={ch.imageUrl ?? ''}
                      onChange={(e) =>
                        updateChapter(ch.id, { imageUrl: e.target.value })
                      }
                      placeholder="https://... hoặc ./images/..."
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                    />
                    <div className="aspect-video bg-[#060e1f] border border-slate-700 overflow-hidden">
                      <SafeImage
                        src={resolveAssetUrl(ch.imageUrl || '')}
                        alt={ch.title}
                        className="w-full h-full object-cover"
                        fallbackLabel="Ảnh chương"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-8">
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Nội dung chi tiết chương truyện
                    </label>
                    <textarea
                      rows={7}
                      value={ch.content}
                      onChange={(e) =>
                        updateChapter(ch.id, { content: e.target.value })
                      }
                      placeholder="Viết nội dung câu chuyện của chương này (hỗ trợ xuống dòng nhiều đoạn)..."
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white leading-relaxed"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
