import React, {useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  FileImage,
  Film,
  HelpCircle,
  Mic,
  Monitor,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {ExportFormat} from '../utils/exportFormats';

export type ExportHelpTabId =
  | 'quickstart'
  | 'images'
  | 'video'
  | 'audio_screensavers'
  | 'troubleshooting';

interface ExportHelpModalProps {
  open: boolean;
  initialTab?: ExportHelpTabId;
  onClose: () => void;
  onOpenExportSettings: (format?: ExportFormat) => void;
  onOpenSoundRecorder?: () => void;
}

interface FormatGuideEntry {
  id: ExportFormat;
  name: string;
  ext: string;
  category: 'images' | 'video' | 'screensaver';
  summary: string;
  bestFor: string;
  options: string;
  playbackNote: string;
}

const IMAGE_FORMAT_GUIDES: FormatGuideEntry[] = [
  {
    id: 'png',
    name: 'PNG Image',
    ext: '.png',
    category: 'images',
    summary: 'Lossless 24/32-bit artwork preserving every wax grain edge.',
    bestFor: 'Web sharing, editing, and transparent sticker cutouts',
    options:
      'Supports 0.25x-4x scales, Display presets, Custom px (64-5760), Color Paper Pad swap, and Transparent Paper (strokes only).',
    playbackNote: 'Opens universally in every browser, phone, and image editor.',
  },
  {
    id: 'jpg',
    name: 'JPEG Image',
    ext: '.jpg',
    category: 'images',
    summary: 'Compact compressed raster photo with adjustable quality.',
    bestFor: 'Fast email sharing and lightweight photo uploads',
    options:
      'JPEG Quality slider (60%-100%), resolution presets, Color Paper Pad swap, and loose wax crumbs toggle.',
    playbackNote:
      'Does not support transparency; always flattens onto the selected paper sheet.',
  },
  {
    id: 'webp',
    name: 'WebP Image',
    ext: '.webp',
    category: 'images',
    summary: 'Modern web raster combining small size with optional alpha.',
    bestFor: 'Websites, progressive apps, and crisp small downloads',
    options:
      'WebP Quality slider (60%-100%), Transparent Paper toggle, and all resolution/paper controls.',
    playbackNote:
      'Supported by all modern browsers and image viewers.',
  },
  {
    id: 'svg',
    name: 'SVG Document',
    ext: '.svg',
    category: 'images',
    summary: 'Self-contained SVG document wrapping your crisp raster artwork.',
    bestFor: 'Embedding in design apps, Inkscape, Illustrator, or web pages',
    options:
      'Supports Transparent Paper (strokes only) and custom output dimensions.',
    playbackNote:
      'Opens in any browser or vector layout tool with embedded bitmap fidelity.',
  },
  {
    id: 'pdf',
    name: 'Vector PDF (Print)',
    ext: '.pdf',
    category: 'images',
    summary:
      'Print-ready PDF 1.4 with physical page sizes, bleed/trim boxes, optional crop marks, and crisp vector stroke paths.',
    bestFor: 'Gallery prints, posters, frame prints, Illustrator, and print shops',
    options:
      'Choose Hybrid (300 DPI paper + vector strokes), Pure Vector (zero pixels), or 300 DPI Print Raster, plus Letter/Tabloid/A4/A3/A2/8x10/11x14/16x20/18x24 sizes, bleed, margins, and crop marks.',
    playbackNote:
      'Opens natively in Adobe Acrobat, Preview, Chrome, Illustrator, Inkscape, and Affinity.',
  },
  {
    id: 'tiff',
    name: 'TIFF Image',
    ext: '.tif',
    category: 'images',
    summary: 'Uncompressed 24-bit RGB Baseline TIFF for desktop publishing.',
    bestFor: 'Print shops, archival copies, and Photoshop/Affinity workflows',
    options:
      'Supports up to 4x scale (5760x3240 px), Display presets, and Color Paper Pad override.',
    playbackNote:
      'Opens natively in macOS Preview, Windows Photos, and pro editors.',
  },
  {
    id: 'bmp',
    name: 'Windows Bitmap',
    ext: '.bmp',
    category: 'images',
    summary: 'Uncompressed 24-bit bottom-up Windows DIB bitmap.',
    bestFor: 'Classic Windows Paint, retro software, and raw pixel pipelines',
    options:
      'All resolution presets, Color Paper Pad swap, and wax crumbs toggle.',
    playbackNote:
      'No compression artifacts; larger files at 3x or 4x print sizes.',
  },
  {
    id: 'tga',
    name: 'Truevision Targa',
    ext: '.tga',
    category: 'images',
    summary: 'Uncompressed Targa image in 24-bit RGB or 32-bit RGBA.',
    bestFor: 'Game engines, 3D textures, and compositing pipelines',
    options:
      'Enable Transparent Paper in Export Settings to write a 32-bit TGA with alpha channel.',
    playbackNote:
      'Opens in GIMP, Krita, Photoshop, Blender, and Unity/Unreal.',
  },
  {
    id: 'pict',
    name: 'Macintosh PICT',
    ext: '.pict',
    category: 'images',
    summary: 'Classic Macintosh QuickDraw PICT v2 with 32-bit PackBits RLE.',
    bestFor: 'System 7 / Mac OS 9 workflows and vintage emulators',
    options:
      'Automatically caps width to 4095 px to stay compatible with QuickDraw rowBytes limits.',
    playbackNote:
      'Opens in Basilisk II, SheepShaver, GraphicConverter, and classic Mac apps.',
  },
  {
    id: 'ico',
    name: 'Windows Icon',
    ext: '.ico',
    category: 'images',
    summary: 'Multi-resolution Windows icon bundling 16, 32, 48, 64 & 256 px PNG frames.',
    bestFor: 'Desktop folder icons, favicons, and Windows shortcuts',
    options:
      'Enable Transparent Paper for cut-out icon badges over your desktop wallpaper.',
    playbackNote:
      'Apply via Windows Folder/Shortcut Properties -> Change Icon.',
  },
  {
    id: 'ppm',
    name: 'Netpbm Pixmap',
    ext: '.ppm',
    category: 'images',
    summary: 'Binary P6 Portable Pixmap in uncompressed 24-bit RGB.',
    bestFor: 'Unix image tools, ImageMagick scripts, and CS/academic pipelines',
    options: 'Respects chosen resolution, Color Paper Pad, and wax crumbs.',
    playbackNote: 'Opens in GIMP, Netpbm, FFmpeg, and ImageMagick.',
  },
  {
    id: 'flipbook-sheet',
    name: 'Printable Flipbook Sheet',
    ext: '.png',
    category: 'images',
    summary: 'Printable numbered cel grid ready to print, cut, stack, and staple.',
    bestFor: 'Physical paper flipbooks created from your animation cels',
    options:
      'Exports directly from File -> Export Video & Flipbook or the top Export menu using your timeline cels.',
    playbackNote:
      'Print on cardstock or bond paper, trim along guides, and staple the left binding margin.',
  },
  {
    id: 'flipbook-pdf',
    name: 'Flipnote Frames PDF',
    ext: '.pdf',
    category: 'images',
    summary:
      'Multi-page PDF exporting every flipnote/animation cel as either 1 frame per page or printable 6-up cut-and-staple flipbook sheets.',
    bestFor: 'Printing physical flipbooks, storyboards, and sharing animation frames',
    options:
      'Supports 1-Frame-per-Page booklet (Hybrid Vector, Pure Vector, or 300 DPI) and Cut-and-Staple Sheet layouts with dashed guides, page sizes, bleed, and crop marks.',
    playbackNote:
      'Opens in any PDF viewer and prints cleanly at home or a print shop.',
  },
];

const VIDEO_FORMAT_GUIDES: FormatGuideEntry[] = [
  {
    id: 'mp4',
    name: 'MP4 Video',
    ext: '.mp4',
    category: 'video',
    summary: 'High-compatibility H.264 (avc1) or H.265/HEVC (hvc1) + AAC audio.',
    bestFor: 'YouTube, phones, social media, and all modern browsers',
    options:
      'Choose H.264 for universal playback or H.265/HEVC for sharper 1080p/4K compression; pick 16:9, 10:7, 9:16 Shorts, or 1:1 Square.',
    playbackNote:
      'If your browser does not expose WebCodecs HEVC encoding, MP4 automatically falls back to H.264.',
  },
  {
    id: 'm4v',
    name: 'Apple M4V Video',
    ext: '.m4v',
    category: 'video',
    summary: 'Apple-tagged MP4 video (H.264 or H.265 HEVC + AAC audio).',
    bestFor: 'QuickTime Player, Apple TV, iPhone, iPad, and Finder previews',
    options: 'Supports Compact / Balanced / High bitrates, 4-60 fps, and H.264/HEVC codec choice.',
    playbackNote: 'Double-clicks straight into Apple TV or QuickTime on macOS.',
  },
  {
    id: 'mov',
    name: 'QuickTime Movie',
    ext: '.mov',
    category: 'video',
    summary:
      'QuickTime movie supporting 6 codecs: H.265/HEVC, Cinepak, Apple Animation (RLE), Photo-JPEG, PNG, and Raw RGB.',
    bestFor: 'macOS editing workflows, Pro/Final Cut import, or vintage Mac playback',
    options:
      'Choose HEVC for modern macOS QuickTime + AAC audio; choose Photo-JPEG or PNG for universal editors; choose Cinepak/RLE for retro QuickTime.',
    playbackNote:
      'Modern QuickTime Player X drops legacy Cinepak/RLE; pick HEVC or Photo-JPEG for macOS Preview, or play legacy codecs in VLC/IINA.',
  },
  {
    id: 'wmv',
    name: 'Xbox 360 WMV',
    ext: '.wmv',
    category: 'video',
    summary: '16:9 ASF/WMV container with selectable WMV7 (WMV1) or WMV8 (WMV2) + WMAv2 audio & seek index.',
    bestFor: 'Playing drawings on an Xbox 360 console, Windows Media Player, or Zune',
    options:
      'Use WMV7 (WMV1) for maximum Xbox 360 hardware compatibility, or WMV8 (WMV2) for leaner headers on Windows PCs.',
    playbackNote:
      'Copy the .wmv file to a FAT32 USB flash drive, plug into your Xbox 360, and open My Xbox -> Video Library -> Portable Device.',
  },
  {
    id: 'avi',
    name: 'Video for Windows',
    ext: '.avi',
    category: 'video',
    summary: 'RIFF AVI with selectable Cinepak (cvid), MS Video 1 (CRAM), or Uncompressed DIB + PCM audio.',
    bestFor: 'Retro Windows 95/XP PCs, VirtualDub, VLC, and arcade frontends',
    options:
      'Cinepak gives compact files; MS Video 1 uses 16-bit blocks; DIB saves lossless 24-bit uncompressed frames.',
    playbackNote: 'Play with VLC, FFmpeg, MPC-HC, or Windows Media Player.',
  },
  {
    id: 'webm',
    name: 'WebM Video',
    ext: '.webm',
    category: 'video',
    summary: 'Open VP9/VP8 web video paired with Opus audio.',
    bestFor: 'Web embeds, Discord, Android, and Chromium/Firefox browsers',
    options: 'Compact / Balanced / High bitrate targets, 4-60 fps, and wax audio toggle.',
    playbackNote: 'Plays natively inside Chrome, Edge, Firefox, Android, and VLC.',
  },
  {
    id: 'mkv',
    name: 'Matroska Video',
    ext: '.mkv',
    category: 'video',
    summary: 'Flexible Matroska container with VP9/VP8 video and Opus audio.',
    bestFor: 'Desktop media players, OBS workflows, and archival libraries',
    options: 'Same resolution, FPS, hold duration, and bitrate presets as WebM.',
    playbackNote: 'Best played in VLC, MPV, IINA, or Kodi.',
  },
  {
    id: 'mjpeg',
    name: 'Motion JPEG',
    ext: '.mjpg',
    category: 'video',
    summary: 'Elementary Motion JPEG frame stream (video only, no audio track).',
    bestFor: 'FFmpeg pipelines, digital signage players, and hardware decoders',
    options: 'Uses the Frame Quality preset and your chosen resolution/FPS.',
    playbackNote: 'Open in VLC or transcode via FFmpeg.',
  },
  {
    id: 'apng',
    name: 'Animated PNG',
    ext: '.apng',
    category: 'video',
    summary: 'Lossless 24-bit animated PNG without 256-color dithering or banding.',
    bestFor: 'High-color looping stickers, web animations, and lossless previews',
    options: 'Loop flipbook forever toggle, 4-60 fps, Stroke Pacing, and Final Hold Duration.',
    playbackNote: 'Plays smoothly in Chrome, Safari, Edge, Firefox, and Discord.',
  },
  {
    id: 'gif',
    name: 'Flipbook GIF',
    ext: '.gif',
    category: 'video',
    summary: 'Looping 256-color quantized animated GIF.',
    bestFor: 'Messaging apps, forums, social posts, and inline previews everywhere',
    options: 'Loop forever toggle, resolution presets, FPS, Pacing, and Final Hold Duration.',
    playbackNote:
      'Tip: Keep GIF resolution at 480x336 or 640x448 and 10-15 fps for quick exports and small file sizes.',
  },
];

const QUICK_START_STEPS = [
  {
    step: '01',
    title: 'Export a Still Artwork',
    summary:
      'Open File -> Export Image or click Export in the top bar and pick PNG, JPEG, WebP, SVG, TIFF, BMP, TGA, PICT, ICO, or PPM.',
    details: [
      'Click the slider icon next to any format (or File -> Export Settings...) to pick scales from 0.25x to 4x (up to 5760 px) or Display/Social presets.',
      'Swap the exported Color Paper Pad sheet without changing your working canvas, or check Transparent background on PNG, WebP, TGA, SVG, and ICO to export strokes only.',
      'Uncheck Include loose wax crumbs if you want a clean surface without eraser/wax shavings.',
    ],
  },
  {
    step: '02',
    title: 'Export Time-Lapse vs. Flipbook Video',
    summary:
      'Crayon 64 Studio automatically adapts video exports based on your bottom Animation Timeline.',
    details: [
      'Single-cel drawing (1 cel): Video export replays every wax stroke, watercolor wash, stencil, stamp, and fill step-by-step from blank paper to completion.',
      'Multi-cel flipbook (2+ cels): Video export renders each cel in sequence at your timeline speed, ideal for frame-by-frame cartoons.',
      'Adjust Frame Rate (4-60 fps), Stroke Pacing (Brisk / Normal / Slow), and Final Hold Duration (0s to 1m) inside Export Settings before exporting.',
    ],
  },
  {
    step: '03',
    title: 'Record Live Drawing Sessions',
    summary:
      'Use the Record button in the workspace toolbar to capture real-time drawing sessions of any length.',
    details: [
      'Click the chevron next to Record to pick MP4, M4V, WebM, MKV, WMV, MOV, AVI, MJPEG, APNG, or GIF and set your frame rate (4-60 fps).',
      'Click Record to start capturing live canvas frames, draw at your own pace, then click Stop to save immediately—or X to discard.',
      'Recorded videos capture pauses, undo steps, and tool switches exactly as you perform them live.',
    ],
  },
  {
    step: '04',
    title: 'Install Screensavers, Flipbooks & Audio',
    summary:
      'Package your artwork for desktop screensavers, printable paper flipbooks, or standalone audio files.',
    details: [
      'Windows 64-bit .scr & macOS .saver exports download a ZIP kit containing your HD MP4 and a 1-click installer script.',
      'Printable Flipbook lays out numbered timeline cards onto a print-ready PNG sheet.',
      'Sound Recorder (Sound Rec button or File -> Sound Recorder) exports microphone audio or test chimes in MP3 (64k-320k), WAV, or AIFF (8/16/24-bit, 8-96 kHz).',
    ],
  },
];

const TROUBLESHOOTING_ITEMS = [
  {
    question: 'My Xbox 360 says a WMV file cannot be played or is unsupported.',
    answer:
      'In Export Settings -> WMV, keep WMV7 (WMV1) selected (default) and use a 16:9 resolution such as 1280x720 or 1920x1080. Copy the .wmv to a FAT32-formatted USB drive (exFAT/NTFS drives are not read by Xbox 360), then open My Xbox -> Video Library -> Portable Device.',
  },
  {
    question: 'QuickTime Player on modern macOS will not open my .mov file.',
    answer:
      'Modern macOS QuickTime Player X removed support for legacy Cinepak (cvid) and Apple Animation (rle ) codecs. Choose H.265 / HEVC (hvc1) or Photo-JPEG (jpeg) inside Export Settings -> MOV for native QuickTime Player playback, or open legacy MOV codecs with VLC or IINA.',
  },
  {
    question: 'I selected H.265 / HEVC and the badge says Auto Fallback.',
    answer:
      'WebCodecs H.265 encoding depends on your browser and GPU drivers. When unavailable, Crayon 64 Studio automatically encodes standard H.264 (avc1) so your .mp4, .m4v, or .mov always exports without failing and plays everywhere.',
  },
  {
    question: 'Video export takes a long time or makes a very large file.',
    answer:
      'Try lowering Video Resolution from 4K/1440p to 1280x720 or 640x448, switching Frame Rate to 12-24 fps, picking Brisk stroke pacing, or choosing Compact bitrate. GIF and Uncompressed AVI DIB grow rapidly at high pixel counts.',
  },
  {
    question: 'macOS blocks Install_macOS_Screensaver.command when double-clicked.',
    answer:
      'Extract the downloaded ZIP first, then Control-click (Right-click) Install_macOS_Screensaver.command and select Open -> Open. macOS builds the native Apple Silicon + Intel .saver bundle and installs it into ~/Library/Screen Savers.',
  },
  {
    question: 'Why does AIFF Sound Recorder preview work in Chrome/Safari even though browsers do not play AIFF?',
    answer:
      'The in-modal player temporarily previews AIFF audio using a lossless WAV stream so you can hear your sample rate and channel settings immediately. Clicking Save .AIFF downloads a true big-endian Apple FORM/AIFF file.',
  },
  {
    question: 'Why is 96 kHz Sound Recorder saved at 48 kHz when MP3 is selected?',
    answer:
      'The MPEG Layer III specification caps MP3 output at 48 kHz (and caps CBR bitrates at 160 kbps below 16 kHz). Select WAV or AIFF if you need 96 kHz hi-res PCM.',
  },
];

const TAB_LIST: {id: ExportHelpTabId; label: string}[] = [
  {id: 'quickstart', label: 'Quick Start'},
  {id: 'images', label: 'Image Formats (11)'},
  {id: 'video', label: 'Video & Animation (10)'},
  {id: 'audio_screensavers', label: 'Audio & Screensavers'},
  {id: 'troubleshooting', label: 'Troubleshooting'},
];

export const ExportHelpModal: React.FC<ExportHelpModalProps> = ({
  open,
  initialTab = 'quickstart',
  onClose,
  onOpenExportSettings,
  onOpenSoundRecorder,
}) => {
  const [activeTab, setActiveTab] = useState<ExportHelpTabId>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const query = searchQuery.trim().toLowerCase();

  const filteredImages = useMemo(() => {
    if (!query) return IMAGE_FORMAT_GUIDES;
    return IMAGE_FORMAT_GUIDES.filter(
      (f) =>
        f.name.toLowerCase().includes(query) ||
        f.ext.toLowerCase().includes(query) ||
        f.summary.toLowerCase().includes(query) ||
        f.bestFor.toLowerCase().includes(query) ||
        f.options.toLowerCase().includes(query) ||
        f.playbackNote.toLowerCase().includes(query)
    );
  }, [query]);

  const filteredVideos = useMemo(() => {
    if (!query) return VIDEO_FORMAT_GUIDES;
    return VIDEO_FORMAT_GUIDES.filter(
      (f) =>
        f.name.toLowerCase().includes(query) ||
        f.ext.toLowerCase().includes(query) ||
        f.summary.toLowerCase().includes(query) ||
        f.bestFor.toLowerCase().includes(query) ||
        f.options.toLowerCase().includes(query) ||
        f.playbackNote.toLowerCase().includes(query)
    );
  }, [query]);

  const filteredTroubleshooting = useMemo(() => {
    if (!query) return TROUBLESHOOTING_ITEMS;
    return TROUBLESHOOTING_ITEMS.filter(
      (t) =>
        t.question.toLowerCase().includes(query) ||
        t.answer.toLowerCase().includes(query)
    );
  }, [query]);

  const matchesAudioScreensavers = useMemo(() => {
    if (!query) return true;
    const corpus =
      'mp3 wav aiff audio sound recorder microphone chime 64k 96k 128k 192k 256k 320k bitrate cbr pcm 8-bit 16-bit 24-bit 48 khz 96 khz screensaver windows scr macos saver zip bat command extract installer';
    return corpus.includes(query);
  }, [query]);

  if (!open) return null;

  const isSearching = query.length > 0;
  const showAudioScreensavers = isSearching
    ? matchesAudioScreensavers
    : activeTab === 'audio_screensavers';

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-help-title"
        className="w-full max-w-3xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_28px_64px_-16px_rgba(24,18,10,0.45)] overflow-hidden text-[#1F1B16]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#EFE8D8] border-b border-[#DDD3BE]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#007A33]/12 text-[#007A33] shrink-0">
              <HelpCircle className="w-4 h-4" />
            </span>
            <div>
              <h2
                id="export-help-title"
                className="text-sm font-bold leading-tight text-[#1F1B16]"
              >
                Export Help &amp; Instructions
              </h2>
              <p className="text-[11px] text-[#6B5F4E]">
                Step-by-step instructions, format capabilities, codec advice, and playback troubleshooting
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Export Help"
            className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#E2D8C3] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs & Filter Search */}
        <div className="px-5 py-2.5 bg-[#F5F0E6] border-b border-[#E2D9C7] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Export help topics"
            className="flex flex-wrap items-center gap-1"
          >
            {TAB_LIST.map((tab) => {
              const active = !isSearching && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab(tab.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#007A33] text-white shadow-2xs'
                      : 'text-[#4A4033] hover:bg-[#E6DEC9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 text-[#6B5F4E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter formats or issues..."
              aria-label="Filter export help topics"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-xs text-[#1F1B16] placeholder:text-[#8C7D67] focus:outline-none focus:ring-2 focus:ring-[#007A33]"
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-5 max-h-[68vh] overflow-y-auto">
          {/* Quick Start */}
          {(isSearching || activeTab === 'quickstart') && !isSearching && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EAE1D0]">
                <div>
                  <h3 className="text-sm font-bold text-[#1F1B16]">
                    How Exporting Works in Crayon 64 Studio
                  </h3>
                  <p className="text-xs text-[#5C5141]">
                    Follow these steps to save still prints, stroke time-lapses, flipbooks, screensavers, or audio.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenExportSettings();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Open Export Settings</span>
                </button>
              </div>

              <div className="divide-y divide-[#EAE1D0] border border-[#E2D9C7] rounded-xl bg-[#FAF6EC]">
                {QUICK_START_STEPS.map((item) => (
                  <div key={item.step} className="p-4 space-y-2">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#007A33] tabular-nums shrink-0">
                        {item.step}.
                      </span>
                      <h4 className="text-xs font-bold text-[#1F1B16]">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-xs text-[#3D352A] leading-relaxed pl-6">
                      {item.summary}
                    </p>
                    <ul className="space-y-1 pl-6 text-[11.5px] text-[#5C5141] list-disc list-inside">
                      {item.details.map((detail) => (
                        <li key={detail} className="leading-relaxed">
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Image Formats Reference */}
          {(isSearching ? filteredImages.length > 0 : activeTab === 'images') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#EAE1D0]">
                <div className="flex items-center gap-2">
                  <FileImage className="w-4 h-4 text-[#007A33]" />
                  <h3 className="text-xs font-bold text-[#1F1B16]">
                    Image &amp; Printable Formats ({filteredImages.length})
                  </h3>
                </div>
                <span className="text-[11px] text-[#6B5F4E]">
                  Up to 5760 px · Paper Pad swap · Optional crumbs
                </span>
              </div>

              <div className="divide-y divide-[#EAE1D0] border border-[#E2D9C7] rounded-xl bg-[#FAF6EC]">
                {filteredImages.map((fmt) => (
                  <div
                    key={fmt.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[#1F1B16]">
                          {fmt.name}
                        </span>
                        <span aria-hidden="true" className="text-[#8C7D67]">
                          ·
                        </span>
                        <span className="font-mono font-semibold text-[#007A33]">
                          {fmt.ext}
                        </span>
                        <span aria-hidden="true" className="text-[#8C7D67]">
                          ·
                        </span>
                        <span className="text-[11px] text-[#5C5141]">
                          {fmt.bestFor}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#3D352A] leading-relaxed">
                        {fmt.summary}
                      </p>
                      <p className="text-[11px] text-[#5C5141] leading-relaxed">
                        <strong className="font-semibold text-[#2E271E]">
                          Options:
                        </strong>{' '}
                        {fmt.options}{' '}
                        <strong className="font-semibold text-[#2E271E]">
                          Compatibility:
                        </strong>{' '}
                        {fmt.playbackNote}
                      </p>
                    </div>

                    {fmt.id !== 'flipbook-sheet' && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenExportSettings(fmt.id);
                        }}
                        className="self-start px-2.5 py-1.5 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#2E271E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Configure {fmt.ext.toUpperCase()}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Video & Animation Formats Reference */}
          {(isSearching ? filteredVideos.length > 0 : activeTab === 'video') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#EAE1D0]">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#007A33]" />
                  <h3 className="text-xs font-bold text-[#1F1B16]">
                    Video &amp; Animation Formats ({filteredVideos.length})
                  </h3>
                </div>
                <span className="text-[11px] text-[#6B5F4E]">
                  16:9 · 10:7 · 9:16 · 1:1 · 4-60 fps · Hold 0s-1m
                </span>
              </div>

              <div className="divide-y divide-[#EAE1D0] border border-[#E2D9C7] rounded-xl bg-[#FAF6EC]">
                {filteredVideos.map((fmt) => (
                  <div
                    key={fmt.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[#1F1B16]">
                          {fmt.name}
                        </span>
                        <span aria-hidden="true" className="text-[#8C7D67]">
                          ·
                        </span>
                        <span className="font-mono font-semibold text-[#007A33]">
                          {fmt.ext}
                        </span>
                        <span aria-hidden="true" className="text-[#8C7D67]">
                          ·
                        </span>
                        <span className="text-[11px] text-[#5C5141]">
                          {fmt.bestFor}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#3D352A] leading-relaxed">
                        {fmt.summary}
                      </p>
                      <p className="text-[11px] text-[#5C5141] leading-relaxed">
                        <strong className="font-semibold text-[#2E271E]">
                          Settings:
                        </strong>{' '}
                        {fmt.options}{' '}
                        <strong className="font-semibold text-[#2E271E]">
                          Playback:
                        </strong>{' '}
                        {fmt.playbackNote}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenExportSettings(fmt.id);
                      }}
                      className="self-start px-2.5 py-1.5 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#2E271E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Configure {fmt.ext.toUpperCase()}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audio & Screensavers */}
          {showAudioScreensavers && (
              <div className="space-y-4">
                <div className="border border-[#E2D9C7] rounded-xl bg-[#FAF6EC] divide-y divide-[#EAE1D0]">
                  <div className="p-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-[#007A33]" />
                      <h3 className="text-xs font-bold text-[#1F1B16]">
                        Sound Recorder Export (MP3 / WAV / AIFF)
                      </h3>
                    </div>
                    {onOpenSoundRecorder && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSoundRecorder();
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#2E271E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Open Sound Recorder
                      </button>
                    )}
                  </div>
                  <div className="p-4 space-y-2 text-[11.5px] text-[#3D352A] leading-relaxed">
                    <p>
                      <strong className="font-semibold text-[#1F1B16]">
                        MP3 (.mp3):
                      </strong>{' '}
                      LAME MPEG Layer-3 with selectable 64k, 96k, 128k, 192k, 256k, or 320k CBR bitrates, Mono/Stereo, and 8-48 kHz sample rates (96 kHz maps cleanly to 48 kHz).
                    </p>
                    <p>
                      <strong className="font-semibold text-[#1F1B16]">
                        WAV (.wav):
                      </strong>{' '}
                      Uncompressed Microsoft RIFF/WAVE little-endian PCM in 8-bit, 16-bit, or 24-bit across 8-96 kHz.
                    </p>
                    <p>
                      <strong className="font-semibold text-[#1F1B16]">
                        AIFF (.aiff):
                      </strong>{' '}
                      Uncompressed Apple big-endian FORM/AIFF PCM in 8-bit, 16-bit, or 24-bit across 8-96 kHz for macOS, Logic Pro, and classic Macs.
                    </p>
                  </div>
                </div>

                <div className="border border-[#E2D9C7] rounded-xl bg-[#FAF6EC] divide-y divide-[#EAE1D0]">
                  <div className="p-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-[#007A33]" />
                      <h3 className="text-xs font-bold text-[#1F1B16]">
                        Desktop Screensaver Kits (Windows .scr &amp; macOS .saver)
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenExportSettings('win-scr');
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#2E271E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Windows .scr
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenExportSettings('mac-saver');
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#2E271E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        macOS .saver
                      </button>
                    </div>
                  </div>
                  <div className="p-4 space-y-3 text-[11.5px] text-[#3D352A] leading-relaxed">
                    <div>
                      <h4 className="font-bold text-[#1F1B16] mb-1">
                        Windows 64-bit Screensaver (_Windows_x64_Screensaver.zip)
                      </h4>
                      <ol className="list-decimal list-inside space-y-1 text-[#5C5141]">
                        <li>
                          Right-click the downloaded ZIP file and choose{' '}
                          <strong className="text-[#1F1B16]">Extract All...</strong>
                        </li>
                        <li>
                          Open the extracted folder and double-click the{' '}
                          <span className="font-mono text-[#1F1B16]">.bat</span>{' '}
                          installer script.
                        </li>
                        <li>
                          Windows compiles a native 64-bit{' '}
                          <span className="font-mono text-[#1F1B16]">.scr</span>{' '}
                          that loops your artwork MP4 and opens Screen Saver Settings to activate it.
                        </li>
                      </ol>
                    </div>
                    <div className="pt-2 border-t border-[#EAE1D0]">
                      <h4 className="font-bold text-[#1F1B16] mb-1">
                        macOS Screensaver (_macOS_Screensaver.zip)
                      </h4>
                      <ol className="list-decimal list-inside space-y-1 text-[#5C5141]">
                        <li>
                          Double-click the ZIP in Finder to extract the bundle folder.
                        </li>
                        <li>
                          Control-click{' '}
                          <span className="font-mono text-[#1F1B16]">
                            Install_macOS_Screensaver.command
                          </span>{' '}
                          and choose <strong className="text-[#1F1B16]">Open</strong>.
                        </li>
                        <li>
                          Follow Terminal to install into{' '}
                          <span className="font-mono text-[#1F1B16]">
                            ~/Library/Screen Savers
                          </span>
                          , then pick it in System Settings -&gt; Screen Saver.
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            )}

          {/* Troubleshooting */}
          {(isSearching
            ? filteredTroubleshooting.length > 0
            : activeTab === 'troubleshooting') && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-1.5 border-b border-[#EAE1D0]">
                <BookOpen className="w-4 h-4 text-[#007A33]" />
                <h3 className="text-xs font-bold text-[#1F1B16]">
                  Troubleshooting &amp; Playback FAQ ({filteredTroubleshooting.length})
                </h3>
              </div>
              <div className="divide-y divide-[#EAE1D0] border border-[#E2D9C7] rounded-xl bg-[#FAF6EC]">
                {filteredTroubleshooting.map((item) => (
                  <div key={item.question} className="p-4 space-y-1.5">
                    <h4 className="text-xs font-bold text-[#1F1B16]">
                      {item.question}
                    </h4>
                    <p className="text-[11.5px] text-[#4A4033] leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty search state */}
          {isSearching &&
            filteredImages.length === 0 &&
            filteredVideos.length === 0 &&
            !showAudioScreensavers &&
            filteredTroubleshooting.length === 0 && (
              <div className="p-6 text-center border border-[#E2D9C7] rounded-xl bg-[#FAF6EC] space-y-2">
                <p className="text-xs font-semibold text-[#1F1B16]">
                  No export instructions match &ldquo;{searchQuery}&rdquo;.
                </p>
                <p className="text-[11px] text-[#5C5141]">
                  Try searching for PNG, MP4, HEVC, MOV, Xbox 360, WMV, MP3, or Flipbook.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer"
                >
                  Clear Filter
                </button>
              </div>
            )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 bg-[#EFE8D8] border-t border-[#DDD3BE]">
          <p className="text-[11px] text-[#5C5141]">
            All exports run locally in your browser—no artwork leaves your device unless you choose Publish to YouTube.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenExportSettings();
              }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#2E271E] bg-white border border-[#D4C9B4] hover:bg-[#F5F0E6] transition-colors cursor-pointer whitespace-nowrap"
            >
              Export Settings
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
