import { useEffect, useRef, useState } from 'react';

interface LayerConfig {
  id: string;
  label: string;
  src: string;
  keyMagenta: boolean;
  speed: number;
}

const LAYERS: LayerConfig[] = [
  {
    id: 'l0',
    label: 'L0 Sky',
    src: '/src/assets/images/title_l0_sky_sunrise_1797716558237.jpg',
    keyMagenta: false,
    speed: 0.05,
  },
  {
    id: 'l2',
    label: 'L2 Islands',
    src: '/src/assets/images/title_l2_floating_islands_1797716555453.jpg',
    keyMagenta: true,
    speed: 0.16,
  },
  {
    id: 'l4',
    label: 'L4 Far Hills',
    src: '/src/assets/images/title_l4_far_hills_1797716560212.jpg',
    keyMagenta: true,
    speed: 0.34,
  },
  {
    id: 'l6',
    label: 'L6 Blossom Hills',
    src: '/src/assets/images/title_l6_mid_hills_blossom_1797716561360.jpg',
    keyMagenta: true,
    speed: 0.62,
  },
  {
    id: 'l7',
    label: 'L7 Foreground',
    src: '/src/assets/images/title_l7_foreground_heroes_1797716560811.jpg',
    keyMagenta: true,
    speed: 1,
  },
];

function keyOutMagenta(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return c;
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const dist = Math.hypot(r - 255, g, b - 255);
    if (dist < 100) {
      d[i + 3] = 0;
    } else if (dist < 165) {
      const f = (dist - 100) / 65;
      d[i + 3] = Math.round(d[i + 3] * f);
      if (r > g + 25 && b > g + 25) {
        d[i] = Math.min(r, Math.round(r * f + g * (1 - f)));
        d[i + 2] = Math.min(b, Math.round(b * f + g * (1 - f)));
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

export function TitleParallaxPreview() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>({
    l0: true,
    l2: true,
    l4: true,
    l6: true,
    l7: true,
  });
  const [ready, setReady] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const processedRef = useRef<Record<string, HTMLCanvasElement | HTMLImageElement>>({});

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      LAYERS.map(
        (layer) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              if (!cancelled) {
                processedRef.current[layer.id] = layer.keyMagenta
                  ? keyOutMagenta(img)
                  : img;
              }
              resolve();
            };
            img.onerror = () => resolve();
            img.src = layer.src;
          })
      )
    ).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    for (const layer of LAYERS) {
      if (!visible[layer.id]) continue;
      const source = processedRef.current[layer.id];
      if (!source) continue;
      // Draw slightly oversized horizontally so parallax shift never reveals gaps
      const overscan = 48;
      const shift = offsetX * layer.speed;
      ctx.drawImage(source, -overscan + shift, 0, w + overscan * 2, h);
    }
  }, [ready, visible, offsetX]);

  const toggleLayer = (id: string) => {
    setVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="title-preview" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              Section 14 <span aria-hidden="true">·</span> Live Chroma-Key Composite
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Title Screen Parallax Preview
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52525b]">
              Move your cursor across the frame to shift the layers in depth, or toggle individual
              layers below to inspect how the magenta backgrounds key out cleanly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#edede8] p-1">
            {LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => toggleLayer(layer.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  visible[layer.id]
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#71717a] hover:text-[#161618]'
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="relative mt-8 overflow-hidden rounded-2xl border border-[#e4e4e0] bg-[#dbeafe]"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const norm = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            setOffsetX(-norm * 36);
          }}
          onMouseLeave={() => setOffsetX(0)}
        >
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="pixelated block aspect-video w-full"
          />
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#f1f1ed] text-sm text-[#626269]">
              Compositing title screen layers...
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
