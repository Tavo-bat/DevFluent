import type { AccentPreference, SpeechSpeed } from '../types';

export interface DetectedEnglishVoicesInfo {
  supported: boolean;
  totalEnglishVoices: number;
  usVoiceName: string | null;
  gbVoiceName: string | null;
  fallbackVoiceName: string | null;
}

const voiceSubscribers = new Set<() => void>();
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let activeSpeakRequestId = 0;

function normalizeLangTag(lang: string | undefined): string {
  return (lang || '').trim().toLowerCase().replace(/_/g, '-');
}

function refreshCachedVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  const next = window.speechSynthesis.getVoices();
  if (next.length > 0) {
    cachedVoices = next;
  }
  return cachedVoices;
}

function ensureVoicesListener(): void {
  if (!isSpeechSynthesisSupported() || voicesListenerAttached) return;
  voicesListenerAttached = true;

  const handleVoicesChanged = () => {
    refreshCachedVoices();
    voiceSubscribers.forEach((cb) => cb());
  };

  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
  } else {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }

  refreshCachedVoices();
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function subscribeVoicesChanged(listener: () => void): () => void {
  ensureVoicesListener();
  voiceSubscribers.add(listener);
  return () => {
    voiceSubscribers.delete(listener);
  };
}

function scoreEnglishVoice(voice: SpeechSynthesisVoice, targetAccent: AccentPreference): number {
  const lang = normalizeLangTag(voice.lang);
  if (!lang.startsWith('en')) return -1000;

  const target = normalizeLangTag(targetAccent);
  const name = (voice.name || '').toLowerCase();
  let score = 0;

  // Exact accent match is top priority
  if (lang === target || lang.startsWith(`${target}-`)) {
    score += 120;
  } else if (lang === 'en-us' || lang === 'en-gb') {
    score += 40;
  } else {
    score += 20;
  }

  // Prefer natural, neural, enhanced, and well-known mobile/desktop voices
  if (/natural|neural|enhanced|premium|online|wavenet|studio/i.test(name)) {
    score += 55;
  }
  if (/google us english|google uk english/i.test(name)) {
    score += 50;
  }
  if (
    /\b(samantha|daniel|karen|serena|martha|ava|allison|alex|siri|aria|jenny|guy|libby|ryan|sonia|moira|tessa|oliver)\b/i.test(
      name
    )
  ) {
    score += 42;
  }
  if (/microsoft|apple|google|samsung/i.test(name)) {
    score += 12;
  }

  // Prefer local service slightly when scores tie (low latency on mobile)
  if (voice.localService) {
    score += 8;
  }
  if (voice.default) {
    score += 4;
  }

  // Penalize robotic or novelty voices
  if (
    /espeak|compact|novelty|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|organ|trinoids|whisper|zarvox|fred|junior|kathy|ralph|superstar|wobble|jester/i.test(
      name
    )
  ) {
    score -= 100;
  }

  return score;
}

function pickBestVoiceForAccent(
  voices: SpeechSynthesisVoice[],
  accent: AccentPreference,
  exactOnly = false
): SpeechSynthesisVoice | undefined {
  const target = normalizeLangTag(accent);
  const candidates = voices.filter((v) => {
    const lang = normalizeLangTag(v.lang);
    if (!lang.startsWith('en')) return false;
    if (exactOnly) {
      return lang === target || lang.startsWith(`${target}-`);
    }
    return true;
  });

  if (candidates.length === 0) return undefined;

  let best = candidates[0];
  let bestScore = scoreEnglishVoice(best, accent);
  for (let i = 1; i < candidates.length; i++) {
    const candidateScore = scoreEnglishVoice(candidates[i], accent);
    if (candidateScore > bestScore) {
      best = candidates[i];
      bestScore = candidateScore;
    }
  }
  return best;
}

function selectEnglishVoice(accent: AccentPreference): SpeechSynthesisVoice | undefined {
  ensureVoicesListener();
  const voices = refreshCachedVoices();
  if (voices.length === 0) return undefined;

  // Prefer exact accent match first; if unavailable on this device, silently fall back to best English voice
  return (
    pickBestVoiceForAccent(voices, accent, true) ||
    pickBestVoiceForAccent(voices, accent, false)
  );
}

function waitForVoicesBrief(timeoutMs = 260): Promise<SpeechSynthesisVoice[]> {
  ensureVoicesListener();
  const immediate = refreshCachedVoices();
  if (immediate.length > 0) {
    return Promise.resolve(immediate);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      unsubscribe();
      resolve(refreshCachedVoices());
    };

    const unsubscribe = subscribeVoicesChanged(() => {
      if (refreshCachedVoices().length > 0) {
        finish();
      }
    });

    const timer = window.setTimeout(finish, timeoutMs);
  });
}

export function getDetectedEnglishVoicesInfo(): DetectedEnglishVoicesInfo {
  if (!isSpeechSynthesisSupported()) {
    return {
      supported: false,
      totalEnglishVoices: 0,
      usVoiceName: null,
      gbVoiceName: null,
      fallbackVoiceName: null,
    };
  }

  ensureVoicesListener();
  const voices = refreshCachedVoices();
  const englishVoices = voices.filter((v) => normalizeLangTag(v.lang).startsWith('en'));
  const usVoice = pickBestVoiceForAccent(englishVoices, 'en-US', true);
  const gbVoice = pickBestVoiceForAccent(englishVoices, 'en-GB', true);
  const fallbackVoice = pickBestVoiceForAccent(englishVoices, 'en-US', false);

  return {
    supported: true,
    totalEnglishVoices: englishVoices.length,
    usVoiceName: usVoice?.name || null,
    gbVoiceName: gbVoice?.name || null,
    fallbackVoiceName: fallbackVoice?.name || null,
  };
}

export function stopSpeaking(): void {
  activeSpeakRequestId += 1;
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeaking(): void {
  if (
    isSpeechSynthesisSupported() &&
    window.speechSynthesis.speaking &&
    !window.speechSynthesis.paused
  ) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (isSpeechSynthesisSupported() && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

function configureUtteranceVoice(
  utterance: SpeechSynthesisUtterance,
  accent: AccentPreference
): void {
  const voice = selectEnglishVoice(accent);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || accent;
  } else {
    utterance.lang = accent;
  }
}

export function speakEnglish(
  text: string | undefined | null,
  accent: AccentPreference = 'en-US',
  speed: SpeechSpeed = 'normal',
  onEnd?: () => void
): void {
  if (!isSpeechSynthesisSupported() || typeof text !== 'string' || !text.trim()) {
    onEnd?.();
    return;
  }

  const requestId = ++activeSpeakRequestId;
  const cleanText = text.trim();
  window.speechSynthesis.cancel();

  const dispatchSpeak = () => {
    if (requestId !== activeSpeakRequestId) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = speed === 'slow' ? 0.75 : 1.0;
    utterance.pitch = 1.0;
    configureUtteranceVoice(utterance, accent);

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
  };

  if (refreshCachedVoices().length > 0) {
    dispatchSpeak();
  } else {
    void waitForVoicesBrief().then(dispatchSpeak);
  }
}

export function speakListeningClip(
  text: string | undefined | null,
  accent: AccentPreference = 'en-US',
  speed: SpeechSpeed = 'normal',
  callbacks?: {
    onStart?: () => void;
    onProgress?: (ratio: number) => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  if (!isSpeechSynthesisSupported() || typeof text !== 'string' || !text.trim()) {
    callbacks?.onEnd?.();
    return;
  }

  const requestId = ++activeSpeakRequestId;
  const cleanText = text.trim();
  window.speechSynthesis.cancel();

  const dispatchClip = () => {
    if (requestId !== activeSpeakRequestId) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = speed === 'slow' ? 0.75 : 1.0;
    utterance.pitch = 1.0;
    configureUtteranceVoice(utterance, accent);

    utterance.onstart = () => {
      callbacks?.onStart?.();
    };

    utterance.onboundary = (event) => {
      if (typeof event.charIndex === 'number' && cleanText.length > 0) {
        const ratio = Math.min(
          1,
          Math.max(0, (event.charIndex + (event.charLength || 0)) / cleanText.length)
        );
        callbacks?.onProgress?.(ratio);
      }
    };

    utterance.onend = () => {
      callbacks?.onProgress?.(1);
      callbacks?.onEnd?.();
    };

    utterance.onerror = (event) => {
      // 'canceled' / 'interrupted' are expected when user stops or replays
      if (event.error === 'canceled' || event.error === 'interrupted') {
        return;
      }
      callbacks?.onError?.();
    };

    window.speechSynthesis.speak(utterance);
  };

  if (refreshCachedVoices().length > 0) {
    dispatchClip();
  } else {
    void waitForVoicesBrief().then(dispatchClip);
  }
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function getSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return 'audio/webm';
}
