import {ALL_BUILT_IN_CRAYONS, CRAYON_COLLECTIONS} from '../data/crayons64';

export type HelpVoiceGender = 'female' | 'male';

export interface HelpShortcutItem {
  keys: string[];
  label: string;
}

export interface HelpTipItem {
  id: 'crayons' | 'paper' | 'stencils' | 'animation' | 'export';
  title: string;
  body: string;
}

export const HELP_SHORTCUTS: HelpShortcutItem[] = [
  {keys: ['Ctrl / Cmd', 'Z'], label: 'Undo last wax stroke or stamp'},
  {keys: ['Ctrl / Cmd', 'Shift', 'Z'], label: 'Redo undone stroke'},
  {keys: ['1', '2', '3'], label: 'Switch tip: Sharp / Classic / Side'},
  {keys: ['[', ']'], label: 'Decrease or increase crayon stick size'},
  {keys: [',', '.'], label: 'Jump to previous or next flipbook cel'},
  {keys: ['Space'], label: 'Play or pause flipbook animation'},
  {keys: ['?'], label: 'Open this studio guide & shortcuts'},
];

export const HELP_TIPS: HelpTipItem[] = [
  {
    id: 'crayons',
    title: `${ALL_BUILT_IN_CRAYONS.length} Crayons & Custom Blends`,
    body: `Switch between ${CRAYON_COLLECTIONS.length} themed crayon boxes from Classic and Brights to Meadow, Sunset, Frost, Citrus, Neon, Silk, Ceramic, and Chromatic Wheel, pin favorites above the canvas, or mix custom wax sticks in the lower tray.`,
  },
  {
    id: 'paper',
    title: 'Textured Paper & 3D Relief',
    body: 'Toggle 3D Relief for raking bump lighting over paper tooth, and vary hand pressure from 1% ghost grain up to 800% titan burnishing.',
  },
  {
    id: 'stencils',
    title: 'Stencils & Wax Stamps',
    body: 'Open Stencils & Stamps to trace cutout outlines, clip freehand strokes inside a stencil, or stamp 40 shapes including multi-point stars directly onto paper.',
  },
  {
    id: 'animation',
    title: 'Flipbook Cels & Time-Lapse Exports',
    body: 'Add cels in the bottom timeline for frame-by-frame animation, or draw on a single cel for a stroke-by-stroke time-lapse replay video.',
  },
  {
    id: 'export',
    title: 'Export Formats, Codecs & Audio',
    body: 'Export 11 image formats up to 5760 pixels with optional transparent paper, 10 video and animation formats including MP4 H.265, QuickTime MOV, Xbox 360 WMV, and AVI, desktop screensavers, or MP3, WAV, and AIFF sound recordings.',
  },
];

export const VOICE_COMMAND_EXAMPLES: {phrase: string; effect: string}[] = [
  {phrase: 'Read help / Studio guide', effect: 'Speaks full overview aloud'},
  {phrase: 'Read shortcuts', effect: 'Speaks keyboard shortcuts'},
  {
    phrase: 'Read crayons / paper / stencils / animation / export',
    effect: 'Speaks matching topic',
  },
  {phrase: 'Female voice / Male voice', effect: 'Switches narrator voice'},
  {phrase: 'Stop / Close help', effect: 'Stops speech or closes dialog'},
];

const FEMALE_VOICE_HINTS = [
  'female',
  'samantha',
  'victoria',
  'karen',
  'zira',
  'hazel',
  'susan',
  'tessa',
  'moira',
  'aria',
  'jenny',
  'emma',
  'sonia',
  'libby',
  'fiona',
  'serena',
  'allison',
  'ava',
  'kathy',
  'google us english',
  'google uk english female',
];

const MALE_VOICE_HINTS = [
  'male',
  'alex',
  'daniel',
  'david',
  'mark',
  'george',
  'ryan',
  'guy',
  'christopher',
  'fred',
  'aaron',
  'arthur',
  'oliver',
  'thomas',
  'james',
  'richard',
  'google uk english male',
];

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
    length: number;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isVoiceRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function selectVoiceForGender(
  gender: HelpVoiceGender
): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('en')
  );
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  const primaryHints =
    gender === 'female' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;
  const oppositeHints =
    gender === 'female' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lower = v.name.toLowerCase();
    let score = v.lang.toLowerCase().startsWith('en-us') ? 2 : 0;
    for (let i = 0; i < primaryHints.length; i++) {
      if (lower.includes(primaryHints[i])) {
        score += 20 - Math.min(10, i * 0.4);
        break;
      }
    }
    for (const opp of oppositeHints) {
      if (lower.includes(opp)) {
        score -= 18;
        break;
      }
    }
    return score;
  };

  let best = pool[0];
  let bestScore = scoreVoice(best);
  for (let i = 1; i < pool.length; i++) {
    const s = scoreVoice(pool[i]);
    if (s > bestScore) {
      bestScore = s;
      best = pool[i];
    }
  }
  return best;
}

export function stopHelpSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synthesis cancel errors
  }
}

export function speakHelpText(
  text: string,
  gender: HelpVoiceGender,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
  }
): boolean {
  if (!isSpeechSynthesisSupported()) {
    callbacks?.onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const chosenVoice = selectVoiceForGender(gender);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = 'en-US';
    }
    // Distinct pitch and cadence so Female & Male help voices remain clearly distinguishable
    utterance.pitch = gender === 'female' ? 1.18 : 0.84;
    utterance.rate = gender === 'female' ? 1.0 : 0.97;
    utterance.volume = 0.95;

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => callbacks?.onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onEnd?.();
    return false;
  }
}

export function buildShortcutsSpeechText(): string {
  return (
    'Keyboard shortcuts for Crayon 64 Studio. ' +
    'Press Control or Command Z to undo, and Control Shift Z to redo. ' +
    'Press 1 for a sharp tip, 2 for a classic tip, or 3 for side shading. ' +
    'Press left or right bracket to adjust crayon stick size. ' +
    'Press comma or period to move between flipbook cels, Space to play or pause animation, and question mark to open this guide.'
  );
}

export function buildFullGuideSpeechText(): string {
  const tipsText = HELP_TIPS.map((t) => `${t.title}. ${t.body}`).join(' ');
  return `Welcome to Crayon 64 Studio help. ${tipsText} ${buildShortcutsSpeechText()}`;
}

export type ParsedHelpVoiceCommand =
  | {type: 'open_help'}
  | {type: 'close_help'}
  | {type: 'open_about'}
  | {type: 'speak_guide'}
  | {type: 'speak_shortcuts'}
  | {type: 'speak_tip'; tipId: HelpTipItem['id']}
  | {type: 'set_gender'; gender: HelpVoiceGender}
  | {type: 'stop_speech'}
  | {type: 'unknown'; transcript: string};

export function parseHelpVoiceCommand(
  rawTranscript: string
): ParsedHelpVoiceCommand {
  const q = rawTranscript.toLowerCase().trim();
  if (!q) return {type: 'unknown', transcript: rawTranscript};

  if (
    /\b(stop|quiet|silence|mute|shut up|pause voice|cancel)\b/.test(q)
  ) {
    return {type: 'stop_speech'};
  }
  if (/\b(close|exit|dismiss|hide)\b/.test(q) && /\b(help|guide|about|dialog)\b/.test(q)) {
    return {type: 'close_help'};
  }
  if (/\b(close help|exit help)\b/.test(q) || q === 'close') {
    return {type: 'close_help'};
  }
  if (/\b(female|woman|girl)\b/.test(q)) {
    return {type: 'set_gender', gender: 'female'};
  }
  if (/\b(male|man|boy)\b/.test(q)) {
    return {type: 'set_gender', gender: 'male'};
  }
  if (/\b(about)\b/.test(q)) {
    return {type: 'open_about'};
  }
  if (/\b(shortcut|shortcuts|keys|keyboard|hotkey|hotkeys)\b/.test(q)) {
    return {type: 'speak_shortcuts'};
  }
  if (/\b(crayon|crayons|color|colors|skin tone|palette|favorite)\b/.test(q)) {
    return {type: 'speak_tip', tipId: 'crayons'};
  }
  if (/\b(paper|relief|bump|texture|pressure)\b/.test(q)) {
    return {type: 'speak_tip', tipId: 'paper'};
  }
  if (/\b(stencil|stencils|stamp|stamps|star|stars)\b/.test(q)) {
    return {type: 'speak_tip', tipId: 'stencils'};
  }
  if (
    /\b(export|exporting|download|save|format|formats|wmv|mov|hevc|h\.265|avi|mp3|wav|aiff|screensaver|xbox)\b/.test(
      q
    )
  ) {
    return {type: 'speak_tip', tipId: 'export'};
  }
  if (/\b(animate|animation|flipbook|cel|cels|video|gif|mp4)\b/.test(q)) {
    return {type: 'speak_tip', tipId: 'animation'};
  }
  if (/\b(read|speak|guide|explain|tutorial|help)\b/.test(q)) {
    if (/\b(open|show)\b/.test(q) && !/\b(read|speak)\b/.test(q)) {
      return {type: 'open_help'};
    }
    return {type: 'speak_guide'};
  }

  return {type: 'unknown', transcript: rawTranscript};
}

export function startSingleVoiceCommandListener(callbacks: {
  onResult: (transcript: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError(
      'Voice microphone input is not supported in this browser. Use the Female/Male voice buttons instead.'
    );
    callbacks.onEnd();
    return null;
  }

  try {
    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    let gotResult = false;

    recognition.onresult = (event) => {
      gotResult = true;
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      callbacks.onResult(transcript);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        callbacks.onError('Microphone access was denied.');
      } else if (event.error === 'no-speech') {
        callbacks.onError('No speech detected. Try saying "Read shortcuts".');
      } else if (event.error !== 'aborted') {
        callbacks.onError(`Voice recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      if (!gotResult) {
        callbacks.onEnd();
      } else {
        callbacks.onEnd();
      }
    };

    recognition.start();
    return () => {
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors
      }
    };
  } catch {
    callbacks.onError('Unable to start microphone listener.');
    callbacks.onEnd();
    return null;
  }
}
