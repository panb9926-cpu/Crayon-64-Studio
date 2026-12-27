import type {ExtraRawCrayon} from './crayonsExtra400';

export type Extra1000MoreCollectionId =
  | 'chalkpastel'
  | 'origami'
  | 'mosaic'
  | 'matcha'
  | 'jazzclub'
  | 'fjord'
  | 'canyon'
  | 'lantern'
  | 'carousel'
  | 'atelier'
  | 'lagoon'
  | 'timber'
  | 'borealis'
  | 'velour'
  | 'apothecary'
  | 'chalkboard40';

export interface Extra1000MoreCollectionMeta {
  id: Extra1000MoreCollectionId;
  shortLabel: string;
  label: string;
  dotBg: string;
  rawRows: ExtraRawCrayon[][];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const lig = clamp(l, 0, 100) / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

type BaseAnchor = readonly [name: string, h: number, s: number, l: number];

interface TierSpec {
  suffixes: readonly string[];
  hShift: number;
  sShift: number;
  lTarget: number;
  lMode: 'abs' | 'delta';
  swirl?: 'analogous' | 'complement' | 'triad' | 'shimmer';
}

interface BoxBlueprint {
  id: Exclude<Extra1000MoreCollectionId, 'chalkboard40'>;
  shortLabel: string;
  label: string;
  dotBg: string;
  anchors: readonly BaseAnchor[]; // 16 curated anchors
  tiers: readonly [TierSpec, TierSpec, TierSpec, TierSpec];
}

function buildBoxRows(bp: BoxBlueprint): ExtraRawCrayon[][] {
  return bp.tiers.map((tier) =>
    bp.anchors.map(([baseName, h, s, l], colIdx) => {
      const hue =
        (h +
          tier.hShift +
          (colIdx % 3 === 1 ? 3 : colIdx % 3 === 2 ? -3 : 0) +
          360) %
        360;
      const sat = clamp(s + tier.sShift + (colIdx % 2 === 0 ? 2 : -2), 4, 98);
      const lig =
        tier.lMode === 'abs'
          ? clamp(tier.lTarget + (colIdx % 4) * 2 - 3, 8, 94)
          : clamp(l + tier.lTarget + (colIdx % 3) - 1, 8, 94);
      const hex = hslToHex(hue, sat, lig);
      const suffix = tier.suffixes[colIdx % tier.suffixes.length];
      const name = `${baseName} ${suffix}`;

      if (tier.swirl) {
        let stops: string[];
        if (tier.swirl === 'analogous') {
          stops = [
            hslToHex(hue - 24, clamp(sat + 6, 12, 98), clamp(lig - 10, 14, 84)),
            hex,
            hslToHex(hue + 22, clamp(sat + 4, 12, 98), clamp(lig + 10, 18, 92)),
          ];
        } else if (tier.swirl === 'complement') {
          stops = [
            hslToHex(hue, clamp(sat + 8, 15, 98), clamp(lig - 8, 14, 82)),
            hslToHex(hue + 148, clamp(sat + 4, 15, 96), clamp(lig + 6, 20, 88)),
            hslToHex(hue + 180, clamp(sat + 8, 15, 98), clamp(lig - 2, 16, 86)),
          ];
        } else if (tier.swirl === 'triad') {
          stops = [
            hslToHex(hue, clamp(sat + 10, 18, 98), clamp(lig - 6, 14, 82)),
            hslToHex(hue + 118, clamp(sat + 6, 18, 96), clamp(lig + 4, 22, 86)),
            hslToHex(hue + 238, clamp(sat + 6, 18, 96), clamp(lig, 18, 84)),
          ];
        } else {
          stops = [
            hslToHex(hue, clamp(sat - 10, 8, 90), clamp(lig + 14, 52, 95)),
            hex,
            hslToHex(hue + 34, clamp(sat + 8, 18, 98), clamp(lig - 8, 18, 76)),
          ];
        }
        return {name, hex, rainbowStops: stops};
      }

      return {name, hex};
    })
  );
}

// 15 themed 64-color boxes = 960 colors
const EXTRA_1000_BLUEPRINTS: BoxBlueprint[] = [
  {
    id: 'chalkpastel',
    shortLabel: 'Chalkbox',
    label: 'Chalkboard Pastels 64',
    dotBg: 'linear-gradient(135deg, #F6F5F0 0%, #FDE2A7 34%, #B5E6D8 68%, #D8C8F5 100%)',
    anchors: [
      ['Slate Chalk', 155, 8, 86],
      ['Blackboard Cream', 46, 48, 86],
      ['Recess Blush', 350, 52, 82],
      ['Eraser Apricot', 24, 58, 80],
      ['Schoolbus Chalk', 44, 72, 76],
      ['Lemon Stick', 54, 76, 80],
      ['Meadow Chalk', 112, 42, 76],
      ['Mint Stick', 156, 46, 78],
      ['Chalk Aqua', 178, 48, 78],
      ['Powder Cyan', 194, 52, 80],
      ['Homework Sky', 208, 56, 80],
      ['Binder Periwinkle', 228, 48, 80],
      ['Chalk Lilac', 266, 44, 82],
      ['Orchid Stick', 292, 42, 80],
      ['Dusty Peony', 328, 46, 80],
      ['Chalk Taupe', 32, 18, 74],
    ],
    tiers: [
      {suffixes: ['Powder', 'Flake', 'Puff', 'Cloud'], hShift: 0, sShift: -12, lTarget: 88, lMode: 'abs'},
      {suffixes: ['Stick', 'Bar', 'Matte', 'Coat'], hShift: 2, sShift: 0, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Smudge', 'Rub', 'Dust', 'Trace'], hShift: -4, sShift: -6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Streak', 'Blend', 'Halos', 'Froth'], hShift: 5, sShift: 4, lTarget: 2, lMode: 'delta', swirl: 'shimmer'},
    ],
  },
  {
    id: 'origami',
    shortLabel: 'Origami',
    label: 'Origami Paper & Dye 64',
    dotBg: 'linear-gradient(135deg, #E84855 0%, #F9DC5C 36%, #3185FC 72%, #8C6BB1 100%)',
    anchors: [
      ['Crane Paper', 352, 72, 56],
      ['Koi Fold', 14, 78, 58],
      ['Persimmon Washi', 26, 82, 56],
      ['Yuzu Fold', 48, 84, 64],
      ['Bamboo Crease', 82, 48, 50],
      ['Matcha Washi', 102, 36, 46],
      ['Tatami Reed', 74, 28, 54],
      ['Pine Fold', 152, 46, 36],
      ['Asagi Teal', 182, 54, 46],
      ['Indigo Shibori', 218, 58, 36],
      ['Aizome Dye', 228, 62, 30],
      ['Wisteria Fold', 264, 44, 62],
      ['Plum Washi', 316, 44, 42],
      ['Camellia Fold', 340, 68, 52],
      ['Rice Fiber', 40, 32, 86],
      ['Sumi Fold', 220, 12, 22],
    ],
    tiers: [
      {suffixes: ['Crisp', 'Sheet', 'Crease', 'Fold'], hShift: 0, sShift: 4, lTarget: 6, lMode: 'delta'},
      {suffixes: ['Light', 'Tint', 'Tissue', 'Vellum'], hShift: 3, sShift: -14, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Dyed', 'Soaked', 'Press', 'Stain'], hShift: -3, sShift: 8, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Gilded', 'Inlay', 'Pattern', 'Shibori'], hShift: 6, sShift: 6, lTarget: 0, lMode: 'delta', swirl: 'analogous'},
    ],
  },
  {
    id: 'mosaic',
    shortLabel: 'Mosaic',
    label: 'Mediterranean Mosaic 64',
    dotBg: 'linear-gradient(135deg, #1D5B9E 0%, #3BB2B8 36%, #F4B942 70%, #C85A32 100%)',
    anchors: [
      ['Terracotta Tile', 16, 62, 50],
      ['Santorini Clay', 24, 58, 58],
      ['Saffron Glaze', 38, 86, 56],
      ['Citron Tile', 52, 78, 60],
      ['Olive Grove', 78, 34, 42],
      ['Rosemary Tile', 124, 24, 44],
      ['Cypress Glaze', 148, 38, 30],
      ['Aegean Tile', 192, 68, 46],
      ['Cyclades Blue', 206, 74, 48],
      ['Cobalt Grout', 222, 68, 40],
      ['Mykonos Wash', 200, 48, 72],
      ['Fig Ceramic', 318, 36, 40],
      ['Bougainvillea Tile', 332, 72, 52],
      ['Limestone Grout', 42, 24, 82],
      ['Travertine Slab', 34, 28, 68],
      ['Basalt Grout', 210, 12, 28],
    ],
    tiers: [
      {suffixes: ['Glazed', 'Kiln', 'Ceramic', 'Frit'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Sunwashed', 'Chalked', 'Bleached', 'Salted'], hShift: 2, sShift: -16, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Deep', 'Grout', 'Shadow', 'Antique'], hShift: -4, sShift: 8, lTarget: -16, lMode: 'delta'},
      {suffixes: ['Inlaid', 'Marbled', 'Speck', 'Medallion'], hShift: 8, sShift: 4, lTarget: 2, lMode: 'delta', swirl: 'complement'},
    ],
  },
  {
    id: 'matcha',
    shortLabel: 'Teahouse',
    label: 'Tea House & Matcha 64',
    dotBg: 'linear-gradient(135deg, #6A8E4E 0%, #C9D8A4 36%, #E8C097 70%, #7C4D3A 100%)',
    anchors: [
      ['Ceremonial Matcha', 88, 34, 46],
      ['Sencha Leaf', 96, 32, 42],
      ['Hojicha Roast', 28, 38, 36],
      ['Oolong Amber', 32, 46, 48],
      ['Genmaicha Toast', 42, 44, 58],
      ['Chamomile Steep', 48, 64, 68],
      ['Jasmine Vapor', 54, 44, 84],
      ['Rooibos Brew', 12, 62, 44],
      ['Hibiscus Steep', 346, 62, 42],
      ['Butterfly Pea', 228, 56, 52],
      ['Earl Grey', 216, 20, 44],
      ['Chai Cardamom', 30, 34, 54],
      ['Oat Foam', 38, 34, 86],
      ['Mint Tisane', 148, 38, 60],
      ['Yuzu Steam', 58, 72, 74],
      ['Cast Kettle', 210, 10, 24],
    ],
    tiers: [
      {suffixes: ['Whisk', 'Steep', 'Pour', 'Cup'], hShift: 0, sShift: 4, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Frosted', 'Milk', 'Foam', 'Steam'], hShift: 2, sShift: -16, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Roast', 'Loose', 'Reserve', 'Bold'], hShift: -3, sShift: 6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Infusion', 'Marble', 'Swirled', 'Aroma'], hShift: 6, sShift: 6, lTarget: 2, lMode: 'delta', swirl: 'analogous'},
    ],
  },
  {
    id: 'jazzclub',
    shortLabel: 'Jazzclub',
    label: 'Velvet Jazz Club 64',
    dotBg: 'linear-gradient(135deg, #1E1B2E 0%, #6D2E46 38%, #D49A3A 74%, #2B4C7E 100%)',
    anchors: [
      ['Brass Horn', 42, 68, 54],
      ['Saxophone Gold', 38, 74, 50],
      ['Trumpet Flare', 46, 80, 60],
      ['Marquee Ruby', 352, 64, 42],
      ['Stage Velvet', 342, 54, 34],
      ['Cabaret Plum', 316, 42, 32],
      ['Smoke Indigo', 238, 38, 30],
      ['Vinyl Navy', 222, 46, 26],
      ['Midnight Spotlight', 208, 54, 42],
      ['Neon Lounge', 188, 62, 46],
      ['Felt Green', 152, 42, 28],
      ['Bourbon Oak', 26, 52, 34],
      ['Piano Ivory', 42, 28, 86],
      ['Mic Chrome', 214, 14, 68],
      ['Vinyl Groove', 240, 12, 16],
      ['Jukebox Amber', 32, 82, 52],
    ],
    tiers: [
      {suffixes: ['Note', 'Chord', 'Tone', 'Riff'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Glow', 'Halo', 'Stage', 'Mute'], hShift: 3, sShift: -12, lTarget: 76, lMode: 'abs'},
      {suffixes: ['Cellar', 'Late', 'Bass', 'Nocturne'], hShift: -4, sShift: 6, lTarget: -12, lMode: 'delta'},
      {suffixes: ['Improvisation', 'Coda', 'Solo', 'Jam'], hShift: 10, sShift: 10, lTarget: 2, lMode: 'delta', swirl: 'triad'},
    ],
  },
  {
    id: 'fjord',
    shortLabel: 'Fjord',
    label: 'Nordic Fjord & Moss 64',
    dotBg: 'linear-gradient(135deg, #2D4A5E 0%, #7BA0A8 38%, #A3B899 72%, #E2E6E1 100%)',
    anchors: [
      ['Granite Fjord', 206, 22, 36],
      ['Iceberg Slate', 198, 28, 56],
      ['Birch Bark', 38, 18, 84],
      ['Lichen Stone', 120, 14, 60],
      ['Reindeer Moss', 88, 22, 56],
      ['Spruce Needle', 148, 32, 30],
      ['Heather Moor', 316, 22, 54],
      ['Lingonberry Red', 350, 56, 44],
      ['Cloudberry Gold', 38, 72, 58],
      ['Hearth Cedar', 22, 42, 44],
      ['Wool Pewter', 216, 12, 50],
      ['Sea Fog', 192, 16, 78],
      ['Cold Bay', 204, 48, 40],
      ['Midnight Fjord', 218, 44, 24],
      ['Amber Resin', 32, 58, 48],
      ['Frost Pine', 162, 26, 42],
    ],
    tiers: [
      {suffixes: ['Cliff', 'Shore', 'Ridge', 'Sound'], hShift: 0, sShift: 4, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Drift', 'Air', 'Pale', 'Snow'], hShift: 2, sShift: -12, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Boreal', 'North', 'Gloom', 'Slate'], hShift: -3, sShift: 4, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Tide', 'Sheen', 'Veil', 'Spray'], hShift: 6, sShift: 4, lTarget: 2, lMode: 'delta', swirl: 'shimmer'},
    ],
  },
  {
    id: 'canyon',
    shortLabel: 'Canyon',
    label: 'Red Rock Canyon 64',
    dotBg: 'linear-gradient(135deg, #8F3224 0%, #D96B43 38%, #F2B56B 72%, #5D8AA8 100%)',
    anchors: [
      ['Sedona Mesa', 12, 62, 44],
      ['Zion Wall', 18, 56, 52],
      ['Navajo Clay', 22, 52, 58],
      ['Ochre Butte', 32, 62, 54],
      ['Desert Marigold', 42, 82, 58],
      ['Yucca Pale', 56, 38, 76],
      ['Juniper Sage', 142, 22, 44],
      ['Prickly Pear', 344, 46, 52],
      ['Pinyon Needle', 112, 24, 34],
      ['Canyon Sky', 204, 58, 58],
      ['Turquoise Vein', 178, 54, 48],
      ['Sunbaked Dust', 28, 38, 72],
      ['Iron Oxide', 6, 58, 36],
      ['Shale Gorge', 24, 18, 38],
      ['Caliche Chalk', 40, 22, 84],
      ['Coyote Tan', 30, 36, 52],
    ],
    tiers: [
      {suffixes: ['Strata', 'Band', 'Ledge', 'Rock'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Dusty', 'Bleach', 'Dry', 'Sand'], hShift: 3, sShift: -14, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Gorge', 'Ravine', 'Rust', 'Burnt'], hShift: -4, sShift: 6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Painted', 'Layered', 'Veined', 'Drift'], hShift: 8, sShift: 6, lTarget: 0, lMode: 'delta', swirl: 'analogous'},
    ],
  },
  {
    id: 'lantern',
    shortLabel: 'Lantern',
    label: 'Paper Lantern Festival 64',
    dotBg: 'linear-gradient(135deg, #D9262E 0%, #FF8C1A 38%, #FFE066 72%, #2B2440 100%)',
    anchors: [
      ['Festival Crimson', 356, 78, 48],
      ['Vermilion Silk', 10, 82, 52],
      ['Lantern Glow', 28, 92, 56],
      ['Paper Candle', 42, 92, 64],
      ['Gilded Tassel', 46, 84, 56],
      ['Mooncake Gold', 36, 72, 50],
      ['Jade Pendant', 152, 48, 44],
      ['Teal Garland', 178, 56, 42],
      ['Sky Wish', 206, 62, 56],
      ['Twilight Banner', 232, 48, 36],
      ['Orchid Streamer', 292, 52, 56],
      ['Lotus Lantern', 332, 68, 62],
      ['Rice Lamp', 44, 42, 88],
      ['Incense Smoke', 260, 14, 62],
      ['River Mirror', 222, 44, 24],
      ['Sparkler Core', 54, 96, 74],
    ],
    tiers: [
      {suffixes: ['Lit', 'Warm', 'Paper', 'Bright'], hShift: 0, sShift: 4, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Soft', 'Sheer', 'Halo', 'Lume'], hShift: 3, sShift: -12, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Dusk', 'Satin', 'Rich', 'Night'], hShift: -3, sShift: 6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Spark', 'Ribbon', 'Flare', 'Float'], hShift: 10, sShift: 8, lTarget: 2, lMode: 'delta', swirl: 'complement'},
    ],
  },
  {
    id: 'carousel',
    shortLabel: 'Carousel',
    label: 'Vintage Carousel 64',
    dotBg: 'linear-gradient(135deg, #C83E4D 0%, #F4D06F 38%, #4F9D9B 72%, #F7EDE2 100%)',
    anchors: [
      ['Calliope Red', 354, 62, 50],
      ['Candy Stripe', 4, 72, 58],
      ['Penny Gold', 42, 74, 58],
      ['Butter Popcorn', 48, 78, 70],
      ['Awning Mint', 152, 42, 62],
      ['Ticket Teal', 176, 46, 46],
      ['Midway Blue', 202, 52, 52],
      ['Banner Navy', 220, 48, 34],
      ['Saddle Plum', 316, 38, 44],
      ['Ribbons Pink', 336, 58, 68],
      ['Antique Cream', 38, 38, 86],
      ['Brass Pole', 40, 62, 50],
      ['Chestnut Steed', 22, 46, 38],
      ['Organ Mahogany', 12, 48, 30],
      ['Porcelain Mane', 30, 18, 88],
      ['Fairground Sage', 112, 26, 54],
    ],
    tiers: [
      {suffixes: ['Enamel', 'Paint', 'Gloss', 'Trim'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Faded', 'Chalk', 'Antique', 'Wash'], hShift: 2, sShift: -16, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Velvet', 'Plush', 'Shade', 'Coat'], hShift: -3, sShift: 6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Striped', 'Pennant', 'Twirl', 'Spin'], hShift: 6, sShift: 6, lTarget: 0, lMode: 'delta', swirl: 'triad'},
    ],
  },
  {
    id: 'atelier',
    shortLabel: 'Atelier',
    label: "Painter's Atelier 64",
    dotBg: 'linear-gradient(135deg, #B9382C 0%, #E0A82E 34%, #2B6CA3 68%, #4F5D4E 100%)',
    anchors: [
      ['Cadmium Red', 6, 78, 48],
      ['Alizarin Lake', 350, 70, 38],
      ['Burnt Terra', 18, 62, 44],
      ['Naples Yellow', 44, 78, 68],
      ['Yellow Ochre', 38, 68, 52],
      ['Raw Flax', 44, 34, 76],
      ['Viridian Tube', 158, 56, 34],
      ['Terre Verte', 112, 22, 44],
      ['Cerulean Tube', 196, 66, 48],
      ['Cobalt Tube', 216, 68, 44],
      ['Ultramarine Deep', 228, 72, 38],
      ['Paynes Gray', 214, 18, 32],
      ['Manganese Violet', 276, 44, 48],
      ['Quin Magenta', 328, 68, 46],
      ['Titanium White', 42, 16, 94],
      ['Ivory Black', 30, 8, 16],
    ],
    tiers: [
      {suffixes: ['Impasto', 'Tube', 'Pigment', 'Oil'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Gesso', 'Tint', 'Chalk', 'Glaze'], hShift: 2, sShift: -16, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Underpaint', 'Shadow', 'Deep', 'Wash'], hShift: -3, sShift: 8, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Palette', 'Smear', 'Dab', 'Blend'], hShift: 8, sShift: 6, lTarget: 0, lMode: 'delta', swirl: 'analogous'},
    ],
  },
  {
    id: 'lagoon',
    shortLabel: 'Lagoon',
    label: 'Tropical Lagoon 64',
    dotBg: 'linear-gradient(135deg, #00778B 0%, #26C6DA 36%, #A7F3D0 70%, #FF7F6B 100%)',
    anchors: [
      ['Shallow Atoll', 176, 68, 62],
      ['Crystal Cove', 184, 72, 56],
      ['Lagoon Aqua', 190, 76, 48],
      ['Reef Dropoff', 202, 74, 38],
      ['Pelagic Blue', 214, 68, 32],
      ['Seafoam Crest', 164, 52, 80],
      ['Kelp Canopy', 142, 42, 34],
      ['Palm Frond', 112, 46, 42],
      ['Banana Leaf', 86, 52, 46],
      ['Pineapple Crown', 52, 78, 56],
      ['Papaya Pulp', 22, 84, 60],
      ['Hibiscus Coral', 6, 82, 62],
      ['Plumeria Pink', 336, 68, 74],
      ['Conch Shell', 18, 54, 78],
      ['Driftwood Sand', 36, 32, 70],
      ['Volcanic Shore', 212, 16, 26],
    ],
    tiers: [
      {suffixes: ['Breeze', 'Surf', 'Current', 'Wave'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Mist', 'Foam', 'Sunlit', 'Clear'], hShift: 3, sShift: -12, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Abyss', 'Trench', 'Shade', 'Deep'], hShift: -4, sShift: 8, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Ripple', 'Shifting', 'Spark', 'Shimmer'], hShift: 8, sShift: 6, lTarget: 2, lMode: 'delta', swirl: 'shimmer'},
    ],
  },
  {
    id: 'timber',
    shortLabel: 'Timber',
    label: 'Cabin & Timber 64',
    dotBg: 'linear-gradient(135deg, #4A3222 0%, #8E5B36 38%, #C99A6B 72%, #3D5B49 100%)',
    anchors: [
      ['White Oak', 36, 34, 66],
      ['Maple Plank', 32, 46, 58],
      ['Honey Cedar', 28, 54, 48],
      ['Redwood Beam', 14, 52, 38],
      ['Cherry Stain', 8, 50, 32],
      ['Walnut Grain', 22, 38, 28],
      ['Hickory Bark', 28, 26, 34],
      ['Pine Sap', 42, 62, 54],
      ['Flannel Plaid', 354, 56, 40],
      ['Campfire Ash', 30, 12, 48],
      ['Hearth Stone', 210, 10, 42],
      ['Moss Roof', 102, 26, 36],
      ['Fir Bough', 146, 32, 26],
      ['Lake Pier', 206, 28, 42],
      ['Lantern Wick', 44, 82, 62],
      ['Log Soot', 24, 14, 18],
    ],
    tiers: [
      {suffixes: ['Grain', 'Sawn', 'Plank', 'Knot'], hShift: 0, sShift: 4, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Raw', 'Bleach', 'Dust', 'Sanded'], hShift: 3, sShift: -14, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Aged', 'Charred', 'Stained', 'Smoked'], hShift: -3, sShift: 6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Burl', 'Ring', 'Veneer', 'Heartwood'], hShift: 6, sShift: 6, lTarget: 0, lMode: 'delta', swirl: 'analogous'},
    ],
  },
  {
    id: 'borealis',
    shortLabel: 'Borealis',
    label: 'Polar Aurora 64',
    dotBg: 'linear-gradient(135deg, #0D1B2A 0%, #1ED794 38%, #63E2FF 68%, #A855F7 100%)',
    anchors: [
      ['Solar Ribbon', 148, 76, 52],
      ['Curtain Mint', 162, 74, 56],
      ['Ion Cyan', 184, 82, 54],
      ['Polar Sky', 198, 76, 48],
      ['Magneto Blue', 218, 72, 46],
      ['Zenith Indigo', 238, 62, 42],
      ['Corona Violet', 268, 64, 52],
      ['Ion Orchid', 288, 62, 56],
      ['Upper Magenta', 316, 66, 54],
      ['Substorm Rose', 340, 68, 56],
      ['Ice Horizon', 196, 44, 80],
      ['Glacier Reflection', 176, 38, 70],
      ['Polar Night', 228, 48, 18],
      ['Tundra Dusk', 252, 34, 28],
      ['Starfield Ice', 210, 32, 88],
      ['Permafrost Teal', 172, 44, 34],
    ],
    tiers: [
      {suffixes: ['Arc', 'Ray', 'Band', 'Veil'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Pale', 'Wisp', 'Sheen', 'Drift'], hShift: 3, sShift: -12, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Void', 'Shadow', 'Deep', 'Midnight'], hShift: -4, sShift: 8, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Stream', 'Pulse', 'Chorus', 'Surge'], hShift: 14, sShift: 10, lTarget: 2, lMode: 'delta', swirl: 'triad'},
    ],
  },
  {
    id: 'velour',
    shortLabel: 'Velour',
    label: 'Retro Velour 64',
    dotBg: 'linear-gradient(135deg, #6B2D3E 0%, #C47A3B 36%, #5B7553 68%, #475C7A 100%)',
    anchors: [
      ['Avocado Plush', 82, 32, 40],
      ['Harvest Gold', 42, 68, 48],
      ['Burnt Rust', 18, 64, 42],
      ['Corduroy Ochre', 36, 52, 46],
      ['Shag Olive', 68, 30, 38],
      ['Disco Plum', 308, 36, 36],
      ['Burgundy Suede', 344, 44, 32],
      ['Rosewood Plush', 356, 38, 42],
      ['Teal Lounge', 182, 42, 34],
      ['Peacock Velour', 194, 48, 36],
      ['Denim Plush', 216, 34, 40],
      ['Dusty Slate', 228, 22, 46],
      ['Biscuit Foam', 38, 34, 72],
      ['Caramel Vinyl', 28, 52, 44],
      ['Walnut Console', 22, 36, 26],
      ['Chrome Trim', 210, 12, 74],
    ],
    tiers: [
      {suffixes: ['Pile', 'Tuft', 'Nap', 'Plush'], hShift: 0, sShift: 6, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Faded', 'Warm', 'Dusty', 'Matte'], hShift: 2, sShift: -14, lTarget: 76, lMode: 'abs'},
      {suffixes: ['Deep', 'Shadow', 'Dark', 'Booth'], hShift: -3, sShift: 6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Brocade', 'Damask', 'Stripe', 'Jacquard'], hShift: 8, sShift: 6, lTarget: 0, lMode: 'delta', swirl: 'complement'},
    ],
  },
  {
    id: 'apothecary',
    shortLabel: 'Herbarium',
    label: 'Apothecary & Herbs 64',
    dotBg: 'linear-gradient(135deg, #4B6A4A 0%, #9E7B9B 38%, #C48A47 72%, #EFE6D5 100%)',
    anchors: [
      ['Thyme Sprig', 96, 24, 42],
      ['Sage Bundle', 112, 18, 52],
      ['Basil Crush', 124, 34, 36],
      ['Eucalyptus Oil', 152, 24, 46],
      ['Juniper Berry', 216, 32, 38],
      ['Lavender Oil', 268, 34, 58],
      ['Chamomile Vial', 44, 56, 66],
      ['Calendula Petal', 32, 76, 56],
      ['Rosehip Oil', 12, 62, 46],
      ['Hibiscus Root', 346, 52, 38],
      ['Tincture Amber', 30, 68, 40],
      ['Bottle Glass', 162, 34, 32],
      ['Cork Stopper', 32, 32, 58],
      ['Parchment Label', 40, 32, 84],
      ['Inkwell Quill', 228, 28, 22],
      ['Alum Crystal', 196, 24, 82],
    ],
    tiers: [
      {suffixes: ['Dried', 'Pressed', 'Leaf', 'Herb'], hShift: 0, sShift: 4, lTarget: 4, lMode: 'delta'},
      {suffixes: ['Salve', 'Balm', 'Mist', 'Cream'], hShift: 2, sShift: -12, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Extract', 'Drop', 'Tonic', 'Brew'], hShift: -3, sShift: 6, lTarget: -14, lMode: 'delta'},
      {suffixes: ['Elixir', 'Potion', 'Blend', 'Infuse'], hShift: 10, sShift: 6, lTarget: 2, lMode: 'delta', swirl: 'shimmer'},
    ],
  },
];

// Bonus 40-color box (4 rows x 10 = 40) to bring total new colors to exactly 1,000
const CHALKBOARD_40_ROWS: ExtraRawCrayon[][] = [
  // Row 0: Classic Schoolroom White & Warm Chalks
  [
    {name: 'Chalkboard White', hex: '#F7F8F3'},
    {name: 'Dusty Alabaster', hex: '#EDEFE8'},
    {name: 'Warm Lecture', hex: '#F5EFE0'},
    {name: 'Butter Chalk', hex: '#FCEFA8'},
    {name: 'Daffodil Dust', hex: '#F7E07E'},
    {name: 'Crayon Ochre Chalk', hex: '#F0C778'},
    {name: 'Apricot Dust', hex: '#F7C2A0'},
    {name: 'Peach Eraser', hex: '#F5B5A8'},
    {name: 'Salmon Chalk', hex: '#F09D9A'},
    {name: 'Blush Powder', hex: '#F2B9CC'},
  ],
  // Row 1: Cool Pastel Classroom Chalks
  [
    {name: 'Rose Dust', hex: '#E8A5C2'},
    {name: 'Lilac Powder', hex: '#D8BFE8'},
    {name: 'Violet Chalk', hex: '#C6B3EA'},
    {name: 'Periwinkle Dust', hex: '#B9C7F0'},
    {name: 'Powder Blue Chalk', hex: '#A9D2F2'},
    {name: 'Sky Lesson', hex: '#9CDCF2'},
    {name: 'Seafoam Chalk', hex: '#A8E6DC'},
    {name: 'Mint Eraser', hex: '#B0E8C7'},
    {name: 'Sprout Chalk', hex: '#C5EBAA'},
    {name: 'Pistachio Dust', hex: '#D8EDAE'},
  ],
  // Row 2: Bright Sidewalk Chalks
  [
    {name: 'Sidewalk Berry', hex: '#F07898'},
    {name: 'Sidewalk Coral', hex: '#F58572'},
    {name: 'Sidewalk Tangerine', hex: '#FA9E64'},
    {name: 'Sidewalk Sun', hex: '#FCDC5E'},
    {name: 'Sidewalk Lime', hex: '#BCE86B'},
    {name: 'Sidewalk Clover', hex: '#76D693'},
    {name: 'Sidewalk Aqua', hex: '#63D6D6'},
    {name: 'Sidewalk Sky', hex: '#6DC0F5'},
    {name: 'Sidewalk Grape', hex: '#AD8DF0'},
    {name: 'Sidewalk Orchid', hex: '#DF8DE3'},
  ],
  // Row 3: Slate, Board & Eraser Accents
  [
    {name: 'Board Green Deep', hex: '#1E3A2C'},
    {name: 'Classic Chalk Green', hex: '#284C39'},
    {name: 'Dusty Slate Green', hex: '#3D614D'},
    {name: 'Eraser Felt Gray', hex: '#7D827E'},
    {name: 'Tray Aluminum', hex: '#BCC2BE'},
    {name: 'Oak Frame Tan', hex: '#B6895B'},
    {name: 'Walnut Frame', hex: '#6B4A31'},
    {name: 'Dust Cloud Gray', hex: '#CFD4CE'},
    {name: 'Chalk Charcoal', hex: '#3A3E3B'},
    {name: 'Chalk Rainbow Stick', hex: '#FCEFA8', rainbowStops: ['#F7F8F3', '#FCEFA8', '#F2B9CC', '#A9D2F2', '#B0E8C7']},
  ],
];

export const EXTRA_1000_MORE_COLLECTIONS_META: Extra1000MoreCollectionMeta[] = [
  ...EXTRA_1000_BLUEPRINTS.map(
    (bp): Extra1000MoreCollectionMeta => ({
      id: bp.id,
      shortLabel: bp.shortLabel,
      label: bp.label,
      dotBg: bp.dotBg,
      rawRows: buildBoxRows(bp),
    })
  ),
  {
    id: 'chalkboard40',
    shortLabel: 'Chalk 40',
    label: 'Classroom Chalk & Eraser 40',
    dotBg: 'linear-gradient(135deg, #284C39 0%, #F7F8F3 42%, #FCEFA8 72%, #A9D2F2 100%)',
    rawRows: CHALKBOARD_40_ROWS,
  },
];
