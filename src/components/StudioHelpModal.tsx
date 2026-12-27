import React, {useEffect} from 'react';
import {HelpCircle, Mic, MicOff, Square, Volume2, X} from 'lucide-react';
import {
  HELP_SHORTCUTS,
  HELP_TIPS,
  HelpTipItem,
  HelpVoiceGender,
  isSpeechSynthesisSupported,
  isVoiceRecognitionSupported,
  VOICE_COMMAND_EXAMPLES,
} from '../utils/voiceHelp';

export type HelpSpeechTarget =
  | 'guide'
  | 'shortcuts'
  | HelpTipItem['id']
  | null;

interface StudioHelpModalProps {
  open: boolean;
  voiceGender: HelpVoiceGender;
  isSpeaking: boolean;
  activeSpeechTarget: HelpSpeechTarget;
  isListening: boolean;
  voiceStatus: string | null;
  onChangeVoiceGender: (gender: HelpVoiceGender) => void;
  onSpeakTarget: (target: Exclude<HelpSpeechTarget, null>) => void;
  onStopSpeech: () => void;
  onToggleListen: () => void;
  onOpenExportHelp?: () => void;
  onClose: () => void;
}

export const StudioHelpModal: React.FC<StudioHelpModalProps> = ({
  open,
  voiceGender,
  isSpeaking,
  activeSpeechTarget,
  isListening,
  voiceStatus,
  onChangeVoiceGender,
  onSpeakTarget,
  onStopSpeech,
  onToggleListen,
  onOpenExportHelp,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const speechReady = isSpeechSynthesisSupported();
  const micReady = isVoiceRecognitionSupported();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-help-title"
        className="w-full max-w-2xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(30,22,10,0.38)] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <div>
            <h2
              id="studio-help-title"
              className="font-display text-lg font-bold text-[#1F1B16]"
            >
              Studio Guide & Shortcuts
            </h2>
            <p className="text-xs text-[#6B5F4E]">
              Keyboard controls, studio tips, and female / male voice help
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio guide"
            className="p-1.5 rounded-lg text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Voice Help Bar (Female & Male Narration + Voice Commands) */}
        <div className="px-5 py-3 border-b border-[#EAE1D0] bg-[#FAF6EC] flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#3D352A] whitespace-nowrap">
                Help Voice
              </span>
              <div
                role="group"
                aria-label="Help narrator voice gender"
                className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#EAE2D3] border border-[#D4C9B4]"
              >
                {(
                  [
                    {id: 'female', label: 'Female Voice'},
                    {id: 'male', label: 'Male Voice'},
                  ] as const
                ).map((opt) => {
                  const active = voiceGender === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeVoiceGender(opt.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#007A33] text-white shadow-2xs'
                          : 'text-[#4A4033] hover:text-[#1F1B16]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {speechReady && (
                <>
                  <button
                    type="button"
                    onClick={() => onSpeakTarget('guide')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isSpeaking && activeSpeechTarget === 'guide'
                        ? 'bg-[#007A33] text-white shadow-2xs'
                        : 'bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#2E271E]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Read Guide</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSpeakTarget('shortcuts')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isSpeaking && activeSpeechTarget === 'shortcuts'
                        ? 'bg-[#007A33] text-white shadow-2xs'
                        : 'bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#2E271E]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Read Shortcuts</span>
                  </button>

                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={onStopSpeech}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#9A3412] hover:bg-[#7C2D12] text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>Stop</span>
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={onToggleListen}
                aria-pressed={isListening}
                title={
                  micReady
                    ? 'Speak a voice command such as "Read shortcuts", "Female voice", or "Male voice"'
                    : 'Voice recognition unavailable in this browser'
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isListening
                    ? 'bg-[#B91C1C] text-white shadow-xs'
                    : 'bg-[#007A33] hover:bg-[#006329] text-white shadow-2xs'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    <span>Listening...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    <span>Voice Command</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {voiceStatus && (
            <p className="text-[11px] font-medium text-[#00662A]">
              {voiceStatus}
            </p>
          )}
        </div>

        <div className="p-5 space-y-5 max-h-[68vh] overflow-y-auto">
          <div>
            <h3 className="text-xs font-bold text-[#3D352A] mb-2">
              Keyboard Shortcuts
            </h3>
            <div className="divide-y divide-[#EAE1D0] border border-[#E5DCCB] rounded-xl bg-[#FAF6EC]">
              {HELP_SHORTCUTS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                >
                  <span className="text-[#2E271E] font-medium">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k, idx) => (
                      <React.Fragment key={k}>
                        {idx > 0 && (
                          <span className="text-[#8C7D67] text-[10px]">/</span>
                        )}
                        <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#D4C9B4] font-mono text-[11px] font-semibold text-[#1F1B16]">
                          {k}
                        </kbd>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-[#3D352A] mb-2">
              Studio Tips
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HELP_TIPS.map((tip) => {
                const speakingThis =
                  isSpeaking && activeSpeechTarget === tip.id;
                return (
                  <div
                    key={tip.id}
                    className={`p-3 rounded-xl border transition-colors ${
                      speakingThis
                        ? 'border-[#007A33] bg-[#F2F9F4]'
                        : 'border-[#E5DCCB] bg-[#FAF6EC]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-xs font-bold text-[#1F1B16]">
                        {tip.title}
                      </h4>
                      {speechReady && (
                        <button
                          type="button"
                          onClick={() =>
                            speakingThis ? onStopSpeech() : onSpeakTarget(tip.id)
                          }
                          aria-label={
                            speakingThis
                              ? `Stop reading ${tip.title}`
                              : `Listen to ${tip.title} in ${voiceGender} voice`
                          }
                          title={
                            speakingThis
                              ? 'Stop reading'
                              : `Read aloud (${voiceGender} voice)`
                          }
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                            speakingThis
                              ? 'bg-[#007A33] text-white'
                              : 'text-[#007A33] hover:bg-[#007A33]/12'
                          }`}
                        >
                          {speakingThis ? (
                            <>
                              <Square className="w-2.5 h-2.5 fill-current" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#5C5141]">
                      {tip.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-[#3D352A] mb-2">
              Spoken Voice Commands
            </h3>
            <div className="divide-y divide-[#EAE1D0] border border-[#E5DCCB] rounded-xl bg-[#FAF6EC]">
              {VOICE_COMMAND_EXAMPLES.map((cmd) => (
                <div
                  key={cmd.phrase}
                  className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                >
                  <span className="font-mono text-[11px] font-semibold text-[#1F1B16]">
                    "{cmd.phrase}"
                  </span>
                  <span className="text-[11px] text-[#5C5141] text-right">
                    {cmd.effect}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6] flex flex-wrap items-center justify-between gap-2">
          {onOpenExportHelp ? (
            <button
              type="button"
              onClick={onOpenExportHelp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#007A33] bg-[#007A33]/10 hover:bg-[#007A33]/18 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Export Help &amp; Instructions...</span>
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
