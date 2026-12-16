import { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Image as ImageIcon,
  Wand2,
} from 'lucide-react';
import {
  SKIN_RARITIES,
  type Champion,
  type ChampionDifficulty,
  type ChampionInput,
  type ChampionRole,
  type ChampionSkill,
  type ChampionSkin,
  type SkillKey,
  type SkinCollection,
} from '../../types/champion';
import { slugify } from '../../utils/slug';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { SafeImage } from '../SafeImage';

const ROLES: ChampionRole[] = [
  'Đấu Sĩ',
  'Pháp Sư',
  'Sát Thủ',
  'Xạ Thủ',
  'Hỗ Trợ',
  'Đỡ Đòn',
];

const DIFFICULTIES: ChampionDifficulty[] = ['Thấp', 'Trung Bình', 'Cao'];
const SKILL_KEYS: SkillKey[] = ['NỘI TẠI', 'Q', 'W', 'E', 'R'];

type FormTab = 'basic' | 'skills' | 'skins';

interface ChampionFormModalProps {
  initialChampion?: Champion | null;
  collections: SkinCollection[];
  onClose: () => void;
  onSave: (input: ChampionInput, editingId?: string) => Promise<void>;
}

function createEmptySkill(key: SkillKey = 'Q'): ChampionSkill {
  return {
    id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    key,
    name: '',
    description: '',
    cooldown: '',
    cost: '',
    iconUrl: '',
    previewImageUrl: '',
  };
}

function createEmptySkin(): ChampionSkin {
  return {
    id: `skin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    splashUrl: '',
    thumbnailUrl: '',
    rarity: 'Sử Thi',
    collectionId: '',
  };
}

export function ChampionFormModal({
  initialChampion,
  collections,
  onClose,
  onSave,
}: ChampionFormModalProps) {
  const isEditing = Boolean(initialChampion);
  const [activeTab, setActiveTab] = useState<FormTab>('basic');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialChampion));

  const [name, setName] = useState(initialChampion?.name ?? '');
  const [slug, setSlug] = useState(initialChampion?.slug ?? '');
  const [title, setTitle] = useState(initialChampion?.title ?? '');
  const [lore, setLore] = useState(initialChampion?.lore ?? '');
  const [roles, setRoles] = useState<ChampionRole[]>(
    initialChampion?.roles ?? ['Pháp Sư']
  );
  const [difficulty, setDifficulty] = useState<ChampionDifficulty>(
    initialChampion?.difficulty ?? 'Trung Bình'
  );
  const [portraitUrl, setPortraitUrl] = useState(
    initialChampion?.portraitUrl ?? ''
  );
  const [splashUrl, setSplashUrl] = useState(initialChampion?.splashUrl ?? '');

  const [skills, setSkills] = useState<ChampionSkill[]>(
    initialChampion?.skills.length
      ? initialChampion.skills.map((s) => ({ ...s }))
      : [
          createEmptySkill('NỘI TẠI'),
          createEmptySkill('Q'),
          createEmptySkill('W'),
          createEmptySkill('E'),
          createEmptySkill('R'),
        ]
  );

  const [skins, setSkins] = useState<ChampionSkin[]>(
    initialChampion?.skins.length
      ? initialChampion.skins.map((sk) => ({ ...sk }))
      : [
          {
            id: `skin-${Date.now()}`,
            name: 'Trang phục Mặc Định',
            splashUrl: '',
            thumbnailUrl: '',
            rarity: 'Mặc định',
          },
        ]
  );

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const toggleRole = (role: ChampionRole) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const updateSkill = (idx: number, patch: Partial<ChampionSkill>) => {
    setSkills((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const moveSkill = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= skills.length) return;
    const next = [...skills];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSkills(next);
  };

  const removeSkill = (idx: number) => {
    setSkills((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleGenerateStandardKit = () => {
    const missingKeys = SKILL_KEYS.filter(
      (k) => !skills.some((s) => s.key === k)
    );
    if (missingKeys.length === 0) {
      setSkills(SKILL_KEYS.map((k) => createEmptySkill(k)));
      return;
    }
    setSkills((prev) => [...prev, ...missingKeys.map((k) => createEmptySkill(k))]);
  };

  const updateSkin = (idx: number, patch: Partial<ChampionSkin>) => {
    setSkins((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const moveSkin = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= skins.length) return;
    const next = [...skins];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSkins(next);
  };

  const removeSkin = (idx: number) => {
    setSkins((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setActiveTab('basic');
      setErrorMsg('Vui lòng nhập Tên tướng.');
      return;
    }
    if (!title.trim()) {
      setActiveTab('basic');
      setErrorMsg('Vui lòng nhập Danh hiệu tướng.');
      return;
    }
    if (roles.length === 0) {
      setActiveTab('basic');
      setErrorMsg('Vui lòng chọn ít nhất 1 Vai trò.');
      return;
    }
    if (!portraitUrl.trim() || !splashUrl.trim()) {
      setActiveTab('basic');
      setErrorMsg('Vui lòng nhập URL ảnh đại diện dọc và URL ảnh nền Splash Art.');
      return;
    }

    const cleanedSkills = skills.filter(
      (s) => s.name.trim() || s.description.trim() || s.iconUrl.trim()
    );
    for (const s of cleanedSkills) {
      if (!s.name.trim()) {
        setActiveTab('skills');
        setErrorMsg(`Kỹ năng ${s.key} đang thiếu tên kỹ năng.`);
        return;
      }
      if (!s.description.trim()) {
        setActiveTab('skills');
        setErrorMsg(`Kỹ năng "${s.name}" đang thiếu mô tả.`);
        return;
      }
    }

    const cleanedSkins = skins
      .filter((sk) => sk.name.trim() || sk.splashUrl.trim())
      .map((sk) => ({
        ...sk,
        name: sk.name.trim() || `${name.trim()} Mặc Định`,
        splashUrl: sk.splashUrl.trim() || splashUrl.trim(),
        thumbnailUrl: sk.thumbnailUrl?.trim() || sk.splashUrl.trim() || splashUrl.trim(),
      }));

    if (cleanedSkins.length === 0) {
      cleanedSkins.push({
        id: `skin-${Date.now()}`,
        name: `${name.trim()} Mặc Định`,
        splashUrl: splashUrl.trim(),
        thumbnailUrl: splashUrl.trim(),
        rarity: 'Mặc định',
      });
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          slug: slug.trim() || slugify(name),
          name: name.trim(),
          title: title.trim(),
          lore: lore.trim() || 'Chưa có tiểu sử cho vị tướng này.',
          roles,
          difficulty,
          portraitUrl: portraitUrl.trim(),
          splashUrl: splashUrl.trim(),
          skills: cleanedSkills,
          skins: cleanedSkins,
        },
        initialChampion?.id
      );
      onClose();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi lưu tướng');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#0d1629] border border-[#c8aa6e]/40 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="shrink-0 px-6 py-4 bg-[#08101f] border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c8aa6e]">
              {isEditing ? 'Chỉnh sửa dữ liệu JSON' : 'Tạo mới trong kho tướng'}
            </p>
            <h2 className="text-xl font-black italic uppercase text-white">
              {isEditing ? `Cập nhật: ${initialChampion?.name}` : 'Thêm Tướng Mới'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="shrink-0 px-6 bg-[#0a1324] border-b border-white/10 flex gap-2 overflow-x-auto">
          {[
            { id: 'basic' as const, label: '1. Thông tin cơ bản' },
            { id: 'skills' as const, label: `2. Kỹ năng (${skills.length})` },
            { id: 'skins' as const, label: `3. Trang phục (${skins.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-[#c8aa6e] text-[#f0e6d2]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
          {errorMsg && (
            <div className="p-3.5 bg-red-500/15 border border-red-500/50 text-red-200 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          {activeTab === 'basic' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Tên tướng *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="VD: Ahri"
                    className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Slug URL (tự tạo)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="ahri"
                    className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-slate-300 focus:outline-none focus:border-[#c8aa6e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Danh hiệu *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Hồ Ly Chín Đuôi"
                    className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Độ khó
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) =>
                      setDifficulty(e.target.value as ChampionDifficulty)
                    }
                    className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Vai trò * (chọn 1 hoặc nhiều)
                </label>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((role) => {
                    const selected = roles.includes(role);
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => toggleRole(role)}
                        className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                          selected
                            ? 'bg-[#c8aa6e] text-[#0a1428] border-[#c8aa6e]'
                            : 'bg-[#060e1f] text-slate-300 border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Tiểu sử / Cốt truyện
                </label>
                <textarea
                  rows={4}
                  value={lore}
                  onChange={(e) => setLore(e.target.value)}
                  placeholder="Nhập mô tả tiểu sử nhân vật..."
                  className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                    URL Ảnh thẻ dọc (Portrait) *
                  </label>
                  <input
                    type="text"
                    value={portraitUrl}
                    onChange={(e) => setPortraitUrl(e.target.value)}
                    placeholder="https://... hoặc ./images/..."
                    className="w-full px-3.5 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#c8aa6e]"
                  />
                  <div className="aspect-[3/4] max-h-48 w-36 bg-[#060e1f] border border-slate-700 overflow-hidden">
                    <SafeImage
                      src={resolveAssetUrl(portraitUrl)}
                      alt="Preview Portrait"
                      className="w-full h-full object-cover object-top"
                      fallbackLabel="Preview Thẻ"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                    URL Ảnh nền Hero (Splash Art) *
                  </label>
                  <input
                    type="text"
                    value={splashUrl}
                    onChange={(e) => setSplashUrl(e.target.value)}
                    placeholder="https://... hoặc ./images/..."
                    className="w-full px-3.5 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#c8aa6e]"
                  />
                  <div className="aspect-video max-h-48 w-full bg-[#060e1f] border border-slate-700 overflow-hidden">
                    <SafeImage
                      src={resolveAssetUrl(splashUrl)}
                      alt="Preview Splash"
                      className="w-full h-full object-cover"
                      fallbackLabel="Preview Splash"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#08101f] border border-[#c8aa6e]/30 p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <ImageIcon className="w-4 h-4 text-[#c8aa6e]" />
                  <span>
                    Mỗi kỹ năng dùng <strong>Icon</strong> + <strong>Ảnh minh họa</strong> (thay cho video).
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateStandardKit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0a1428] hover:bg-slate-800 border border-[#c8aa6e]/50 text-[#f0e6d2] text-xs font-bold uppercase tracking-wider"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Bổ sung đủ P/Q/W/E/R
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkills((prev) => [...prev, createEmptySkill('Q')])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Thêm kỹ năng
                  </button>
                </div>
              </div>

              {skills.map((skill, idx) => (
                <div
                  key={skill.id}
                  className="p-4 bg-[#08101f] border border-slate-700/80 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#c8aa6e]">
                      Kỹ năng #{idx + 1} ({skill.key})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSkill(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                        title="Di chuyển lên"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSkill(idx, 1)}
                        disabled={idx === skills.length - 1}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                        title="Di chuyển xuống"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSkill(idx)}
                        className="p-1.5 text-red-400 hover:text-red-300"
                        title="Xóa kỹ năng"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                        Phím / Loại
                      </label>
                      <select
                        value={skill.key}
                        onChange={(e) =>
                          updateSkill(idx, { key: e.target.value as SkillKey })
                        }
                        className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                      >
                        {SKILL_KEYS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                        Tên kỹ năng *
                      </label>
                      <input
                        type="text"
                        value={skill.name}
                        onChange={(e) => updateSkill(idx, { name: e.target.value })}
                        placeholder="VD: Quả Cầu Ma Thuật"
                        className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                        Hồi chiêu (tuỳ chọn)
                      </label>
                      <input
                        type="text"
                        value={skill.cooldown ?? ''}
                        onChange={(e) =>
                          updateSkill(idx, { cooldown: e.target.value })
                        }
                        placeholder="VD: 7s hoặc 14/12/10/8/6s"
                        className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                        Tiêu hao (tuỳ chọn)
                      </label>
                      <input
                        type="text"
                        value={skill.cost ?? ''}
                        onChange={(e) => updateSkill(idx, { cost: e.target.value })}
                        placeholder="VD: 55/65/75/85/95 Năng lượng"
                        className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Mô tả kỹ năng *
                    </label>
                    <textarea
                      rows={2}
                      value={skill.description}
                      onChange={(e) =>
                        updateSkill(idx, { description: e.target.value })
                      }
                      placeholder="Mô tả chi tiết cơ chế và hiệu ứng..."
                      className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 shrink-0 border border-slate-700 bg-[#060e1f] overflow-hidden">
                        <SafeImage
                          src={resolveAssetUrl(skill.iconUrl)}
                          alt={skill.name || 'Icon'}
                          className="w-full h-full object-cover"
                          fallbackLabel="Icon"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                          URL Icon kỹ năng
                        </label>
                        <input
                          type="text"
                          value={skill.iconUrl}
                          onChange={(e) =>
                            updateSkill(idx, { iconUrl: e.target.value })
                          }
                          placeholder="https://... hoặc ./images/..."
                          className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-24 aspect-video shrink-0 border border-slate-700 bg-[#060e1f] overflow-hidden">
                        <SafeImage
                          src={resolveAssetUrl(skill.previewImageUrl)}
                          alt={skill.name || 'Minh họa'}
                          className="w-full h-full object-cover"
                          fallbackLabel="Ảnh"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                          URL Ảnh minh họa kỹ năng (thay video)
                        </label>
                        <input
                          type="text"
                          value={skill.previewImageUrl}
                          onChange={(e) =>
                            updateSkill(idx, { previewImageUrl: e.target.value })
                          }
                          placeholder="./images/skills/... hoặc https://..."
                          className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'skins' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between bg-[#08101f] border border-[#c8aa6e]/30 p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Sparkles className="w-4 h-4 text-[#c8aa6e]" />
                  <span>
                    Thêm danh sách trang phục hiển thị ở mục "TRANG PHỤC HIỆN CÓ".
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSkins((prev) => [...prev, createEmptySkin()])}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm trang phục
                </button>
              </div>

              {skins.map((skin, idx) => (
                <div
                  key={skin.id}
                  className="p-4 bg-[#08101f] border border-slate-700/80 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#c8aa6e]">
                      Trang phục #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSkin(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSkin(idx, 1)}
                        disabled={idx === skins.length - 1}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSkin(idx)}
                        className="p-1.5 text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-4 aspect-video bg-[#060e1f] border border-slate-700 overflow-hidden">
                      <SafeImage
                        src={resolveAssetUrl(skin.splashUrl)}
                        alt={skin.name || 'Skin'}
                        className="w-full h-full object-cover"
                        fallbackLabel="Preview Skin"
                      />
                    </div>

                    <div className="md:col-span-8 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                            Tên trang phục *
                          </label>
                          <input
                            type="text"
                            value={skin.name}
                            onChange={(e) =>
                              updateSkin(idx, { name: e.target.value })
                            }
                            placeholder="VD: Lux Sứ Thanh Hoa"
                            className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                            Cấp bậc trang phục
                          </label>
                          <select
                            value={skin.rarity ?? 'Thường'}
                            onChange={(e) =>
                              updateSkin(idx, { rarity: e.target.value })
                            }
                            className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                          >
                            {SKIN_RARITIES.map((tier) => (
                              <option key={tier} value={tier}>
                                {tier}
                              </option>
                            ))}
                            {skin.rarity &&
                              !SKIN_RARITIES.includes(
                                skin.rarity as (typeof SKIN_RARITIES)[number]
                              ) && (
                                <option value={skin.rarity}>
                                  {skin.rarity}
                                </option>
                              )}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                          Dòng trang phục (Bộ sưu tập)
                        </label>
                        <select
                          value={skin.collectionId ?? ''}
                          onChange={(e) =>
                            updateSkin(idx, { collectionId: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                        >
                          <option value="">
                            -- Độc lập / Chưa thuộc dòng nào --
                          </option>
                          {collections.map((col) => (
                            <option key={col.id} value={col.id}>
                              {col.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                          URL Ảnh Splash trang phục *
                        </label>
                        <input
                          type="text"
                          value={skin.splashUrl}
                          onChange={(e) =>
                            updateSkin(idx, {
                              splashUrl: e.target.value,
                              thumbnailUrl: e.target.value,
                            })
                          }
                          placeholder="https://... hoặc ./images/..."
                          className="w-full px-3 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Footer Actions */}
        <div className="shrink-0 px-6 py-4 bg-[#08101f] border-t border-white/10 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-400 hidden sm:block">
            Lưu thay đổi vào bộ nhớ trình duyệt & sẵn sàng Export JSON lên GitHub.
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-600 text-slate-300 hover:text-white text-xs font-bold uppercase tracking-wider"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="px-5 py-2 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider disabled:opacity-50"
            >
              {submitting
                ? 'Đang lưu...'
                : isEditing
                  ? 'Lưu thay đổi'
                  : 'Tạo tướng mới'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
