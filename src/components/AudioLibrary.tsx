import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Pause, Play, Search, Volume2, VolumeX } from 'lucide-react';
import {
  AUDIO_ASSETS,
  AUDIO_CATEGORIES,
  AUDIO_COVER_URL,
  type AudioAsset,
  type AudioCategory,
  formatBytes,
} from '../data/assets';
import {
  SYNTH_TRACKS,
  SynthPreviewPlayer,
  downloadSynthTrackWav,
  type SynthTrack,
  type SynthTrackId,
} from '../utils/synthAudio';

interface AudioLibraryProps {
  externalTriggerId: string | null;
  onExternalTriggerHandled: () => void;
}

export function AudioLibrary({
  externalTriggerId,
  onExternalTriggerHandled,
}: AudioLibraryProps) {
  const [category, setCategory] = useState<AudioCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [synthActiveId, setSynthActiveId] = useState<SynthTrackId | null>(null);
  const [synthLoadingId, setSynthLoadingId] = useState<SynthTrackId | null>(null);
  const [synthDownloadingId, setSynthDownloadingId] = useState<SynthTrackId | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthPlayerRef = useRef<SynthPreviewPlayer | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIO_ASSETS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.filename.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const activeAsset: AudioAsset | null = useMemo(
    () => AUDIO_ASSETS.find((a) => a.id === activeId) ?? null,
    [activeId]
  );

  useEffect(() => {
    const el = audioRef.current;
    if (el) el.volume = muted ? 0 : volume;
    synthPlayerRef.current?.setVolume(muted ? 0 : volume);
  }, [volume, muted]);

  useEffect(() => {
    return () => {
      synthPlayerRef.current?.stop();
    };
  }, []);

  const toggleSynthTrack = async (track: SynthTrack) => {
    if (!synthPlayerRef.current) {
      synthPlayerRef.current = new SynthPreviewPlayer();
    }
    if (synthActiveId === track.id) {
      synthPlayerRef.current.stop();
      setSynthActiveId(null);
      return;
    }
    // Pause file player when starting synth loop
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    setSynthLoadingId(track.id);
    try {
      await synthPlayerRef.current.play(track, muted ? 0 : volume);
      setSynthActiveId(track.id);
    } catch {
      setSynthActiveId(null);
    } finally {
      setSynthLoadingId(null);
    }
  };

  const handleDownloadSynth = async (track: SynthTrack) => {
    if (synthDownloadingId) return;
    setSynthDownloadingId(track.id);
    try {
      await downloadSynthTrackWav(track);
    } finally {
      setSynthDownloadingId(null);
    }
  };

  const playAsset = (asset: AudioAsset) => {
    const el = audioRef.current;
    if (!el) return;

    if (synthActiveId) {
      synthPlayerRef.current?.stop();
      setSynthActiveId(null);
    }

    if (activeId === asset.id && isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    if (activeId !== asset.id) {
      el.src = asset.url;
      el.currentTime = 0;
      setActiveId(asset.id);
      setCurrentTime(0);
      setDuration(0);
    }

    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  useEffect(() => {
    if (!externalTriggerId) return;
    const target = AUDIO_ASSETS.find((a) => a.id === externalTriggerId) ?? AUDIO_ASSETS[0];
    if (target) {
      playAsset(target);
    }
    onExternalTriggerHandled();
  }, [externalTriggerId]);

  const totalBytes = useMemo(
    () => AUDIO_ASSETS.reduce((acc, a) => acc + a.bytes, 0),
    []
  );

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <section id="audio" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-24">
      <audio
        ref={audioRef}
        preload="none"
        loop={Boolean(activeAsset?.loop)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          if (!activeAsset?.loop) setIsPlaying(false);
        }}
      />

      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        {/* Pack Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-5">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#e4e4e0] bg-[#e9e9e5]">
              {!coverFailed ? (
                <img
                  src={AUDIO_COVER_URL}
                  alt="RPG Essentials audio pack cover"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setCoverFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#626269]">
                  SFX
                </div>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-[#626269]">
                RPG_Essentials_Free.zip <span aria-hidden="true">·</span> Extracted &amp; Decrypted
              </p>
              <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
                Audio &amp; BGM Library
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52525b]">
                1 seamless Town BGM loop MP3 + 48 uncompressed WAV sound effects ready for playback and export ({formatBytes(totalBytes)} total).
              </p>
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sound effects..."
              aria-label="Search sound effects"
              className="w-full rounded-lg border border-[#d4d4cf] bg-white py-2.5 pr-3 pl-9 text-sm text-[#161618] placeholder:text-[#71717a] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
            />
          </div>
        </div>

        {/* Procedural Web Audio Synth BGM & Ambience Placeholders */}
        <div className="mt-8 rounded-2xl border border-[#e4e4e0] bg-white p-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#161618]">
                Procedural Synth BGM &amp; Weather Ambience (Web Audio API)
              </h3>
              <p className="text-xs text-[#626269]">
                Temporary zero-external-asset loops for Title, Dungeon, Boss Vharnox, Romance Night, Rain, Wind &amp; Forest Night — play live or export as 44.1 kHz WAV.
              </p>
            </div>
            <span className="shrink-0 rounded-md bg-[#eff6ff] px-2 py-1 text-[11px] font-medium text-[#2563eb] w-fit">
              {SYNTH_TRACKS.length} Synth Loops
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {SYNTH_TRACKS.map((track) => {
              const active = synthActiveId === track.id;
              const loading = synthLoadingId === track.id;
              const downloading = synthDownloadingId === track.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                    active
                      ? 'border-[#2563eb] bg-[#f4f7ff]'
                      : 'border-[#e4e4e0] bg-[#fafaf7] hover:bg-white'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSynthTrack(track)}
                      aria-label={`${active ? 'Stop' : 'Play'} ${track.name}`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2563eb] bg-[#2563eb] text-white'
                          : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                      }`}
                    >
                      {loading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : active ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5 translate-x-0.5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#161618]">
                        {track.name}
                      </p>
                      <p className="truncate text-[11px] text-[#626269]">
                        {track.kind} <span aria-hidden="true">·</span> {track.durationSec}s loop <span aria-hidden="true">·</span> {track.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadSynth(track)}
                    disabled={Boolean(synthDownloadingId)}
                    title={`Export ${track.filename}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#d4d4cf] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#161618] hover:border-[#161618] disabled:opacity-50 cursor-pointer"
                  >
                    {downloading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Download className="h-3 w-3" />
                    )}
                    <span className="hidden sm:inline">WAV</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-1 rounded-xl bg-[#ededE8] p-1 w-fit max-w-full overflow-x-auto">
          {AUDIO_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                category === cat.id
                  ? 'bg-white text-[#161618] shadow-sm'
                  : 'text-[#52525b] hover:text-[#161618]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Active Player Bar */}
        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-[#e4e4e0] bg-white px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <button
              type="button"
              onClick={() => playAsset(activeAsset ?? filtered[0] ?? AUDIO_ASSETS[0])}
              aria-label={isPlaying ? 'Pause active sound' : 'Play active sound'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2563eb] text-white transition-colors hover:bg-[#1d4ed8] cursor-pointer"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#161618]">
                {activeAsset ? activeAsset.name : 'Select any sound effect to preview'}
              </p>
              <p className="truncate text-xs text-[#626269]">
                {activeAsset ? (
                  <>
                    {activeAsset.categoryLabel} <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono">{activeAsset.filename}</span>
                  </>
                ) : (
                  'Click Play on any track below'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-1 items-center gap-3 md:max-w-md">
            <span className="w-9 text-right font-mono text-[11px] tabular-nums text-[#626269]">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.01}
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              disabled={!activeAsset || duration <= 0}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = next;
                setCurrentTime(next);
              }}
              aria-label="Audio playback progress"
              className="h-1.5 flex-1 cursor-pointer accent-[#2563eb] disabled:opacity-40"
            />
            <span className="w-9 font-mono text-[11px] tabular-nums text-[#626269]">
              {formatTime(duration)}
            </span>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#52525b] hover:bg-[#f4f4f0] hover:text-[#161618] cursor-pointer"
            >
              {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setMuted(false);
                setVolume(Number(e.target.value));
              }}
              aria-label="Audio volume"
              className="hidden h-1.5 w-20 cursor-pointer accent-[#161618] sm:block"
            />
          </div>
        </div>

        {/* Clean Hairline Table of 48 WAVs */}
        <div className="mt-6 overflow-hidden rounded-xl border border-[#e4e4e0] bg-white">
          {filtered.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#626269]">
              No audio files matched “{query}”.
            </div>
          ) : (
            <div className="divide-y divide-[#efefe9]">
              {filtered.map((item) => {
                const isCurrent = activeId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[#fafaf7] sm:px-5 ${
                      isCurrent ? 'bg-[#f4f7ff]' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => playAsset(item)}
                        aria-label={`${isCurrent && isPlaying ? 'Pause' : 'Play'} ${item.name}`}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                          isCurrent && isPlaying
                            ? 'border-[#2563eb] bg-[#2563eb] text-white'
                            : 'border-[#d4d4cf] bg-white text-[#161618] hover:border-[#161618]'
                        }`}
                      >
                        {isCurrent && isPlaying ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5 translate-x-0.5" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#161618]">
                          {item.name}
                          {item.loop && (
                            <span className="ml-2 inline-block align-middle rounded bg-[#eff6ff] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#2563eb]">
                              Loop
                            </span>
                          )}
                        </p>
                        <p className="truncate text-xs text-[#626269]">
                          {item.categoryLabel} <span aria-hidden="true">·</span>{' '}
                          <span className="font-mono text-[11px]">{item.filename}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span className="hidden font-mono text-xs tabular-nums text-[#626269] sm:inline">
                        {formatBytes(item.bytes)}
                      </span>
                      <a
                        href={item.url}
                        download={item.filename}
                        aria-label={`Download ${item.filename}`}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#52525b] transition-colors hover:bg-[#efefe9] hover:text-[#161618]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Download</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
