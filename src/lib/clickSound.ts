const CLICK_SOUND_URL =
  '/assets/aistudio/matthewvakaliuk73627-mouse-click-290204_075e17bd.mp3';

const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], [role="menuitem"], [role="tab"], summary, select, input[type="checkbox"], input[type="radio"]';

let audioCtx: AudioContext | null = null;
let decodedBuffer: AudioBuffer | null = null;
let loadingPromise: Promise<void> | null = null;
let lastPlayedAt = 0;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Browser may keep suspended until next gesture
    });
  }
  return audioCtx;
}

function preloadClickSound(): Promise<void> {
  if (decodedBuffer) return Promise.resolve();
  if (loadingPromise) return loadingPromise;

  const ctx = ensureAudioContext();
  if (!ctx) return Promise.resolve();

  loadingPromise = fetch(CLICK_SOUND_URL)
    .then((res) => {
      if (!res.ok) throw new Error('Audio fetch failed');
      return res.arrayBuffer();
    })
    .then((arrayBuffer) => ctx.decodeAudioData(arrayBuffer))
    .then((buffer) => {
      decodedBuffer = buffer;
    })
    .catch(() => {
      loadingPromise = null;
    });

  return loadingPromise;
}

function playFallbackAudio(): void {
  try {
    const audio = new Audio(CLICK_SOUND_URL);
    audio.volume = 0.85;
    audio.play().catch(() => {
      // Ignore autoplay blocks
    });
  } catch {
    // Ignore errors
  }
}

export function playClickSound(): void {
  const now = Date.now();
  if (now - lastPlayedAt < 35) return;
  lastPlayedAt = now;

  const ctx = ensureAudioContext();
  if (ctx && decodedBuffer) {
    try {
      const source = ctx.createBufferSource();
      source.buffer = decodedBuffer;
      const gain = ctx.createGain();
      gain.gain.value = 0.85;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    } catch {
      // Fall back to HTMLAudioElement
    }
  }

  playFallbackAudio();
  void preloadClickSound();
}

export function installGlobalClickSound(): () => void {
  if (typeof window === 'undefined') return () => {};

  const handlePointerDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const interactive = target.closest(INTERACTIVE_SELECTOR) as
      | (HTMLElement & { disabled?: boolean })
      | null;
    if (!interactive) return;
    if (
      interactive.disabled ||
      interactive.getAttribute('aria-disabled') === 'true'
    ) {
      return;
    }

    playClickSound();
  };

  // Preload buffer on mount (or unlock cleanly on first gesture)
  void preloadClickSound();

  document.addEventListener('pointerdown', handlePointerDown, {
    capture: true,
    passive: true,
  });

  return () => {
    document.removeEventListener('pointerdown', handlePointerDown, {
      capture: true,
    });
  };
}
