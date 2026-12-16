import { useState } from 'react';
import { X } from 'lucide-react';
import type {
  SkinCollection,
  SkinCollectionInput,
} from '../../types/champion';
import { slugify } from '../../utils/slug';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { SafeImage } from '../SafeImage';

interface CollectionFormModalProps {
  initialCollection?: SkinCollection | null;
  onClose: () => void;
  onSave: (input: SkinCollectionInput, editingId?: string) => Promise<void>;
}

const ACCENT_PRESETS = [
  '#38bdf8',
  '#a855f7',
  '#ec4899',
  '#ef4444',
  '#06b6d4',
  '#f59e0b',
  '#c8aa6e',
  '#10b981',
];

export function CollectionFormModal({
  initialCollection,
  onClose,
  onSave,
}: CollectionFormModalProps) {
  const isEditing = Boolean(initialCollection);
  const [name, setName] = useState(initialCollection?.name ?? '');
  const [slug, setSlug] = useState(initialCollection?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialCollection));
  const [description, setDescription] = useState(
    initialCollection?.description ?? ''
  );
  const [bannerUrl, setBannerUrl] = useState(
    initialCollection?.bannerUrl ?? ''
  );
  const [accentColor, setAccentColor] = useState(
    initialCollection?.accentColor ?? '#c8aa6e'
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim()) {
      setErrorMsg('Vui lòng nhập Tên dòng trang phục.');
      return;
    }
    if (!bannerUrl.trim()) {
      setErrorMsg('Vui lòng nhập URL ảnh bìa (Banner) cho dòng trang phục.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          name: name.trim(),
          slug: slug.trim() || slugify(name),
          description:
            description.trim() || 'Bộ sưu tập trang phục theo chủ đề đặc biệt.',
          bannerUrl: bannerUrl.trim(),
          accentColor,
        },
        initialCollection?.id
      );
      onClose();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Lỗi khi lưu dòng trang phục'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-[#0d1629] border border-[#c8aa6e]/40 shadow-2xl flex flex-col overflow-hidden">
        <div className="shrink-0 px-6 py-4 bg-[#08101f] border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c8aa6e]">
              {isEditing
                ? 'Cập nhật dòng trang phục'
                : 'Tạo dòng trang phục mới'}
            </p>
            <h2 className="text-xl font-black italic uppercase text-white">
              {isEditing
                ? `Sửa: ${initialCollection?.name}`
                : 'Thêm Bộ Sưu Tập'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-500/15 border border-red-500/50 text-red-200 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Tên dòng trang phục *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="VD: Sứ Thanh Hoa"
                className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Slug / Mã định danh
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="su-thanh-hoa"
                className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-slate-300 focus:outline-none focus:border-[#c8aa6e]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Mô tả chủ đề
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả bối cảnh vũ trụ của dòng trang phục này..."
              className="w-full px-3.5 py-2.5 bg-[#060e1f] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#c8aa6e]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Màu nhấn (Accent Color)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccentColor(hex)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    accentColor === hex
                      ? 'border-white scale-110'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Chọn màu ${hex}`}
                />
              ))}
              <input
                type="text"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-24 px-2.5 py-1 bg-[#060e1f] border border-slate-700 text-xs text-slate-200 font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              URL Ảnh bìa (Banner) *
            </label>
            <input
              type="text"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="https://... hoặc ./images/..."
              className="w-full px-3.5 py-2 bg-[#060e1f] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#c8aa6e]"
            />
            <div className="aspect-video max-h-48 w-full bg-[#060e1f] border border-slate-700 overflow-hidden">
              <SafeImage
                src={resolveAssetUrl(bannerUrl)}
                alt="Preview Banner"
                className="w-full h-full object-cover"
                fallbackLabel="Preview Ảnh Bìa"
              />
            </div>
          </div>
        </form>

        <div className="shrink-0 px-6 py-4 bg-[#08101f] border-t border-white/10 flex items-center justify-end gap-3">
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
                : 'Tạo bộ sưu tập'}
          </button>
        </div>
      </div>
    </div>
  );
}
