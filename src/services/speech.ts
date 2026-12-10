import type { AccentPreference, SpeechSpeed } from '../types';

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeaking(): void {
  if (isSpeechSynthesisSupported() && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (isSpeechSynthesisSupported() && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

function selectEnglishVoice(accent: AccentPreference): SpeechSynthesisVoice | undefined {
  if (!isSpeechSynthesisSupported()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return undefined;
  return (
    voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase() && v.localService) ||
    voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en'))
  );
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

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = speed === 'slow' ? 0.75 : 1.0;
  utterance.pitch = 1.0;

  const voice = selectEnglishVoice(accent);
  if (voice) {
    utterance.voice = voice;
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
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

  const cleanText = text.trim();
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = accent;
  utterance.rate = speed === 'slow' ? 0.75 : 1.0;
  utterance.pitch = 1.0;

  const voice = selectEnglishVoice(accent);
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onstart = () => {
    callbacks?.onStart?.();
  };

  utterance.onboundary = (event) => {
    if (typeof event.charIndex === 'number' && cleanText.length > 0) {
      const ratio = Math.min(1, Math.max(0, (event.charIndex + (event.charLength || 0)) / cleanText.length));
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
