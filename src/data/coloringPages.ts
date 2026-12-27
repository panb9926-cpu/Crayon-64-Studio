export type ColoringPageCategory =
  | 'all'
  | 'animals'
  | 'nature'
  | 'space'
  | 'fantasy'
  | 'mandala'
  | 'sports';

export interface ColoringPageCategoryMeta {
  id: ColoringPageCategory;
  label: string;
}

export const COLORING_PAGE_CATEGORIES: ColoringPageCategoryMeta[] = [
  {id: 'all', label: 'All Sheets'},
  {id: 'animals', label: 'Animals'},
  {id: 'nature', label: 'Nature'},
  {id: 'fantasy', label: 'Fantasy'},
  {id: 'space', label: 'Space'},
  {id: 'mandala', label: 'Mandala'},
  {id: 'sports', label: 'Sports'},
];

export interface ColoringPageTemplate {
  id: string;
  title: string;
  category: Exclude<ColoringPageCategory, 'all'>;
  difficulty: 'Easy' | 'Medium' | 'Detailed';
  description: string;
  svgInner: string;
}

export interface ColoringPageToolConfig {
  activeId: string | null;
  activeTitle: string | null;
  lineOpacity: number;
  stayInsideLines: boolean;
}

export const DEFAULT_COLORING_PAGE_CONFIG: ColoringPageToolConfig = {
  activeId: null,
  activeTitle: null,
  lineOpacity: 0.94,
  stayInsideLines: true,
};

function buildMandalaMarkup(): string {
  const cx = 720;
  const cy = 405;
  const parts: string[] = [];

  // Outer scalloped frame & concentric mandala rings
  parts.push(`<circle cx="${cx}" cy="${cy}" r="358" stroke-width="6" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="332" stroke-width="4" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="256" stroke-width="5" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="186" stroke-width="4.5" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="112" stroke-width="4.5" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="52" stroke-width="4.5" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="20" stroke-width="4" />`);

  // 12 outer petals + outer corner medallions
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    const x1 = cx + Math.cos(a) * 256;
    const y1 = cy + Math.sin(a) * 256;
    const x2 = cx + Math.cos(a) * 332;
    const y2 = cy + Math.sin(a) * 332;
    parts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="4" />`);

    const am = ((i * 30 + 15) * Math.PI) / 180;
    const px = cx + Math.cos(am) * 294;
    const py = cy + Math.sin(am) * 294;
    parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="22" stroke-width="4" />`);

    // Middle pointed lotus petals
    const deg = i * 30;
    parts.push(
      `<g transform="translate(${cx} ${cy}) rotate(${deg})">
        <path d="M 0 -112 C 32 -148 36 -212 0 -256 C -36 -212 -32 -148 0 -112 Z" stroke-width="4.5" />
        <path d="M 0 -52 C 18 -72 18 -96 0 -112 C -18 -96 -18 -72 0 -52 Z" stroke-width="4" />
        <polygon points="0,-244 10,-220 0,-196 -10,-220" stroke-width="3.5" />
      </g>`
    );
  }

  // Corner floral ornaments on the rectangular sheet
  const corners = [
    [130, 120],
    [1310, 120],
    [130, 690],
    [1310, 690],
  ];
  for (const [ox, oy] of corners) {
    parts.push(`<circle cx="${ox}" cy="${oy}" r="56" stroke-width="4.5" />`);
    parts.push(`<circle cx="${ox}" cy="${oy}" r="22" stroke-width="4" />`);
    for (let k = 0; k < 6; k++) {
      const a = (k * 60 * Math.PI) / 180;
      const sx = ox + Math.cos(a) * 38;
      const sy = oy + Math.sin(a) * 38;
      parts.push(`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="15" stroke-width="3.5" />`);
    }
  }

  return parts.join('\n');
}

export const COLORING_PAGES: ColoringPageTemplate[] = [
  {
    id: 'woodland-cottage',
    title: 'Cozy Woodland Cottage',
    category: 'nature',
    difficulty: 'Medium',
    description: 'Storybook cottage with brick chimney, stone path, pine trees, clouds & wildflowers.',
    svgInner: `
      <!-- Rolling ground hills -->
      <path d="M 0 585 Q 340 535 720 578 T 1440 562 L 1440 810 L 0 810 Z" stroke-width="5" />
      <path d="M 0 650 Q 420 605 840 655 T 1440 638" stroke-width="4" />
      <!-- Sun & rays -->
      <circle cx="195" cy="145" r="58" stroke-width="5" />
      <path d="M 195 62 L 195 36 M 195 254 L 195 228 M 112 145 L 86 145 M 304 145 L 278 145 M 136 86 L 118 68 M 254 204 L 272 222 M 254 86 L 272 68 M 136 204 L 118 222" stroke-width="4.5" />
      <!-- Puffy clouds -->
      <path d="M 410 155 C 378 155 362 126 382 104 C 392 78 434 72 454 92 C 476 72 520 82 526 110 C 554 114 556 155 524 155 Z" stroke-width="4.5" />
      <path d="M 1030 142 C 995 142 982 112 1004 92 C 1018 66 1064 62 1084 84 C 1106 66 1148 76 1152 104 C 1180 108 1178 142 1146 142 Z" stroke-width="4.5" />
      <!-- Left Pine Trees -->
      <polygon points="210,330 130,455 290,455" stroke-width="5" />
      <polygon points="210,255 145,355 275,355" stroke-width="5" />
      <rect x="192" y="455" width="36" height="122" stroke-width="5" />
      <polygon points="355,390 295,485 415,485" stroke-width="4.5" />
      <polygon points="355,330 308,408 402,408" stroke-width="4.5" />
      <rect x="342" y="485" width="26" height="78" stroke-width="4.5" />
      <!-- Right Pine Tree -->
      <polygon points="1220,305 1130,445 1310,445" stroke-width="5" />
      <polygon points="1220,225 1148,338 1292,338" stroke-width="5" />
      <rect x="1200" y="445" width="40" height="126" stroke-width="5" />
      <!-- Cottage Main Body -->
      <rect x="520" y="375" width="400" height="235" rx="6" stroke-width="5.5" />
      <!-- Chimney & smoke puffs -->
      <rect x="805" y="210" width="54" height="118" stroke-width="5" />
      <rect x="797" y="198" width="70" height="16" rx="4" stroke-width="4.5" />
      <circle cx="832" cy="158" r="18" stroke-width="4" />
      <circle cx="852" cy="118" r="22" stroke-width="4" />
      <circle cx="884" cy="78" r="26" stroke-width="4" />
      <!-- Roof -->
      <polygon points="480,382 720,215 960,382" stroke-width="6" />
      <polygon points="512,374 720,235 928,374" stroke-width="3.5" />
      <!-- Attic round window -->
      <circle cx="720" cy="316" r="30" stroke-width="4.5" />
      <line x1="720" y1="286" x2="720" y2="346" stroke-width="3.5" />
      <line x1="690" y1="316" x2="750" y2="316" stroke-width="3.5" />
      <!-- Cottage Door -->
      <path d="M 672 610 L 672 486 C 672 452 768 452 768 486 L 768 610 Z" stroke-width="5" />
      <circle cx="748" cy="545" r="7" stroke-width="4" />
      <!-- Paned Windows -->
      <rect x="558" y="438" width="76" height="76" rx="6" stroke-width="4.5" />
      <line x1="596" y1="438" x2="596" y2="514" stroke-width="3.5" />
      <line x1="558" y1="476" x2="634" y2="476" stroke-width="3.5" />
      <rect x="806" y="438" width="76" height="76" rx="6" stroke-width="4.5" />
      <line x1="844" y1="438" x2="844" y2="514" stroke-width="3.5" />
      <line x1="806" y1="476" x2="882" y2="476" stroke-width="3.5" />
      <!-- Stepping stone path -->
      <ellipse cx="720" cy="648" rx="46" ry="18" stroke-width="4.5" />
      <ellipse cx="702" cy="702" rx="54" ry="20" stroke-width="4.5" />
      <ellipse cx="734" cy="762" rx="64" ry="22" stroke-width="4.5" />
      <!-- Wildflowers -->
      <line x1="440" y1="690" x2="440" y2="638" stroke-width="4" />
      <circle cx="440" cy="624" r="14" stroke-width="4" />
      <circle cx="422" cy="624" r="10" stroke-width="3.5" />
      <circle cx="458" cy="624" r="10" stroke-width="3.5" />
      <circle cx="440" cy="606" r="10" stroke-width="3.5" />
      <circle cx="440" cy="642" r="10" stroke-width="3.5" />
      <line x1="1010" y1="705" x2="1010" y2="650" stroke-width="4" />
      <circle cx="1010" cy="634" r="14" stroke-width="4" />
      <circle cx="992" cy="634" r="10" stroke-width="3.5" />
      <circle cx="1028" cy="634" r="10" stroke-width="3.5" />
      <circle cx="1010" cy="616" r="10" stroke-width="3.5" />
      <circle cx="1010" cy="652" r="10" stroke-width="3.5" />
    `,
  },
  {
    id: 'friendly-dinos',
    title: 'Friendly Dino Valley',
    category: 'animals',
    difficulty: 'Easy',
    description: 'Cheerful long-neck dinosaur, hatching baby dino egg, volcano & tropical palms.',
    svgInner: `
      <!-- Ground & Volcano -->
      <path d="M 0 618 Q 360 582 720 612 T 1440 598 L 1440 810 L 0 810 Z" stroke-width="5" />
      <polygon points="1030,602 1150,285 1235,285 1355,602" stroke-width="5.5" />
      <path d="M 1142 328 Q 1168 352 1192 332 Q 1218 354 1244 330" stroke-width="4" />
      <path d="M 1165 255 C 1140 220 1165 182 1196 192 C 1214 166 1254 176 1248 210 C 1268 228 1246 258 1218 252 Z" stroke-width="4" />
      <!-- Sun & Clouds -->
      <circle cx="168" cy="135" r="56" stroke-width="5" />
      <path d="M 168 55 L 168 30 M 168 240 L 168 215 M 88 135 L 62 135 M 274 135 L 248 135" stroke-width="4.5" />
      <path d="M 650 148 C 618 148 606 116 628 96 C 642 68 692 66 710 88 C 734 72 778 82 782 112 C 808 118 806 148 776 148 Z" stroke-width="4.5" />
      <!-- Big Friendly Long-Neck Dino -->
      <path d="M 272 608 L 272 472 C 272 372 385 335 478 360 C 512 315 538 228 548 168 C 556 126 608 112 644 134 C 674 152 672 198 638 212 C 616 220 598 220 584 220 C 584 282 572 355 562 405 C 604 426 622 465 616 510 L 616 608 L 560 608 L 560 532 L 492 532 L 492 608 L 434 608 L 434 532 L 348 532 L 348 608 Z" stroke-width="5.5" />
      <!-- Tail -->
      <path d="M 276 502 C 195 512 138 492 98 446 C 144 468 202 472 274 452" stroke-width="5.5" />
      <!-- Dino face & spots -->
      <circle cx="622" cy="162" r="10" stroke-width="4" />
      <path d="M 620 192 Q 638 198 652 186" stroke-width="4" />
      <circle cx="425" cy="435" r="24" stroke-width="4" />
      <circle cx="496" cy="410" r="18" stroke-width="4" />
      <circle cx="362" cy="472" r="15" stroke-width="4" />
      <!-- Hatching Dino Egg -->
      <path d="M 800 604 C 788 535 812 462 865 462 C 918 462 942 535 930 604 Z" stroke-width="5" />
      <path d="M 802 534 L 828 518 L 850 540 L 876 516 L 898 540 L 926 524" stroke-width="4.5" />
      <circle cx="865" cy="442" r="28" stroke-width="4.5" />
      <circle cx="855" cy="436" r="5" stroke-width="3.5" />
      <circle cx="875" cy="436" r="5" stroke-width="3.5" />
      <path d="M 856 452 Q 865 460 874 452" stroke-width="3.5" />
      <!-- Fern leaves -->
      <path d="M 160 668 C 140 620 170 578 212 590 C 194 622 182 648 160 668 Z" stroke-width="4" />
      <path d="M 1010 684 C 990 634 1020 594 1062 608 C 1044 640 1032 664 1010 684 Z" stroke-width="4" />
    `,
  },
  {
    id: 'ocean-reef',
    title: 'Coral Reef Adventure',
    category: 'animals',
    difficulty: 'Medium',
    description: 'Smiling sea turtle, angelfish, friendly octopus, coral branches, shells & bubbles.',
    svgInner: `
      <!-- Sandy seabed -->
      <path d="M 0 658 Q 360 618 720 658 T 1440 638 L 1440 810 L 0 810 Z" stroke-width="5" />
      <!-- Sea Turtle -->
      <ellipse cx="485" cy="305" rx="135" ry="92" stroke-width="5.5" />
      <ellipse cx="485" cy="305" rx="102" ry="66" stroke-width="4" />
      <polygon points="485,244 528,278 512,334 458,334 442,278" stroke-width="4" />
      <path d="M 615 292 C 668 272 708 292 702 325 C 696 355 648 354 612 332" stroke-width="5" />
      <circle cx="668" cy="306" r="8" stroke-width="3.5" />
      <path d="M 662 328 Q 678 334 690 324" stroke-width="3.5" />
      <path d="M 530 388 C 562 435 524 468 492 438 C 478 422 480 400 492 392" stroke-width="4.5" />
      <path d="M 412 384 C 382 435 344 422 362 382" stroke-width="4.5" />
      <path d="M 544 222 C 585 186 618 212 582 246" stroke-width="4.5" />
      <!-- Angelfish -->
      <path d="M 965 248 C 1025 180 1105 185 1138 248 C 1105 312 1025 318 965 248 Z" stroke-width="5" />
      <polygon points="1136,248 1198,202 1184,248 1198,294" stroke-width="4.5" />
      <path d="M 1018 206 C 1038 248 1038 250 1018 290" stroke-width="4" />
      <path d="M 1062 198 C 1082 248 1082 250 1062 298" stroke-width="4" />
      <circle cx="1002" cy="240" r="8" stroke-width="3.5" />
      <!-- Friendly Octopus -->
      <circle cx="965" cy="495" r="78" stroke-width="5.5" />
      <circle cx="938" cy="484" r="10" stroke-width="3.5" />
      <circle cx="992" cy="484" r="10" stroke-width="3.5" />
      <path d="M 946 516 Q 965 534 984 516" stroke-width="4" />
      <path d="M 896 534 C 845 555 820 605 848 632 C 868 648 892 612 912 566" stroke-width="4.5" />
      <path d="M 928 568 C 905 620 905 655 934 656 C 958 656 955 612 958 572" stroke-width="4.5" />
      <path d="M 976 572 C 982 624 998 658 1024 648 C 1044 640 1025 596 1002 566" stroke-width="4.5" />
      <path d="M 1028 538 C 1080 558 1112 608 1084 634 C 1064 650 1040 606 1018 558" stroke-width="4.5" />
      <!-- Coral & Seaweed -->
      <path d="M 165 656 C 145 570 120 495 152 440 C 176 468 184 525 194 565 C 208 510 232 455 262 468 C 266 520 238 585 225 652 Z" stroke-width="5" />
      <path d="M 1275 642 C 1255 562 1236 490 1272 446 C 1296 476 1292 522 1304 560 C 1326 510 1358 468 1384 484 C 1378 536 1344 590 1330 640 Z" stroke-width="5" />
      <!-- Starfish & Scallop Shell -->
      <polygon points="315,674 332,712 374,716 342,742 352,782 315,760 278,782 288,742 256,716 298,712" stroke-width="4.5" />
      <path d="M 650 742 C 632 695 668 656 710 656 C 752 656 788 695 770 742 Z" stroke-width="4.5" />
      <!-- Bubbles -->
      <circle cx="744" cy="236" r="18" stroke-width="4" />
      <circle cx="776" cy="184" r="14" stroke-width="4" />
      <circle cx="752" cy="134" r="10" stroke-width="3.5" />
      <circle cx="888" cy="364" r="16" stroke-width="4" />
      <circle cx="912" cy="318" r="11" stroke-width="3.5" />
    `,
  },
  {
    id: 'space-explorer',
    title: 'Galactic Rocket Voyage',
    category: 'space',
    difficulty: 'Easy',
    description: 'Blast-off rocket ship, ringed Saturn, cratered moon, shooting star & planets.',
    svgInner: `
      <!-- Rocket Ship (tilted upright center) -->
      <g transform="translate(720 410) rotate(-18)">
        <path d="M 0 -220 C 78 -140 88 -12 68 122 L -68 122 C -88 -12 -78 -140 0 -220 Z" stroke-width="6" />
        <path d="M -42 -142 L 42 -142" stroke-width="4.5" />
        <circle cx="0" cy="-42" r="46" stroke-width="5.5" />
        <circle cx="0" cy="-42" r="28" stroke-width="4" />
        <path d="M -70 36 L -124 128 L -64 114 Z" stroke-width="5.5" />
        <path d="M 70 36 L 124 128 L 64 114 Z" stroke-width="5.5" />
        <rect x="-44" y="122" width="88" height="24" rx="6" stroke-width="5" />
        <path d="M -36 146 C -48 210 -12 248 0 282 C 12 248 48 210 36 146 Z" stroke-width="5" />
        <path d="M -16 146 C -20 185 -6 210 0 232 C 6 210 20 185 16 146 Z" stroke-width="4" />
      </g>
      <!-- Ringed Saturn -->
      <circle cx="1145" cy="245" r="88" stroke-width="5.5" />
      <ellipse cx="1145" cy="245" rx="164" ry="44" transform="rotate(-18 1145 245)" stroke-width="5" />
      <path d="M 1068 218 Q 1145 240 1224 214" stroke-width="4" />
      <!-- Cratered Moon -->
      <circle cx="245" cy="215" r="96" stroke-width="5.5" />
      <circle cx="215" cy="182" r="22" stroke-width="4" />
      <circle cx="282" cy="232" r="16" stroke-width="4" />
      <circle cx="218" cy="254" r="12" stroke-width="3.5" />
      <!-- Planet Bottom Left -->
      <circle cx="255" cy="635" r="68" stroke-width="5" />
      <path d="M 192 618 Q 255 642 318 614" stroke-width="4" />
      <path d="M 198 662 Q 255 682 312 658" stroke-width="4" />
      <!-- Shooting Star & Stars -->
      <polygon points="1160,545 1178,588 1224,592 1190,622 1200,668 1160,644 1120,668 1130,622 1096,592 1142,588" stroke-width="4.5" />
      <path d="M 1220 564 Q 1300 530 1372 478" stroke-width="4" />
      <path d="M 1236 604 Q 1315 574 1384 524" stroke-width="4" />
      <polygon points="465,120 476,148 506,150 484,170 490,198 465,182 440,198 446,170 424,150 454,148" stroke-width="4" />
      <polygon points="940,655 950,680 976,682 956,700 962,726 940,712 918,726 924,700 904,682 930,680" stroke-width="4" />
      <circle cx="485" cy="625" r="14" stroke-width="3.5" />
      <circle cx="950" cy="145" r="14" stroke-width="3.5" />
    `,
  },
  {
    id: 'butterfly-garden',
    title: 'Stained-Glass Butterfly',
    category: 'nature',
    difficulty: 'Easy',
    description: 'Symmetrical mosaic butterfly wings surrounded by blooming tulips & garden leaves.',
    svgInner: `
      <!-- Butterfly Body & Antennae -->
      <ellipse cx="720" cy="410" rx="28" ry="138" stroke-width="5.5" />
      <circle cx="720" cy="248" r="32" stroke-width="5.5" />
      <path d="M 704 222 Q 674 156 644 150" stroke-width="4.5" />
      <circle cx="638" cy="150" r="10" stroke-width="4" />
      <path d="M 736 222 Q 766 156 796 150" stroke-width="4.5" />
      <circle cx="802" cy="150" r="10" stroke-width="4" />
      <!-- Upper Left & Right Wings -->
      <path d="M 692 316 C 590 155 340 120 296 250 C 266 338 386 436 692 414 Z" stroke-width="5.5" />
      <path d="M 748 316 C 850 155 1100 120 1144 250 C 1174 338 1054 436 748 414 Z" stroke-width="5.5" />
      <!-- Wing mosaic cells (Upper) -->
      <circle cx="430" cy="264" r="54" stroke-width="4.5" />
      <circle cx="430" cy="264" r="24" stroke-width="4" />
      <circle cx="572" cy="316" r="38" stroke-width="4" />
      <circle cx="1010" cy="264" r="54" stroke-width="4.5" />
      <circle cx="1010" cy="264" r="24" stroke-width="4" />
      <circle cx="868" cy="316" r="38" stroke-width="4" />
      <!-- Lower Left & Right Wings -->
      <path d="M 692 424 C 460 442 358 564 438 648 C 512 720 658 618 696 518 Z" stroke-width="5.5" />
      <path d="M 748 424 C 980 442 1082 564 1002 648 C 928 720 782 618 744 518 Z" stroke-width="5.5" />
      <circle cx="526" cy="566" r="42" stroke-width="4.5" />
      <circle cx="914" cy="566" r="42" stroke-width="4.5" />
      <!-- Corner Tulips -->
      <path d="M 185 770 L 185 578" stroke-width="5" />
      <path d="M 185 578 C 122 578 122 480 152 465 L 185 510 L 218 465 C 248 480 248 578 185 578 Z" stroke-width="4.5" />
      <path d="M 185 696 C 120 676 112 630 154 632" stroke-width="4.5" />
      <path d="M 1255 770 L 1255 578" stroke-width="5" />
      <path d="M 1255 578 C 1192 578 1192 480 1222 465 L 1255 510 L 1288 465 C 1318 480 1318 578 1255 578 Z" stroke-width="4.5" />
      <path d="M 1255 696 C 1320 676 1328 630 1286 632" stroke-width="4.5" />
    `,
  },
  {
    id: 'enchanted-castle',
    title: 'Enchanted Kingdom Castle',
    category: 'fantasy',
    difficulty: 'Detailed',
    description: 'Fairytale palace towers, waving banners, arched drawbridge, clouds & crescent moon.',
    svgInner: `
      <!-- Rolling Hill -->
      <path d="M 0 652 Q 360 606 720 648 T 1440 628 L 1440 810 L 0 810 Z" stroke-width="5" />
      <!-- Crescent Moon & Stars -->
      <path d="M 218 112 C 160 128 156 218 228 242 C 186 214 190 144 218 112 Z" stroke-width="5" />
      <polygon points="1220,120 1234,152 1268,156 1242,178 1250,212 1220,194 1190,212 1198,178 1172,156 1206,152" stroke-width="4.5" />
      <!-- Left Tower -->
      <rect x="405" y="340" width="110" height="304" stroke-width="5.5" />
      <polygon points="385,340 460,185 535,340" stroke-width="5.5" />
      <line x1="460" y1="185" x2="460" y2="122" stroke-width="4.5" />
      <polygon points="460,122 518,142 460,162" stroke-width="4" />
      <rect x="438" y="405" width="44" height="72" rx="22" stroke-width="4.5" />
      <!-- Right Tower -->
      <rect x="925" y="340" width="110" height="304" stroke-width="5.5" />
      <polygon points="905,340 980,185 1055,340" stroke-width="5.5" />
      <line x1="980" y1="185" x2="980" y2="122" stroke-width="4.5" />
      <polygon points="980,122 1038,142 980,162" stroke-width="4" />
      <rect x="958" y="405" width="44" height="72" rx="22" stroke-width="4.5" />
      <!-- Center Tall Spire -->
      <rect x="642" y="245" width="156" height="190" stroke-width="5.5" />
      <polygon points="622,245 720,76 818,245" stroke-width="6" />
      <line x1="720" y1="76" x2="720" y2="28" stroke-width="4.5" />
      <polygon points="720,28 784,48 720,68" stroke-width="4" />
      <rect x="692" y="294" width="56" height="86" rx="28" stroke-width="4.5" />
      <!-- Main Castle Wall & Battlements -->
      <path d="M 515 435 L 555 435 L 555 405 L 605 405 L 605 435 L 645 435 L 645 405 L 695 405 L 695 435 L 745 435 L 745 405 L 795 405 L 795 435 L 835 435 L 835 405 L 885 405 L 885 435 L 925 435 L 925 645 L 515 645 Z" stroke-width="5.5" />
      <!-- Arched Castle Gate -->
      <path d="M 642 645 L 642 532 C 642 475 798 475 798 532 L 798 645 Z" stroke-width="5.5" />
      <line x1="720" y1="489" x2="720" y2="645" stroke-width="4" />
      <line x1="642" y1="564" x2="798" y2="564" stroke-width="4" />
      <!-- Stone Path -->
      <path d="M 656 645 C 625 710 582 755 540 810" stroke-width="4.5" />
      <path d="M 784 645 C 815 710 858 755 900 810" stroke-width="4.5" />
    `,
  },
  {
    id: 'winter-snowman',
    title: 'Snowy Village Snowman',
    category: 'fantasy',
    difficulty: 'Easy',
    description: 'Jolly top-hat snowman with striped scarf, frosted pine trees & falling snowflakes.',
    svgInner: `
      <!-- Snowy hills -->
      <path d="M 0 620 Q 340 568 720 625 T 1440 595 L 1440 810 L 0 810 Z" stroke-width="5" />
      <!-- Snowman Base, Middle & Head -->
      <circle cx="720" cy="548" r="136" stroke-width="6" />
      <circle cx="720" cy="364" r="96" stroke-width="6" />
      <circle cx="720" cy="222" r="68" stroke-width="6" />
      <!-- Top Hat -->
      <rect x="634" y="150" width="172" height="22" rx="10" stroke-width="5" />
      <rect x="666" y="72" width="108" height="78" rx="6" stroke-width="5" />
      <rect x="666" y="124" width="108" height="26" stroke-width="4.5" />
      <!-- Eyes, Carrot Nose & Smile -->
      <circle cx="696" cy="210" r="8" stroke-width="4" />
      <circle cx="744" cy="210" r="8" stroke-width="4" />
      <polygon points="720,224 794,238 720,248" stroke-width="4.5" />
      <path d="M 690 258 Q 720 282 750 258" stroke-width="4.5" />
      <!-- Scarf -->
      <rect x="652" y="274" width="136" height="32" rx="14" stroke-width="5" />
      <path d="M 744 306 L 784 398 L 742 414 L 714 306 Z" stroke-width="4.5" />
      <!-- Buttons & Twig Arms -->
      <circle cx="720" cy="354" r="11" stroke-width="4" />
      <circle cx="720" cy="402" r="11" stroke-width="4" />
      <circle cx="720" cy="512" r="12" stroke-width="4" />
      <path d="M 624 358 L 512 312 M 540 324 L 518 286" stroke-width="5.5" />
      <path d="M 816 358 L 928 312 M 900 324 L 922 286" stroke-width="5.5" />
      <!-- Pine Trees -->
      <polygon points="240,340 155,485 325,485" stroke-width="5" />
      <polygon points="240,245 170,365 310,365" stroke-width="5" />
      <rect x="220" y="485" width="40" height="118" stroke-width="5" />
      <polygon points="1205,340 1120,485 1290,485" stroke-width="5" />
      <polygon points="1205,245 1135,365 1275,365" stroke-width="5" />
      <rect x="1185" y="485" width="40" height="118" stroke-width="5" />
      <!-- Snowflakes -->
      <circle cx="430" cy="175" r="24" stroke-width="4" />
      <circle cx="1015" cy="185" r="24" stroke-width="4" />
      <circle cx="370" cy="340" r="16" stroke-width="3.5" />
      <circle cx="1070" cy="330" r="16" stroke-width="3.5" />
    `,
  },
  {
    id: 'lotus-mandala',
    title: 'Sacred Lotus Mandala',
    category: 'mandala',
    difficulty: 'Detailed',
    description: 'Relaxing 12-petal symmetrical lotus mandala built for coloring & fill bucket blends.',
    svgInner: buildMandalaMarkup(),
  },
  {
    id: 'cute-puppy-yard',
    title: 'Happy Puppy & Backyard',
    category: 'animals',
    difficulty: 'Easy',
    description: 'Playful floppy-eared puppy with collar tag, cozy doghouse, bone & picket fence.',
    svgInner: `
      <!-- Yard & Picket Fence -->
      <path d="M 0 608 L 1440 608 L 1440 810 L 0 810 Z" stroke-width="5" />
      <rect x="90" y="495" width="46" height="113" rx="6" stroke-width="4.5" />
      <rect x="180" y="495" width="46" height="113" rx="6" stroke-width="4.5" />
      <rect x="270" y="495" width="46" height="113" rx="6" stroke-width="4.5" />
      <rect x="1140" y="495" width="46" height="113" rx="6" stroke-width="4.5" />
      <rect x="1230" y="495" width="46" height="113" rx="6" stroke-width="4.5" />
      <rect x="1320" y="495" width="46" height="113" rx="6" stroke-width="4.5" />
      <!-- Doghouse -->
      <rect x="935" y="410" width="235" height="202" stroke-width="5.5" />
      <polygon points="905,416 1052,272 1200,416" stroke-width="6" />
      <path d="M 998 612 L 998 504 C 998 462 1106 462 1106 504 L 1106 612 Z" stroke-width="5" />
      <!-- Happy Puppy -->
      <ellipse cx="575" cy="574" rx="112" ry="96" stroke-width="5.5" />
      <circle cx="575" cy="396" r="96" stroke-width="5.5" />
      <!-- Floppy Ears -->
      <ellipse cx="474" cy="402" rx="34" ry="74" transform="rotate(14 474 402)" stroke-width="5" />
      <ellipse cx="676" cy="402" rx="34" ry="74" transform="rotate(-14 676 402)" stroke-width="5" />
      <!-- Puppy Face -->
      <circle cx="542" cy="378" r="12" stroke-width="4.5" />
      <circle cx="608" cy="378" r="12" stroke-width="4.5" />
      <ellipse cx="575" cy="414" rx="20" ry="14" stroke-width="4.5" />
      <path d="M 550 440 Q 575 462 600 440" stroke-width="4.5" />
      <!-- Collar & Tag -->
      <rect x="514" y="476" width="122" height="24" rx="10" stroke-width="4.5" />
      <circle cx="575" cy="516" r="16" stroke-width="4" />
      <!-- Paws & Wagging Tail -->
      <ellipse cx="526" cy="656" rx="32" ry="20" stroke-width="4.5" />
      <ellipse cx="624" cy="656" rx="32" ry="20" stroke-width="4.5" />
      <path d="M 466 566 C 412 528 398 470 434 452 C 458 468 464 514 472 544" stroke-width="5" />
      <!-- Dog Bone -->
      <path d="M 734 694 L 844 694 C 856 676 882 686 876 708 C 884 728 858 742 844 722 L 734 722 C 720 742 694 728 702 708 C 696 686 722 676 734 694 Z" stroke-width="4.5" />
      <!-- Sun -->
      <circle cx="205" cy="145" r="56" stroke-width="5" />
    `,
  },
  {
    id: 'championship-trophy',
    title: 'Champion Trophy & Stars',
    category: 'sports',
    difficulty: 'Medium',
    description: 'Grand championship cup with victory ribbons, soccer ball, basketball & confetti stars.',
    svgInner: `
      <!-- Pedestal & Base -->
      <rect x="530" y="655" width="380" height="72" rx="10" stroke-width="5.5" />
      <rect x="580" y="608" width="280" height="47" rx="8" stroke-width="5.5" />
      <rect x="615" y="675" width="210" height="32" rx="6" stroke-width="4" />
      <rect x="684" y="472" width="72" height="136" stroke-width="5.5" />
      <!-- Trophy Cup Body -->
      <path d="M 526 165 L 914 165 C 910 340 832 465 720 472 C 608 465 530 340 526 165 Z" stroke-width="6" />
      <!-- Handles -->
      <path d="M 530 198 C 425 198 420 356 566 364" stroke-width="5.5" />
      <path d="M 910 198 C 1015 198 1020 356 874 364" stroke-width="5.5" />
      <!-- Center Star Emblem -->
      <polygon points="720,236 742,294 804,298 756,336 772,396 720,362 668,396 684,336 636,298 698,294" stroke-width="5" />
      <!-- Soccer Ball (Left) -->
      <circle cx="265" cy="590" r="102" stroke-width="5.5" />
      <polygon points="265,546 306,576 290,624 240,624 224,576" stroke-width="4.5" />
      <line x1="265" y1="546" x2="265" y2="488" stroke-width="4" />
      <line x1="306" y1="576" x2="360" y2="554" stroke-width="4" />
      <line x1="224" y1="576" x2="170" y2="554" stroke-width="4" />
      <!-- Basketball (Right) -->
      <circle cx="1175" cy="590" r="102" stroke-width="5.5" />
      <line x1="1073" y1="590" x2="1277" y2="590" stroke-width="4.5" />
      <line x1="1175" y1="488" x2="1175" y2="692" stroke-width="4.5" />
      <path d="M 1110 510 Q 1165 590 1110 670" stroke-width="4.5" />
      <path d="M 1240 510 Q 1185 590 1240 670" stroke-width="4.5" />
      <!-- Victory Stars -->
      <polygon points="295,180 310,218 350,222 320,248 328,288 295,266 262,288 270,248 240,222 280,218" stroke-width="4.5" />
      <polygon points="1145,180 1160,218 1200,222 1170,248 1178,288 1145,266 1112,288 1120,248 1090,222 1130,218" stroke-width="4.5" />
    `,
  },
];

export function buildColoringPageSvgString(
  svgInner: string,
  withWhiteBackground = false
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 810" width="1440" height="810">
  ${withWhiteBackground ? '<rect width="1440" height="810" fill="#FFFFFF" />' : ''}
  <g fill="none" stroke="#1F1B16" stroke-linecap="round" stroke-linejoin="round">
    ${svgInner}
  </g>
</svg>`;
}

export async function renderColoringSvgToCanvas(
  svgInnerOrFull: string,
  targetCanvas: HTMLCanvasElement,
  withWhiteBackground = false
): Promise<void> {
  const fullSvg = svgInnerOrFull.trim().startsWith('<svg')
    ? svgInnerOrFull
    : buildColoringPageSvgString(svgInnerOrFull, withWhiteBackground);
  const blob = new Blob([fullSvg], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load coloring sheet SVG'));
      image.src = url;
    });
    const ctx = targetCanvas.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    if (withWhiteBackground) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
    }
    ctx.drawImage(img, 0, 0, targetCanvas.width, targetCanvas.height);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadBlankColoringPng(
  svgInnerOrCanvas: string | HTMLCanvasElement,
  title: string
): Promise<void> {
  const out = document.createElement('canvas');
  out.width = 1440;
  out.height = 810;
  const ctx = out.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, out.width, out.height);

  if (typeof svgInnerOrCanvas === 'string') {
    await renderColoringSvgToCanvas(svgInnerOrCanvas, out, true);
  } else {
    ctx.drawImage(svgInnerOrCanvas, 0, 0, out.width, out.height);
  }

  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'coloring-page';
  const a = document.createElement('a');
  a.href = out.toDataURL('image/png');
  a.download = `${slug}-coloring-sheet.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * Extracts crisp ink outlines from any uploaded photo using grayscale Sobel
 * edge magnitude, producing a transparent coloring-book line-art canvas.
 */
export function extractPhotoToColoringLines(
  img: HTMLImageElement,
  width: number,
  height: number,
  sensitivity = 55
): HTMLCanvasElement {
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = width;
  srcCanvas.height = height;
  const sctx = srcCanvas.getContext('2d', {willReadFrequently: true});
  if (!sctx) return srcCanvas;

  sctx.fillStyle = '#FFFFFF';
  sctx.fillRect(0, 0, width, height);

  const scale = Math.min(
    (width * 0.92) / Math.max(1, img.naturalWidth || img.width),
    (height * 0.92) / Math.max(1, img.naturalHeight || img.height)
  );
  const drawW = (img.naturalWidth || img.width) * scale;
  const drawH = (img.naturalHeight || img.height) * scale;
  const ox = (width - drawW) / 2;
  const oy = (height - drawH) / 2;
  sctx.drawImage(img, ox, oy, drawW, drawH);

  const srcData = sctx.getImageData(0, 0, width, height).data;
  const total = width * height;
  const lum = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    lum[i] = 0.299 * srcData[p] + 0.587 * srcData[p + 1] + 0.114 * srcData[p + 2];
  }

  // Higher sensitivity => lower edge threshold (more detail)
  const clampedSens = Math.max(10, Math.min(95, sensitivity));
  const threshold = 135 - (clampedSens / 100) * 100; // ~35 .. 125

  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;
  const octx = outCanvas.getContext('2d', {willReadFrequently: true});
  if (!octx) return outCanvas;
  const outImg = octx.createImageData(width, height);
  const od = outImg.data;

  const edgeMask = new Uint8Array(total);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      const tl = lum[idx - width - 1];
      const t = lum[idx - width];
      const tr = lum[idx - width + 1];
      const l = lum[idx - 1];
      const r = lum[idx + 1];
      const bl = lum[idx + width - 1];
      const b = lum[idx + width];
      const br = lum[idx + width + 1];

      const gx = -tl + tr - 2 * l + 2 * r - bl + br;
      const gy = -tl - 2 * t - tr + bl + 2 * b + br;
      const mag = Math.hypot(gx, gy) * 0.45;
      if (mag > threshold) {
        edgeMask[idx] = Math.min(255, Math.round((mag - threshold) * 5.2));
      }
    }
  }

  // 1px line thickening pass so contours are cozy crayon-ready coloring lines
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      let a = edgeMask[idx];
      if (a < 200) {
        const maxN = Math.max(
          edgeMask[idx - 1],
          edgeMask[idx + 1],
          edgeMask[idx - width],
          edgeMask[idx + width]
        );
        if (maxN > a) a = Math.round(maxN * 0.85);
      }
      if (a > 24) {
        const p = idx * 4;
        od[p] = 31; // #1F1B16 ink
        od[p + 1] = 27;
        od[p + 2] = 22;
        od[p + 3] = a;
      }
    }
  }

  octx.putImageData(outImg, 0, 0);
  return outCanvas;
}

/**
 * Computes a pixel lock mask for the enclosed coloring-page region containing
 * (startX, startY), stopping cleanly at coloring-book ink outlines.
 */
export function computeColoringRegionMask(
  boundaryData: Uint8ClampedArray,
  startX: number,
  startY: number,
  width: number,
  height: number
): Uint8Array | null {
  const sx0 = Math.max(0, Math.min(width - 1, Math.round(startX)));
  const sy0 = Math.max(0, Math.min(height - 1, Math.round(startY)));

  const isWall = (pos: number) => boundaryData[pos * 4 + 3] >= 75;
  let startPos = sy0 * width + sx0;

  // If user pressed directly on an ink line, search immediate 3px neighborhood for open paper
  if (isWall(startPos)) {
    let found = -1;
    for (let r = 1; r <= 4 && found === -1; r++) {
      for (let dy = -r; dy <= r && found === -1; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = sx0 + dx;
          const ny = sy0 + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const np = ny * width + nx;
          if (!isWall(np)) {
            found = np;
            break;
          }
        }
      }
    }
    if (found === -1) return null;
    startPos = found;
  }

  const total = width * height;
  const mask = new Uint8Array(total);
  const stack = new Int32Array(total);
  let sp = 0;

  mask[startPos] = 255;
  stack[sp++] = startPos;

  let minX = startPos % width;
  let maxX = minX;
  let minY = (startPos - minX) / width;
  let maxY = minY;

  while (sp > 0) {
    const pos = stack[--sp];
    const px = pos % width;
    const py = (pos - px) / width;
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;

    if (px > 0) {
      const n = pos - 1;
      if (!mask[n] && !isWall(n)) {
        mask[n] = 255;
        stack[sp++] = n;
      }
    }
    if (px < width - 1) {
      const n = pos + 1;
      if (!mask[n] && !isWall(n)) {
        mask[n] = 255;
        stack[sp++] = n;
      }
    }
    if (py > 0) {
      const n = pos - width;
      if (!mask[n] && !isWall(n)) {
        mask[n] = 255;
        stack[sp++] = n;
      }
    }
    if (py < height - 1) {
      const n = pos + width;
      if (!mask[n] && !isWall(n)) {
        mask[n] = 255;
        stack[sp++] = n;
      }
    }
  }

  // Tuck 1px under anti-aliased edge of protected ink outlines without crossing the ink core
  const dilateMinX = Math.max(0, minX - 1);
  const dilateMaxX = Math.min(width - 1, maxX + 1);
  const dilateMinY = Math.max(0, minY - 1);
  const dilateMaxY = Math.min(height - 1, maxY + 1);
  const edgePixels: number[] = [];

  for (let py = dilateMinY; py <= dilateMaxY; py++) {
    const row = py * width;
    for (let px = dilateMinX; px <= dilateMaxX; px++) {
      const pos = row + px;
      if (mask[pos]) continue;
      if (boundaryData[pos * 4 + 3] >= 210) continue;
      if (
        (px > 0 && mask[pos - 1]) ||
        (px < width - 1 && mask[pos + 1]) ||
        (py > 0 && mask[pos - width]) ||
        (py < height - 1 && mask[pos + width])
      ) {
        edgePixels.push(pos);
      }
    }
  }
  for (let i = 0; i < edgePixels.length; i++) {
    mask[edgePixels[i]] = 255;
  }

  return mask;
}
