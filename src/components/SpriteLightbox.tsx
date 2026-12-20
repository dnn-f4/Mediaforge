import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { GeneratedSprite } from '../data/assets';

interface SpriteLightboxProps {
  sprite: GeneratedSprite | null;
  onClose: () => void;
}

type PreviewMode = 'raw' | 'keyed-checker' | 'keyed-grass';

export function SpriteLightbox({ sprite, onClose }: SpriteLightboxProps) {
  const [previewMode, setPreviewMode] = useState<PreviewMode>('raw');
  const [pixelated, setPixelated] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState(false);
  const [keyingError, setKeyingError] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!sprite) return;
    setPreviewMode('raw');
    setPixelated(sprite.isPixelArt);
    setZoom(1);
    setCopied(false);
    setKeyingError(false);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sprite, onClose]);

  useEffect(() => {
    if (!sprite || previewMode === 'raw' || sprite.keyMode !== 'magenta') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let cancelled = false;
    setKeyingError(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imageData.data;
        // Remove near-#FF00FF magenta pixels cleanly with soft anti-spill edge
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const magDist = Math.hypot(r - 255, g, b - 255);
          if (magDist < 95) {
            d[i + 3] = 0;
          } else if (magDist < 145) {
            const factor = (magDist - 95) / 50;
            d[i + 3] = Math.round(d[i + 3] * factor);
            // Reduce magenta fringe spill on semi-transparent edge pixels
            if (r > g + 30 && b > g + 30) {
              d[i] = Math.min(r, Math.round(r * factor + g * (1 - factor)));
              d[i + 2] = Math.min(b, Math.round(b * factor + g * (1 - factor)));
            }
          }
        }
        ctx.putImageData(imageData, 0, 0);
      } catch {
        setKeyingError(true);
      }
    };
    img.onerror = () => {
      if (!cancelled) setKeyingError(true);
    };
    img.src = sprite.src;

    return () => {
      cancelled = true;
    };
  }, [sprite, previewMode]);

  if (!sprite) return null;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(sprite.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const backdropClass =
    previewMode === 'keyed-checker'
      ? 'checker-bg'
      : previewMode === 'keyed-grass'
        ? 'grass-bg'
        : sprite.keyMode === 'black'
          ? 'bg-[#09090b]'
          : 'bg-[#f1f1ed]';

  const useCanvas = previewMode !== 'raw' && sprite.keyMode === 'magenta' && !keyingError;
  const useScreenBlend = previewMode !== 'raw' && sprite.keyMode === 'black';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={sprite.title}
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Interactive Preview Surface */}
        <div className={`relative flex min-h-[340px] flex-1 flex-col ${backdropClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-white/95 px-4 py-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#f1f1ed] p-1">
              {(
                [
                  { id: 'raw', label: 'Original' },
                  { id: 'keyed-checker', label: sprite.keyMode === 'black' ? 'Additive Grid' : 'Cutout Grid' },
                  { id: 'keyed-grass', label: 'On Grass' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPreviewMode(mode.id)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    previewMode === mode.id
                      ? 'bg-white text-[#161618] shadow-sm'
                      : 'text-[#626269] hover:text-[#161618]'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPixelated((p) => !p)}
                className={`whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  pixelated
                    ? 'border-[#161618] bg-[#161618] text-white'
                    : 'border-[#d4d4cf] bg-white text-[#4b4b52] hover:border-[#161618]'
                }`}
              >
                Pixel Crisp
              </button>
              <div className="flex items-center gap-1 rounded-lg bg-[#f1f1ed] p-1">
                {[1, 1.5, 2].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setZoom(level)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                      zoom === level
                        ? 'bg-white text-[#161618] shadow-sm'
                        : 'text-[#626269] hover:text-[#161618]'
                    }`}
                  >
                    {level}×
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto p-6">
            {useCanvas ? (
              <canvas
                ref={canvasRef}
                className={`max-h-[68vh] w-auto max-w-full transition-transform duration-150 ${pixelated ? 'pixelated' : ''}`}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              />
            ) : (
              <img
                src={sprite.src}
                alt={sprite.title}
                referrerPolicy="no-referrer"
                className={`max-h-[68vh] w-auto max-w-full transition-transform duration-150 ${
                  pixelated ? 'pixelated' : ''
                } ${useScreenBlend ? 'mix-blend-screen' : ''}`}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              />
            )}
          </div>
        </div>

        {/* Right: Details & Prompt */}
        <aside className="flex w-full flex-col border-t border-[#e4e4e0] bg-white lg:w-[360px] lg:border-t-0 lg:border-l">
          <div className="flex items-start justify-between gap-4 border-b border-[#e4e4e0] px-6 py-5">
            <div>
              <p className="text-xs font-medium text-[#626269]">
                {sprite.section} <span aria-hidden="true">·</span> {sprite.categoryLabel}
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161618]">
                {sprite.title}
              </h2>
              <p className="mt-1 text-sm text-[#626269]">{sprite.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e4e4e0] text-[#161618] transition-colors hover:bg-[#f4f4f0] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">
            <dl className="grid grid-cols-2 gap-y-3 border-b border-[#e4e4e0] pb-4 text-xs">
              <div>
                <dt className="text-[#626269]">Aspect Ratio</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-medium text-[#161618]">{sprite.aspectRatio}</dd>
              </div>
              <div>
                <dt className="text-[#626269]">Keying Method</dt>
                <dd className="mt-0.5 font-medium text-[#161618]">
                  {sprite.keyMode === 'magenta' ? 'Chroma #FF00FF' : 'Additive #000000'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#626269]">Saved File</dt>
                <dd className="mt-0.5 break-all font-mono text-[11px] text-[#161618]">{sprite.filename}</dd>
              </div>
            </dl>

            <div className="flex-1">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#161618]">Generation Prompt</span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy prompt'}
                </button>
              </div>
              <p className="max-h-60 overflow-y-auto rounded-lg bg-[#f7f7f5] p-3.5 text-xs leading-relaxed text-[#3f3f46]">
                {sprite.prompt}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-t border-[#e4e4e0] px-6 py-4">
            <a
              href={sprite.src}
              download={sprite.filename}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#161618] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2e]"
            >
              <Download className="h-4 w-4" />
              Download Image
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
