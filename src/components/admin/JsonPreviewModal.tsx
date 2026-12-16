import { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';

interface JsonPreviewModalProps {
  jsonText: string;
  onClose: () => void;
  onDownload: () => void;
}

export function JsonPreviewModal({
  jsonText,
  onClose,
  onDownload,
}: JsonPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[88vh] bg-[#0d1629] border border-[#c8aa6e]/40 flex flex-col shadow-2xl">
        <div className="shrink-0 px-5 py-4 bg-[#08101f] border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
              public/data/champions.json
            </p>
            <h3 className="text-lg font-extrabold uppercase text-white">
              Xem trước dữ liệu JSON
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto p-4 bg-[#060e1f]">
          <pre className="text-xs text-slate-200 font-mono whitespace-pre-wrap break-words leading-relaxed">
            {jsonText}
          </pre>
        </div>

        <div className="shrink-0 px-5 py-3.5 bg-[#08101f] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Lưu file này vào <code className="text-[#c8aa6e]">public/data/champions.json</code> rồi commit lên GitHub.
          </p>
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#c8aa6e]/50 text-[#f0e6d2] hover:bg-[#c8aa6e]/15 text-xs font-bold uppercase tracking-wider"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Đã sao chép
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Sao chép JSON
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
            >
              <Download className="w-3.5 h-3.5" />
              Tải champions.json
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
