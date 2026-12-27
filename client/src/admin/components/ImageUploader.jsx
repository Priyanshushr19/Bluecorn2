import { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { CheckCircle2, Loader2, Trash2, UploadCloud } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api.js';
import { formatBytes } from '../../utils/formatters.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024; // 20MB before compression

export default function ImageUploader({
  folder = 'products',
  label = 'Upload Image',
  value = null,
  onUploaded,
  onClear,
}) {
  const inputRef = useRef(null);
  const [quality, setQuality] = useState(80);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [originalPreview, setOriginalPreview] = useState('');
  const [compressedPreview, setCompressedPreview] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setStats(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Invalid file type. Please choose JPEG, PNG, WebP, or AVIF.');
      return;
    }
    if (file.size > MAX_ORIGINAL_BYTES) {
      setError('File is too large. Maximum allowed original size is 20 MB.');
      return;
    }

    const origUrl = URL.createObjectURL(file);
    setOriginalPreview(origUrl);
    setCompressing(true);

    try {
      const options = {
        maxWidthOrHeight: 1800,
        useWebWorker: true,
        fileType: 'image/webp',
        initialQuality: quality / 100,
      };
      const compressed = await imageCompression(file, options);
      const compUrl = URL.createObjectURL(compressed);
      setCompressedPreview(compUrl);

      const savedBytes = Math.max(0, file.size - compressed.size);
      const savedPct = file.size > 0 ? Math.round((savedBytes / file.size) * 100) : 0;

      setStats({
        originalSize: file.size,
        compressedSize: compressed.size,
        savedPct,
        format: compressed.type || 'image/webp',
      });

      setCompressing(false);
      setUploading(true);
      setProgress(0);

      const formData = new FormData();
      const webpName = file.name.replace(/\.[^.]+$/, '') + '.webp';
      formData.append('image', compressed, webpName);
      formData.append('folder', folder);

      const res = await api.post('/admin/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      if (res.data?.data) {
        onUploaded?.(res.data.data);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to compress or upload image.'));
    } finally {
      setCompressing(false);
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-gold/20 bg-midnight/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-[0.16em] text-champagne/90">
          {label}
        </span>
        <div className="flex items-center gap-2 text-[11px] text-ivory/60">
          <span>WebP Quality: {quality}%</span>
          <input
            type="range"
            min="60"
            max="90"
            step="5"
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-20 accent-[#C6A15B]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={compressing || uploading}
          className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-emerald-deep px-4 py-2 text-xs font-medium text-champagne transition-colors hover:border-gold hover:bg-gold/10 disabled:opacity-50"
        >
          {compressing || uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UploadCloud className="h-4 w-4 text-gold" />
          )}
          {compressing
            ? 'Compressing to WebP...'
            : uploading
            ? `Uploading ${progress}%`
            : 'Choose & Optimize Image'}
        </button>

        {value?.url && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 px-3 py-2 text-xs text-red-300 hover:bg-red-950/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {uploading && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-deep">
          <div
            className="h-full bg-gold transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && (
        <p className="rounded-lg border border-red-400/35 bg-red-950/40 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}

      {stats && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl border border-gold/20 bg-emerald-deep/45 px-3 py-2 text-[11px] text-ivory/80">
          <span>Original: <strong className="text-ivory">{formatBytes(stats.originalSize)}</strong></span>
          <span>Compressed: <strong className="text-champagne">{formatBytes(stats.compressedSize)}</strong></span>
          <span className="inline-flex items-center gap-1 text-gold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Saved {stats.savedPct}%
          </span>
        </div>
      )}

      {(originalPreview || compressedPreview || value?.url) && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {originalPreview && (
            <div className="space-y-1">
              <span className="block text-[10px] uppercase tracking-wider text-ivory/45">Original</span>
              <img src={originalPreview} alt="Original preview" className="h-20 w-full rounded-lg object-cover border border-gold/20" />
            </div>
          )}
          {compressedPreview && (
            <div className="space-y-1">
              <span className="block text-[10px] uppercase tracking-wider text-gold/80">Optimized WebP</span>
              <img src={compressedPreview} alt="Compressed preview" className="h-20 w-full rounded-lg object-cover border border-gold/40" />
            </div>
          )}
          {value?.url && !compressedPreview && (
            <div className="space-y-1">
              <span className="block text-[10px] uppercase tracking-wider text-champagne/80">Current</span>
              <img src={value.url} alt="Current uploaded" className="h-20 w-full rounded-lg object-cover border border-gold/30" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
