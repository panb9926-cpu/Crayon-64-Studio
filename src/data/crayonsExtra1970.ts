import type {ExtraRawCrayon} from './crayonsExtra400';

export type Extra1970CollectionId =
  | 'sakura'
  | 'savanna'
  | 'rainforest'
  | 'glacier'
  | 'volcano'
  | 'reef'
  | 'orchard'
  | 'alpine'
  | 'oasis'
  | 'tundra'
  | 'monsoon'
  | 'carnival'
  | 'steampunk'
  | 'velvet'
  | 'gelato'
  | 'terracotta'
  | 'inkwash'
  | 'stainedglass'
  | 'nebula'
  | 'cyberpunk'
  | 'folklore'
  | 'maritime'
  | 'patisserie'
  | 'bonsai'
  | 'prism'
  | 'meadowlark'
  | 'jewelbox'
  | 'dusk'
  | 'mineral'
  | 'tapestry'
  | 'grand50';

export interface Extra1970CollectionMeta {
  id: Extra1970CollectionId;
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

// Each base anchor is [baseName, hue, sat, light]
type BaseAnchor = readonly [name: string, h: number, s: number, l: number];

interface TierSpec {
  suffixes: readonly string[]; // 1..4 words cycled across the 16 columns
  hShift: number;
  sShift: number;
  lTarget: number; // blended toward or shifted
  lMode: 'abs' | 'delta';
  swirl?: 'analogous' | 'complement' | 'triad' | 'shimmer';
}

interface BoxBlueprint {
  id: Exclude<Extra1970CollectionId, 'grand50'>;
  shortLabel: string;
  label: string;
  dotBg: string;
  anchors: readonly BaseAnchor[]; // 16 curated anchors
  tiers: readonly [TierSpec, TierSpec, TierSpec, TierSpec];
}

function buildBoxRows(bp: BoxBlueprint): ExtraRawCrayon[][] {
  return bp.tiers.map((tier, rowIdx) =>
    bp.anchors.map(([baseName, h, s, l], colIdx) => {
      const hue = (h + tier.hShift + (colIdx % 3 === 1 ? 3 : colIdx % 3 === 2 ? -3 : 0) + 360) % 360;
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
            hslToHex(hue - 26, clamp(sat + 6, 12, 98), clamp(lig - 12, 12, 82)),
            hex,
            hslToHex(hue + 24, clamp(sat + 4, 12, 98), clamp(lig + 10, 18, 92)),
          ];
        } else if (tier.swirl === 'complement') {
          stops = [
            hslToHex(hue, clamp(sat + 8, 15, 98), clamp(lig - 10, 12, 82)),
            hslToHex(hue + 145, clamp(sat + 4, 15, 96), clamp(lig + 6, 20, 88)),
            hslToHex(hue + 180, clamp(sat + 8, 15, 98), clamp(lig - 2, 16, 86)),
          ];
        } else if (tier.swirl === 'triad') {
          stops = [
            hslToHex(hue, clamp(sat + 10, 18, 98), clamp(lig - 6, 14, 80)),
            hslToHex(hue + 120, clamp(sat + 6, 18, 96), clamp(lig + 4, 22, 86)),
            hslToHex(hue + 240, clamp(sat + 6, 18, 96), clamp(lig, 18, 84)),
          ];
        } else {
          // shimmer
          stops = [
            hslToHex(hue - 14, clamp(sat - 6, 8, 94), clamp(lig - 16, 12, 74)),
            hex,
            hslToHex(hue + 12, clamp(sat + 6, 12, 98), clamp(lig + 20, 66, 96)),
            hslToHex(hue + 28, clamp(sat - 2, 10, 95), clamp(lig + 4, 24, 90)),
          ];
        }
        return {name, hex, rainbowStops: stops};
      }

      // Deterministic subtle row distinction for non-swirl rows
      void rowIdx;
      return {name, hex};
    })
  );
}

const BOX_BLUEPRINTS: readonly BoxBlueprint[] = [
  // 1. Sakura & Zen Garden
  {
    id: 'sakura',
    shortLabel: 'Sakura',
    label: 'Sakura & Zen Garden 64',
    dotBg: 'linear-gradient(135deg, #F7B7C8, #C86D8E, #7E9F72)',
    anchors: [
      ['Sakura', 345, 76, 78],
      ['Blossom', 338, 70, 70],
      ['Koi', 16, 84, 56],
      ['Torii', 4, 80, 48],
      ['Lantern', 28, 88, 60],
      ['Yuzu', 48, 86, 62],
      ['Matcha', 92, 40, 46],
      ['Bamboo', 112, 34, 42],
      ['Mossy', 128, 30, 36],
      ['Lotus', 322, 54, 68],
      ['Wisteria', 274, 50, 66],
      ['Kimono', 246, 46, 44],
      ['Indigo', 222, 52, 36],
      ['Teahouse', 30, 34, 42],
      ['Raked', 38, 22, 74],
      ['Origami', 194, 48, 64],
    ],
    tiers: [
      {suffixes: ['Dusk', 'Shadow', 'Ink', 'Root'], hShift: -4, sShift: 4, lTarget: 26, lMode: 'abs'},
      {suffixes: ['Zen', 'Vivid', 'Garden', 'Spring'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Petal', 'Mist', 'Paper', 'Foam'], hShift: 4, sShift: -6, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Swirl', 'Silk', 'Blend', 'Stream'], hShift: 8, sShift: 4, lTarget: 54, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 2. Savanna & Safari Dust
  {
    id: 'savanna',
    shortLabel: 'Savanna',
    label: 'Savanna & Safari Dust 64',
    dotBg: 'linear-gradient(135deg, #A45A2A, #E0A458, #6B7B3A)',
    anchors: [
      ['Acacia', 34, 48, 42],
      ['Baobab', 26, 34, 38],
      ['Serengeti', 42, 62, 54],
      ['Termite', 18, 52, 46],
      ['Ochre', 32, 70, 50],
      ['Giraffe', 38, 66, 56],
      ['Gazelle', 28, 44, 58],
      ['Mirage', 46, 40, 74],
      ['Red Clay', 10, 60, 44],
      ['Dry Grass', 52, 46, 58],
      ['Scrub', 76, 36, 40],
      ['Olive', 88, 34, 38],
      ['Waterhole', 192, 42, 44],
      ['Distant', 214, 30, 52],
      ['Zebra', 220, 8, 28],
      ['Ivory Tusk', 40, 26, 82],
    ],
    tiers: [
      {suffixes: ['Burnt', 'Timber', 'Umber', 'Bark'], hShift: -3, sShift: 4, lTarget: 23, lMode: 'abs'},
      {suffixes: ['Sun', 'Trail', 'Plain', 'Gold'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Dust', 'Haze', 'Chalk', 'Sand'], hShift: 4, sShift: -10, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Horizon', 'Breeze', 'Stripe', 'Dawn'], hShift: -6, sShift: 6, lTarget: 50, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 3. Rainforest Canopy
  {
    id: 'rainforest',
    shortLabel: 'Jungle',
    label: 'Rainforest Canopy 64',
    dotBg: 'linear-gradient(135deg, #13462B, #3DA35D, #FF6F59)',
    anchors: [
      ['Canopy', 142, 54, 28],
      ['Monstera', 132, 48, 34],
      ['Bromeliad', 348, 78, 52],
      ['Toucan', 28, 92, 54],
      ['Macaw', 212, 86, 48],
      ['Orchid', 302, 62, 58],
      ['Dart Frog', 176, 82, 46],
      ['Fern', 112, 46, 40],
      ['Liana', 94, 42, 36],
      ['Cacao', 22, 44, 28],
      ['Papaya', 20, 88, 60],
      ['Passion', 278, 66, 46],
      ['Heliconia', 4, 84, 50],
      ['Raindrop', 194, 54, 62],
      ['Emerald', 156, 68, 38],
      ['Quetzal', 166, 74, 42],
    ],
    tiers: [
      {suffixes: ['Deep', 'Night', 'Floor', 'Shade'], hShift: -5, sShift: 6, lTarget: 20, lMode: 'abs'},
      {suffixes: ['Lush', 'Wild', 'Tropic', 'Leaf'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Dew', 'Cloud', 'Spray', 'Shoot'], hShift: 5, sShift: -6, lTarget: 78, lMode: 'abs'},
      {suffixes: ['Plume', 'Canopy', 'Prism', 'Mist'], hShift: 12, sShift: 10, lTarget: 46, lMode: 'abs', swirl: 'triad'},
    ],
  },
  // 4. Arctic Glacier & Fjord
  {
    id: 'glacier',
    shortLabel: 'Glacier',
    label: 'Arctic Glacier & Fjord 64',
    dotBg: 'linear-gradient(135deg, #102A43, #3E92CC, #D9F2F7)',
    anchors: [
      ['Fjord', 206, 54, 34],
      ['Glacier', 196, 64, 58],
      ['Iceberg', 188, 52, 72],
      ['Crevasse', 214, 72, 40],
      ['Pack Ice', 202, 32, 82],
      ['Narwhal', 218, 22, 44],
      ['Beluga', 198, 18, 86],
      ['Polar', 224, 42, 48],
      ['Rime', 184, 28, 78],
      ['Driftwood', 30, 18, 48],
      ['Kelp', 168, 36, 30],
      ['Tundra', 84, 20, 44],
      ['Caribou', 26, 26, 46],
      ['Boreal', 158, 62, 46],
      ['Sleet', 210, 16, 66],
      ['Hailstone', 220, 12, 76],
    ],
    tiers: [
      {suffixes: ['Abyss', 'Trench', 'Depth', 'Slate'], hShift: -3, sShift: 4, lTarget: 22, lMode: 'abs'},
      {suffixes: ['Crisp', 'Nordic', 'Arctic', 'Cold'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Flake', 'Frost', 'Shear', 'Drift'], hShift: 4, sShift: -6, lTarget: 86, lMode: 'abs'},
      {suffixes: ['Sheen', 'Aurora', 'Glint', 'Prism'], hShift: -10, sShift: 12, lTarget: 62, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 5. Volcano & Obsidian Glow
  {
    id: 'volcano',
    shortLabel: 'Volcano',
    label: 'Volcano & Obsidian Glow 64',
    dotBg: 'linear-gradient(135deg, #1B181A, #C1292E, #F79824)',
    anchors: [
      ['Obsidian', 260, 10, 18],
      ['Basalt', 220, 12, 26],
      ['Magma', 12, 92, 46],
      ['Lava', 20, 96, 52],
      ['Cinder', 8, 42, 34],
      ['Sulfur', 54, 86, 52],
      ['Caldera', 356, 72, 38],
      ['Pumice', 32, 16, 66],
      ['Ember', 26, 94, 56],
      ['Ashfall', 208, 8, 52],
      ['Scorpion', 16, 78, 42],
      ['Fissure', 348, 84, 44],
      ['Pyrite', 46, 70, 50],
      ['Scoria', 4, 34, 30],
      ['Flare', 36, 98, 58],
      ['Char', 0, 6, 22],
    ],
    tiers: [
      {suffixes: ['Cooled', 'Core', 'Crater', 'Crust'], hShift: -4, sShift: -6, lTarget: 18, lMode: 'abs'},
      {suffixes: ['Molten', 'Rift', 'Blast', 'Surge'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Plume', 'Smoke', 'Ash', 'Soot'], hShift: 5, sShift: -18, lTarget: 72, lMode: 'abs'},
      {suffixes: ['Vein', 'Erupt', 'Glow', 'Spark'], hShift: 10, sShift: 10, lTarget: 48, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 6. Lagoon & Sea Anemone
  {
    id: 'reef',
    shortLabel: 'Lagoon',
    label: 'Lagoon & Sea Anemone 64',
    dotBg: 'linear-gradient(135deg, #007F91, #36D1DC, #FF8370)',
    anchors: [
      ['Anemone', 342, 82, 62],
      ['Lagoon', 184, 76, 48],
      ['Atoll', 172, 68, 52],
      ['Starfish', 14, 86, 58],
      ['Urchin', 274, 56, 38],
      ['Conch', 20, 74, 72],
      ['Manta', 208, 48, 34],
      ['Parrotfish', 162, 76, 48],
      ['Sea Fan', 352, 72, 54],
      ['Nautilus', 34, 50, 72],
      ['Brain Coral', 44, 62, 60],
      ['Clownfish', 24, 94, 54],
      ['Sponge', 48, 84, 56],
      ['Tidepool', 194, 62, 42],
      ['Foam', 180, 32, 86],
      ['Current', 202, 74, 46],
    ],
    tiers: [
      {suffixes: ['Deep', 'Shelf', 'Grotto', 'Cave'], hShift: -4, sShift: 6, lTarget: 26, lMode: 'abs'},
      {suffixes: ['Clear', 'Reef', 'Tide', 'Wave'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Salt', 'Bubble', 'Pale', 'Drift'], hShift: 4, sShift: -6, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Ripple', 'Swim', 'Swirl', 'Sparkle'], hShift: -12, sShift: 8, lTarget: 56, lMode: 'abs', swirl: 'complement'},
    ],
  },
  // 7. Autumn Orchard & Harvest
  {
    id: 'orchard',
    shortLabel: 'Orchard',
    label: 'Autumn Orchard & Harvest 64',
    dotBg: 'linear-gradient(135deg, #8F250C, #D97706, #6C7A33)',
    anchors: [
      ['Apple', 356, 76, 46],
      ['Cider', 28, 72, 48],
      ['Pumpkin', 24, 90, 50],
      ['Gourd', 40, 68, 52],
      ['Acorn', 28, 44, 34],
      ['Chestnut', 14, 54, 32],
      ['Maple', 8, 82, 46],
      ['Cornhusk', 48, 58, 66],
      ['Fig', 302, 34, 36],
      ['Pear', 72, 54, 52],
      ['Quince', 46, 74, 58],
      ['Plum Pie', 322, 48, 38],
      ['Hayride', 42, 62, 58],
      ['Cranberry', 344, 74, 38],
      ['Birch', 36, 20, 76],
      ['Flannel', 6, 56, 42],
    ],
    tiers: [
      {suffixes: ['Mull', 'Crisp', 'Cellar', 'Loam'], hShift: -3, sShift: 4, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Fresh', 'Picked', 'Ripe', 'Gold'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Cream', 'Glaze', 'Steam', 'Frost'], hShift: 4, sShift: -10, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Jam', 'Patch', 'Plaid', 'Blend'], hShift: 8, sShift: 4, lTarget: 48, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 8. Alpine Peak & Edelweiss
  {
    id: 'alpine',
    shortLabel: 'Alpine',
    label: 'Alpine Peak & Edelweiss 64',
    dotBg: 'linear-gradient(135deg, #2C4A3E, #7CA5B8, #F2E9DC)',
    anchors: [
      ['Edelweiss', 52, 22, 86],
      ['Chalet', 26, 42, 36],
      ['Spruce', 152, 38, 28],
      ['Larch', 40, 62, 48],
      ['Summit', 208, 26, 62],
      ['Granite', 216, 10, 46],
      ['Gentian', 228, 74, 46],
      ['Alpenglow', 342, 68, 72],
      ['Gondola', 4, 72, 46],
      ['Matterhorn', 202, 24, 52],
      ['Fir Needle', 138, 36, 32],
      ['Cowbell', 42, 66, 54],
      ['Meadow', 96, 38, 48],
      ['Scree', 34, 14, 58],
      ['Ibex', 28, 22, 44],
      ['Snowpack', 198, 28, 86],
    ],
    tiers: [
      {suffixes: ['Ridge', 'Crag', 'Shadow', 'Timber'], hShift: -3, sShift: 2, lTarget: 24, lMode: 'abs'},
      {suffixes: ['High', 'Clear', 'Alpine', 'Crest'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Cloud', 'Drift', 'Chalk', 'Lift'], hShift: 4, sShift: -8, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Glow', 'Pass', 'Trail', 'Echo'], hShift: -10, sShift: 8, lTarget: 54, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 9. Desert Oasis & Mirage
  {
    id: 'oasis',
    shortLabel: 'Oasis',
    label: 'Desert Oasis & Mirage 64',
    dotBg: 'linear-gradient(135deg, #B5651D, #2A9D8F, #F3D5A5)',
    anchors: [
      ['Date Palm', 118, 36, 36],
      ['Dune', 36, 58, 64],
      ['Sandstone', 22, 54, 54],
      ['Oasis', 176, 62, 42],
      ['Henna', 14, 68, 38],
      ['Camel', 34, 42, 56],
      ['Cactus', 136, 38, 40],
      ['Agave', 166, 32, 48],
      ['Saffron', 42, 88, 52],
      ['Caravan', 26, 48, 44],
      ['Turquoise', 180, 68, 46],
      ['Lapis', 224, 64, 38],
      ['Salt Flat', 48, 18, 86],
      ['Sirocco', 18, 64, 62],
      ['Adobe', 20, 40, 62],
      ['Nomad', 346, 52, 42],
    ],
    tiers: [
      {suffixes: ['Night', 'Spice', 'Gorge', 'Shade'], hShift: -3, sShift: 6, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Warm', 'Bright', 'Pool', 'Sun'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Sand', 'Veil', 'Pale', 'Grain'], hShift: 4, sShift: -10, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Shimmer', 'Bazaar', 'Drift', 'Silk'], hShift: 12, sShift: 8, lTarget: 52, lMode: 'abs', swirl: 'complement'},
    ],
  },
  // 10. Tundra Lichen & Birch
  {
    id: 'tundra',
    shortLabel: 'Tundra',
    label: 'Tundra Lichen & Birch 64',
    dotBg: 'linear-gradient(135deg, #4A5759, #9EB3A8, #C9A66B)',
    anchors: [
      ['Lichen', 84, 24, 58],
      ['Silver Birch', 44, 14, 78],
      ['Permafrost', 200, 26, 56],
      ['Peat', 24, 28, 30],
      ['Cloudberry', 32, 76, 58],
      ['Crowberry', 258, 28, 28],
      ['Willow', 92, 22, 52],
      ['Ptarmigan', 38, 16, 84],
      ['Sedge', 62, 28, 48],
      ['Bog Myrtle', 142, 24, 38],
      ['Reindeer', 28, 22, 46],
      ['Quartzite', 214, 12, 68],
      ['Bearberry', 350, 56, 44],
      ['Tarn', 194, 34, 42],
      ['Thaw', 184, 24, 62],
      ['Shingle', 28, 12, 52],
    ],
    tiers: [
      {suffixes: ['Frozen', 'Bog', 'Loam', 'Dusk'], hShift: -4, sShift: 2, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Field', 'Patch', 'Moss', 'Stem'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Haze', 'Rime', 'Wool', 'Down'], hShift: 4, sShift: -6, lTarget: 83, lMode: 'abs'},
      {suffixes: ['Weave', 'Tuft', 'Loom', 'Sweep'], hShift: 8, sShift: 6, lTarget: 50, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 11. Monsoon Cloud & Slate
  {
    id: 'monsoon',
    shortLabel: 'Monsoon',
    label: 'Monsoon Cloud & Slate 64',
    dotBg: 'linear-gradient(135deg, #2B3A4A, #5B8291, #C2D3DA)',
    anchors: [
      ['Thunder', 222, 26, 30],
      ['Slate', 214, 18, 42],
      ['Drizzle', 200, 26, 62],
      ['Puddle', 196, 32, 46],
      ['Stormcloud', 228, 18, 36],
      ['Lightning', 52, 86, 74],
      ['Raincoat', 44, 88, 54],
      ['Gutter', 210, 12, 52],
      ['Wet Asphalt', 220, 8, 28],
      ['Mistline', 192, 20, 76],
      ['Tea Steam', 38, 18, 82],
      ['Umbrella', 348, 58, 46],
      ['Cobble', 24, 10, 48],
      ['Squall', 188, 36, 38],
      ['Nimbus', 218, 16, 66],
      ['Ozone', 178, 42, 58],
    ],
    tiers: [
      {suffixes: ['Heavy', 'Night', 'Dark', 'Soak'], hShift: -3, sShift: 4, lTarget: 20, lMode: 'abs'},
      {suffixes: ['Shower', 'Storm', 'Wet', 'Cool'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Vapor', 'Fog', 'Silver', 'Drop'], hShift: 4, sShift: -6, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Streak', 'Flash', 'Glass', 'Echo'], hShift: -8, sShift: 10, lTarget: 52, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 12. Carnival & Circus Lights
  {
    id: 'carnival',
    shortLabel: 'Carnival',
    label: 'Carnival & Circus Lights 64',
    dotBg: 'linear-gradient(135deg, #E63946, #FFB703, #219EBC)',
    anchors: [
      ['Big Top', 356, 84, 50],
      ['Marquee', 42, 96, 54],
      ['Spun Pink', 332, 86, 74],
      ['Balloons', 202, 88, 54],
      ['Carousel', 284, 72, 58],
      ['Ticket', 38, 78, 66],
      ['Pennant', 14, 92, 54],
      ['Confetti', 164, 78, 52],
      ['Juggler', 228, 78, 52],
      ['Popcorn', 50, 88, 72],
      ['Ribbon', 318, 80, 56],
      ['Ferris', 190, 82, 48],
      ['Midway', 26, 94, 52],
      ['Spotter', 56, 94, 62],
      ['Stilt', 142, 68, 44],
      ['Ta-Da', 262, 74, 56],
    ],
    tiers: [
      {suffixes: ['Evening', 'Velvet', 'Booth', 'Curtain'], hShift: -3, sShift: 2, lTarget: 28, lMode: 'abs'},
      {suffixes: ['Show', 'Pop', 'Bright', 'Cheer'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Sugar', 'Cloud', 'Candy', 'Cream'], hShift: 4, sShift: -4, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Spin', 'Burst', 'Parade', 'Swirl'], hShift: 10, sShift: 8, lTarget: 54, lMode: 'abs', swirl: 'triad'},
    ],
  },
  // 13. Copper, Brass & Steam
  {
    id: 'steampunk',
    shortLabel: 'Brass',
    label: 'Copper, Brass & Steam 64',
    dotBg: 'linear-gradient(135deg, #5A3A22, #C68B59, #5F9E8F)',
    anchors: [
      ['Copper', 20, 68, 44],
      ['Brass', 42, 64, 48],
      ['Bronze', 30, 54, 38],
      ['Patina', 164, 42, 48],
      ['Pewter', 216, 10, 54],
      ['Gearbox', 28, 36, 30],
      ['Rivet', 210, 14, 38],
      ['Boiler', 16, 40, 28],
      ['Steam', 40, 16, 82],
      ['Coal', 220, 8, 22],
      ['Goggle', 36, 70, 56],
      ['Clockwork', 44, 58, 42],
      ['Tarnish', 178, 26, 36],
      ['Saddle', 24, 48, 36],
      ['Aether', 190, 54, 56],
      ['Gauge', 4, 62, 44],
    ],
    tiers: [
      {suffixes: ['Forged', 'Aged', 'Oil', 'Heavy'], hShift: -3, sShift: 2, lTarget: 22, lMode: 'abs'},
      {suffixes: ['Polished', 'Burnish', 'Cast', 'Coin'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Foil', 'Brushed', 'Vapor', 'Satin'], hShift: 4, sShift: -10, lTarget: 76, lMode: 'abs'},
      {suffixes: ['Alloy', 'Verdigris', 'Filigree', 'Glint'], hShift: 10, sShift: 6, lTarget: 50, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 14. Velvet Theater & Curtain
  {
    id: 'velvet',
    shortLabel: 'Theater',
    label: 'Velvet Theater & Curtain 64',
    dotBg: 'linear-gradient(135deg, #560BAD, #800F2F, #E0B15A)',
    anchors: [
      ['Curtain', 348, 74, 32],
      ['Balcony', 24, 38, 30],
      ['Gilt', 44, 72, 56],
      ['Footlight', 48, 90, 68],
      ['Opera', 322, 62, 34],
      ['Chandelier', 42, 60, 74],
      ['Encore', 278, 52, 40],
      ['Box Seat', 356, 68, 36],
      ['Plush', 298, 48, 36],
      ['Playbill', 38, 40, 82],
      ['Limelight', 74, 72, 58],
      ['Proscenium', 30, 48, 42],
      ['Aisle', 228, 38, 28],
      ['Loge', 12, 54, 34],
      ['Mezzanine', 252, 40, 34],
      ['Tassel', 38, 76, 52],
    ],
    tiers: [
      {suffixes: ['Wing', 'Backstage', 'Shadow', 'Dark'], hShift: -4, sShift: 6, lTarget: 18, lMode: 'abs'},
      {suffixes: ['Velvet', 'Grand', 'Royal', 'Stage'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Drape', 'Foyer', 'Gossamer', 'Trim'], hShift: 4, sShift: -8, lTarget: 78, lMode: 'abs'},
      {suffixes: ['Shimmer', 'Brocade', 'Finale', 'Sweep'], hShift: -8, sShift: 10, lTarget: 46, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 15. Gelato & Sorbet Bar
  {
    id: 'gelato',
    shortLabel: 'Gelato',
    label: 'Gelato & Sorbet Bar 64',
    dotBg: 'linear-gradient(135deg, #F6A6B2, #FDE2A3, #98D7C2)',
    anchors: [
      ['Pistachio', 94, 42, 66],
      ['Stracciatella', 36, 30, 84],
      ['Blood Orange', 14, 86, 56],
      ['Amarena', 344, 68, 40],
      ['Limoncello', 54, 90, 68],
      ['Fragola', 350, 78, 62],
      ['Bacio', 24, 46, 32],
      ['Tiramisu', 30, 36, 48],
      ['Melone', 24, 84, 70],
      ['Mirtillo', 254, 52, 48],
      ['Fior', 42, 34, 88],
      ['Cassis', 302, 52, 38],
      ['Menta', 158, 56, 68],
      ['Pesca', 18, 86, 76],
      ['Mandorla', 36, 42, 74],
      ['Espresso', 20, 34, 24],
    ],
    tiers: [
      {suffixes: ['Drizzle', 'Core', 'Chip', 'Fudge'], hShift: -3, sShift: 4, lTarget: 32, lMode: 'abs'},
      {suffixes: ['Gelato', 'Fresh', 'Sorbet', 'Cup'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Whip', 'Swirl Tip', 'Foam', 'Milk'], hShift: 4, sShift: -6, lTarget: 86, lMode: 'abs'},
      {suffixes: ['Ripple', 'Cone', 'Float', 'Marble'], hShift: 12, sShift: 8, lTarget: 62, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 16. Terracotta & Sunbaked Clay
  {
    id: 'terracotta',
    shortLabel: 'Clay',
    label: 'Terracotta & Sunbaked Clay 64',
    dotBg: 'linear-gradient(135deg, #8B3A2A, #D27D56, #E9C89B)',
    anchors: [
      ['Terracotta', 16, 56, 48],
      ['Tuscan', 22, 62, 50],
      ['Sienna', 18, 58, 40],
      ['Umber', 26, 38, 30],
      ['Cotta', 12, 52, 56],
      ['Kiln Red', 6, 60, 44],
      ['Red Earth', 8, 48, 36],
      ['Raw Clay', 28, 34, 62],
      ['Bisque', 26, 42, 76],
      ['Plaster', 34, 26, 84],
      ['Stucco', 38, 32, 78],
      ['Roof Tile', 14, 64, 46],
      ['Olive Oil', 68, 42, 42],
      ['Fig Orchard', 104, 30, 38],
      ['Cypress', 132, 26, 28],
      ['Warm Lime', 42, 30, 72],
    ],
    tiers: [
      {suffixes: ['Fired', 'Deep', 'Shadow', 'Oven'], hShift: -3, sShift: 4, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Sun', 'Baked', 'Pot', 'Vessel'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Earth', 'Slip', 'Wash', 'Chalk'], hShift: 4, sShift: -10, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Mottle', 'Tile', 'Mosaic', 'Swirl'], hShift: 8, sShift: 6, lTarget: 50, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 17. Calligraphy & Ink Wash
  {
    id: 'inkwash',
    shortLabel: 'Ink Wash',
    label: 'Calligraphy & Ink Wash 64',
    dotBg: 'linear-gradient(135deg, #1B1E23, #5D6D7E, #D5D0C5)',
    anchors: [
      ['Sumi', 220, 8, 16],
      ['Carbon', 210, 6, 22],
      ['Sepia', 28, 34, 32],
      ['Walnut', 26, 32, 38],
      ['Iron Gall', 240, 14, 26],
      ['Indigo Ink', 226, 48, 30],
      ['Pine Soot', 180, 10, 24],
      ['Vermilion', 4, 82, 48],
      ['Cinnabar', 8, 76, 46],
      ['Parchment', 40, 34, 82],
      ['Rice Paper', 42, 24, 90],
      ['Vellum', 38, 30, 84],
      ['Quill', 32, 16, 56],
      ['Blot', 214, 16, 40],
      ['Seal Wax', 354, 72, 40],
      ['Nib Steel', 210, 14, 58],
    ],
    tiers: [
      {suffixes: ['Dense', 'Heavy', 'Thick', 'Pure'], hShift: -2, sShift: 0, lTarget: 16, lMode: 'abs'},
      {suffixes: ['Stroke', 'Dip', 'Line', 'Brush'], hShift: 0, sShift: 4, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Dilute', 'Fade', 'Bleed', 'Sheet'], hShift: 4, sShift: -8, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Gradient', 'Scroll', 'Marbled', 'Drift'], hShift: 6, sShift: 2, lTarget: 46, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 18. Stained Glass Cathedral
  {
    id: 'stainedglass',
    shortLabel: 'Glass',
    label: 'Stained Glass Cathedral 64',
    dotBg: 'linear-gradient(135deg, #1D3557, #E63946, #F4D35E)',
    anchors: [
      ['Rose Ruby', 352, 86, 46],
      ['Chartres', 220, 84, 44],
      ['Amber Lead', 36, 92, 52],
      ['Emerald Pane', 150, 78, 36],
      ['Amethyst', 274, 70, 44],
      ['Cobalt Pane', 214, 86, 40],
      ['Topaz Glass', 44, 90, 54],
      ['Turquoise Pane', 184, 82, 44],
      ['Crimson Pane', 344, 82, 40],
      ['Sapphire Pane', 234, 80, 42],
      ['Citrine Pane', 52, 92, 56],
      ['Plum Glass', 298, 64, 38],
      ['Teal Pane', 174, 74, 38],
      ['Lead Came', 216, 10, 24],
      ['Sunbeam', 48, 94, 76],
      ['Clerestory', 200, 68, 64],
    ],
    tiers: [
      {suffixes: ['Vault', 'Nave', 'Night', 'Dark'], hShift: -3, sShift: 6, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Lit', 'Vivid', 'Clear', 'Pane'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Tint', 'Glow', 'Wash', 'Ray'], hShift: 4, sShift: -6, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Window', 'Halo', 'Mosaic', 'Prism'], hShift: 14, sShift: 10, lTarget: 48, lMode: 'abs', swirl: 'triad'},
    ],
  },
  // 19. Deep Nebula & Starlight
  {
    id: 'nebula',
    shortLabel: 'Nebula',
    label: 'Deep Nebula & Starlight 64',
    dotBg: 'linear-gradient(135deg, #0D1321, #7B2CBF, #4CC9F0)',
    anchors: [
      ['Andromeda', 252, 62, 34],
      ['Orion', 228, 72, 40],
      ['Carina', 328, 78, 52],
      ['Crab', 194, 80, 48],
      ['Helix', 172, 76, 46],
      ['Lagoon Gas', 344, 74, 54],
      ['Veil', 208, 84, 54],
      ['Supernova', 24, 96, 56],
      ['Quasar', 284, 82, 58],
      ['Pulsar', 186, 92, 56],
      ['Red Giant', 8, 88, 46],
      ['Blue Dwarf', 214, 90, 64],
      ['Starfield', 238, 46, 22],
      ['Astral', 268, 68, 52],
      ['Eclipse', 300, 40, 26],
      ['Stardust', 48, 82, 74],
    ],
    tiers: [
      {suffixes: ['Void', 'Rift', 'Abyss', 'Deep'], hShift: -4, sShift: 6, lTarget: 18, lMode: 'abs'},
      {suffixes: ['Flare', 'Pulse', 'Core', 'Beam'], hShift: 0, sShift: 10, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Gas', 'Halo', 'Trail', 'Spark'], hShift: 6, sShift: -4, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Cloud', 'Drift', 'Spiral', 'Swirl'], hShift: 18, sShift: 12, lTarget: 50, lMode: 'abs', swirl: 'complement'},
    ],
  },
  // 20. Cyber Neon & Rainy Alley
  {
    id: 'cyberpunk',
    shortLabel: 'Cyber',
    label: 'Cyber Neon & Rainy Alley 64',
    dotBg: 'linear-gradient(135deg, #0B0C1A, #FF006E, #00F5D4)',
    anchors: [
      ['Holo Pink', 330, 96, 56],
      ['Arc Cyan', 182, 96, 50],
      ['Volt Lime', 96, 94, 50],
      ['Pulse Amber', 36, 98, 54],
      ['Grid Purple', 274, 90, 56],
      ['Blade Blue', 206, 96, 52],
      ['Laser Coral', 6, 96, 58],
      ['Synth Teal', 166, 94, 46],
      ['Acid Yellow', 58, 96, 52],
      ['Alley Night', 238, 42, 18],
      ['Chrome Wet', 204, 22, 66],
      ['LED Rose', 346, 94, 58],
      ['Fiber Blue', 224, 92, 54],
      ['Signal Mint', 148, 92, 52],
      ['Drone Gray', 216, 14, 38],
      ['Wire Magenta', 306, 94, 56],
    ],
    tiers: [
      {suffixes: ['Low', 'Dark', 'Shadow', 'Back'], hShift: -4, sShift: 2, lTarget: 22, lMode: 'abs'},
      {suffixes: ['Max', 'Amp', 'Hyper', 'Neon'], hShift: 0, sShift: 10, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Glow', 'Flash', 'Tint', 'Mist'], hShift: 5, sShift: -4, lTarget: 78, lMode: 'abs'},
      {suffixes: ['Glitch', 'Flux', 'Scan', 'Wave'], hShift: 16, sShift: 12, lTarget: 52, lMode: 'abs', swirl: 'complement'},
    ],
  },
  // 21. Storybook & Folklore
  {
    id: 'folklore',
    shortLabel: 'Fable',
    label: 'Storybook & Folklore 64',
    dotBg: 'linear-gradient(135deg, #2D5A27, #C8553D, #724E91)',
    anchors: [
      ['Toadstool', 4, 78, 48],
      ['Pixie', 152, 62, 60],
      ['Dragon', 142, 56, 30],
      ['Unicorn', 318, 72, 78],
      ['Wizard', 248, 62, 38],
      ['Mermaid', 176, 66, 48],
      ['Goblin', 92, 48, 38],
      ['Wisp Lantern', 38, 90, 58],
      ['Thistle', 284, 38, 52],
      ['Cloak', 350, 70, 34],
      ['Castle', 216, 16, 56],
      ['Chalice', 44, 78, 54],
      ['Parchment', 40, 42, 82],
      ['Cottage', 26, 46, 52],
      ['Griffin', 34, 60, 46],
      ['Beanstalk', 112, 56, 42],
    ],
    tiers: [
      {suffixes: ['Cave', 'Hex', 'Wood', 'Deep'], hShift: -3, sShift: 4, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Tale', 'Charm', 'Bright', 'Spell'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Dew', 'Dream', 'Wing', 'Mist'], hShift: 4, sShift: -6, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Fable', 'Wand', 'Scroll', 'Swirl'], hShift: 10, sShift: 8, lTarget: 52, lMode: 'abs', swirl: 'triad'},
    ],
  },
  // 22. Maritime Signal & Sail
  {
    id: 'maritime',
    shortLabel: 'Sail',
    label: 'Maritime Signal & Sail 64',
    dotBg: 'linear-gradient(135deg, #102542, #F87060, #CDD7D6)',
    anchors: [
      ['Navy Brass', 216, 64, 24],
      ['Signal Red', 4, 84, 48],
      ['Buoy', 24, 92, 54],
      ['Beacon', 46, 94, 58],
      ['Canvas', 40, 26, 82],
      ['Rope', 34, 38, 58],
      ['Anchor', 212, 16, 34],
      ['Compass', 42, 56, 50],
      ['Deep Sea', 202, 74, 30],
      ['Harbor', 196, 48, 44],
      ['Life Ring', 12, 86, 56],
      ['Lighthouse', 356, 72, 46],
      ['Teak Deck', 26, 46, 38],
      ['Chart', 184, 32, 66],
      ['Hull', 222, 42, 34],
      ['Spume', 192, 22, 86],
    ],
    tiers: [
      {suffixes: ['Deep', 'Storm', 'Night', 'Hold'], hShift: -3, sShift: 4, lTarget: 20, lMode: 'abs'},
      {suffixes: ['Flag', 'Crisp', 'Bright', 'Port'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Sail', 'Spray', 'Foam', 'Fog'], hShift: 4, sShift: -8, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Pennant', 'Wake', 'Knot', 'Stripe'], hShift: -10, sShift: 8, lTarget: 50, lMode: 'abs', swirl: 'complement'},
    ],
  },
  // 23. Patisserie & Macaron
  {
    id: 'patisserie',
    shortLabel: 'Macaron',
    label: 'Patisserie & Macaron 64',
    dotBg: 'linear-gradient(135deg, #E8A0BF, #F5D9A6, #9FD8CB)',
    anchors: [
      ['Rose Shell', 342, 68, 76],
      ['Lavender Shell', 274, 50, 74],
      ['Salted Caramel', 30, 68, 54],
      ['Praline', 26, 48, 44],
      ['Ganache', 18, 36, 24],
      ['Meringue', 42, 30, 90],
      ['Yuzu Curd', 50, 88, 66],
      ['Framboise', 346, 76, 52],
      ['Matcha Shell', 96, 36, 62],
      ['Earlgrey', 220, 14, 58],
      ['Custard', 44, 78, 78],
      ['Brioche', 34, 68, 62],
      ['Marzipan', 40, 44, 78],
      ['Blueberry Jam', 246, 52, 42],
      ['Sugar Dust', 36, 24, 92],
      ['Glace', 178, 52, 74],
    ],
    tiers: [
      {suffixes: ['Bake', 'Crust', 'Rich', 'Dark'], hShift: -3, sShift: 4, lTarget: 30, lMode: 'abs'},
      {suffixes: ['Sweet', 'Shell', 'Glaze', 'Fill'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Cream', 'Frost', 'Icing', 'Blush'], hShift: 4, sShift: -6, lTarget: 86, lMode: 'abs'},
      {suffixes: ['Ribbon', 'Swirl', 'Layer', 'Duo'], hShift: 10, sShift: 8, lTarget: 64, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 24. Bonsai, Cedar & Stone
  {
    id: 'bonsai',
    shortLabel: 'Bonsai',
    label: 'Bonsai, Cedar & Stone 64',
    dotBg: 'linear-gradient(135deg, #344E41, #84A98C, #7F5539)',
    anchors: [
      ['Cedar', 22, 46, 36],
      ['Hinoki', 36, 48, 58],
      ['Juniper', 148, 36, 32],
      ['Maple Leaf', 10, 68, 44],
      ['Azalea', 332, 62, 58],
      ['Black Pine', 136, 30, 24],
      ['River Rock', 210, 10, 48],
      ['Basalt Tray', 220, 10, 26],
      ['Gravel', 38, 12, 72],
      ['Bamboo Cane', 72, 34, 52],
      ['Sphagnum', 84, 38, 40],
      ['Teapot', 16, 34, 34],
      ['Celadon', 152, 26, 66],
      ['Moss Ball', 112, 36, 36],
      ['Wabi', 34, 24, 54],
      ['Sabi', 180, 16, 44],
    ],
    tiers: [
      {suffixes: ['Shade', 'Root', 'Bark', 'Aged'], hShift: -3, sShift: 2, lTarget: 22, lMode: 'abs'},
      {suffixes: ['Trim', 'Leaf', 'Twig', 'Stone'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Sand', 'Mist', 'Pale', 'Dust'], hShift: 4, sShift: -8, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Glaze', 'Weave', 'Vein', 'Grain'], hShift: 8, sShift: 6, lTarget: 48, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 25. Opal, Pearl & Iridescent
  {
    id: 'prism',
    shortLabel: 'Opal',
    label: 'Opal, Pearl & Iridescent 64',
    dotBg: 'linear-gradient(135deg, #FDE2E4, #BEE1E6, #E2ECE9, #D7C2F0)',
    anchors: [
      ['Opal', 196, 56, 80],
      ['Pearl', 38, 30, 88],
      ['Moonstone', 218, 48, 82],
      ['Abalone', 174, 54, 58],
      ['Nacre', 322, 42, 84],
      ['Labradorite', 210, 44, 48],
      ['Soap Bubble', 292, 58, 80],
      ['Prism Sky', 202, 74, 78],
      ['Angel Aura', 260, 62, 84],
      ['Rose Quartz', 344, 56, 80],
      ['Sunstone', 22, 76, 70],
      ['Beryl', 148, 48, 76],
      ['Chrome Mint', 162, 58, 72],
      ['Lilac Foil', 284, 54, 78],
      ['Iced Gold', 48, 66, 80],
      ['Prism Mist', 234, 46, 84],
    ],
    tiers: [
      {suffixes: ['Flashing', 'Deep', 'Base', 'Core'], hShift: -4, sShift: 6, lTarget: 42, lMode: 'abs'},
      {suffixes: ['Glow', 'Luster', 'Gleam', 'Sheen'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Veil', 'Cloud', 'Frost', 'Glaze'], hShift: 5, sShift: -6, lTarget: 88, lMode: 'abs'},
      {suffixes: ['Shift', 'Halo', 'Fire', 'Aura'], hShift: 14, sShift: 12, lTarget: 68, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 26. Prairie Sky & Wild Oat
  {
    id: 'meadowlark',
    shortLabel: 'Prairie',
    label: 'Prairie Sky & Wild Oat 64',
    dotBg: 'linear-gradient(135deg, #4F7CAC, #C09A5E, #84A57B)',
    anchors: [
      ['Wild Oat', 44, 46, 68],
      ['Prairie Sky', 206, 62, 62],
      ['Meadowlark', 50, 88, 56],
      ['Bison', 26, 36, 30],
      ['Sage', 112, 22, 52],
      ['Bluestem', 216, 32, 48],
      ['Coneflower', 318, 52, 58],
      ['Milkweed', 348, 28, 72],
      ['Sunlit Hay', 46, 62, 64],
      ['Barn Red', 4, 62, 38],
      ['Fencepost', 28, 22, 46],
      ['Cottonwood', 78, 32, 58],
      ['Flint', 210, 12, 42],
      ['Aster', 262, 48, 60],
      ['Golden Oat', 38, 68, 56],
      ['Windmill', 202, 18, 68],
    ],
    tiers: [
      {suffixes: ['Timber', 'Dusk', 'Root', 'Loam'], hShift: -3, sShift: 4, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Open', 'Field', 'Breeze', 'Wide'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Pale', 'Dawn', 'Chalk', 'Cloud'], hShift: 4, sShift: -8, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Drift', 'Wave', 'Sweep', 'Plain'], hShift: 8, sShift: 6, lTarget: 54, lMode: 'abs', swirl: 'analogous'},
    ],
  },
  // 27. Velvet Jewel Box
  {
    id: 'jewelbox',
    shortLabel: 'Jewel Box',
    label: 'Velvet Jewel Box 64',
    dotBg: 'linear-gradient(135deg, #6B0F1A, #0E4D64, #D4AF37)',
    anchors: [
      ['Garnet', 352, 74, 34],
      ['Imperial Jade', 152, 64, 36],
      ['Royal Blue', 226, 78, 38],
      ['Tourmaline', 332, 68, 46],
      ['Tanzanite', 246, 62, 44],
      ['Spinel', 344, 82, 52],
      ['Zircon', 188, 76, 46],
      ['Peridot', 82, 72, 46],
      ['Champagne', 40, 48, 74],
      ['White Gold', 44, 24, 82],
      ['Rose Gold', 14, 52, 68],
      ['Antique Gold', 42, 66, 48],
      ['Alexandrite', 170, 54, 38],
      ['Kunzite', 310, 56, 70],
      ['Aventurine', 140, 48, 42],
      ['Onyx', 228, 12, 18],
    ],
    tiers: [
      {suffixes: ['Facet', 'Shadow', 'Depth', 'Case'], hShift: -3, sShift: 6, lTarget: 22, lMode: 'abs'},
      {suffixes: ['Cut', 'Crown', 'Gem', 'Spark'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Polished', 'Light', 'Pale', 'Sheen'], hShift: 4, sShift: -6, lTarget: 80, lMode: 'abs'},
      {suffixes: ['Glisten', 'Cabochon', 'Band', 'Aura'], hShift: 12, sShift: 8, lTarget: 50, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 28. Twilight Horizon & Amber
  {
    id: 'dusk',
    shortLabel: 'Twilight',
    label: 'Twilight Horizon & Amber 64',
    dotBg: 'linear-gradient(135deg, #242038, #9067C6, #F7B267)',
    anchors: [
      ['Afterglow', 16, 86, 62],
      ['Amber Sky', 34, 92, 58],
      ['Dusk Rose', 338, 62, 58],
      ['Evenfall', 278, 46, 42],
      ['Nightfall', 244, 48, 28],
      ['Starlight', 48, 72, 82],
      ['Horizon', 24, 78, 68],
      ['Cloudbank', 288, 30, 54],
      ['Eventide', 216, 48, 38],
      ['Vesper', 262, 52, 46],
      ['Sundown', 8, 80, 52],
      ['Emberline', 20, 88, 50],
      ['Blue Hour', 222, 62, 36],
      ['Lilac Dusk', 296, 44, 62],
      ['Silhouette', 240, 26, 20],
      ['Gold Rim', 42, 84, 64],
    ],
    tiers: [
      {suffixes: ['Late', 'Deep', 'Midnight', 'Low'], hShift: -4, sShift: 4, lTarget: 20, lMode: 'abs'},
      {suffixes: ['Hue', 'Band', 'Glow', 'Wash'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Fade', 'Mist', 'Soft', 'Veil'], hShift: 5, sShift: -6, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Sweep', 'Gradient', 'Ribbon', 'Sky'], hShift: -12, sShift: 10, lTarget: 54, lMode: 'abs', swirl: 'complement'},
    ],
  },
  // 29. Fossil, Quartz & Shale
  {
    id: 'mineral',
    shortLabel: 'Mineral',
    label: 'Fossil, Quartz & Shale 64',
    dotBg: 'linear-gradient(135deg, #524B42, #9A8C7D, #B4C5CC)',
    anchors: [
      ['Shale', 210, 14, 40],
      ['Limestone', 40, 22, 74],
      ['Sandstone', 32, 34, 62],
      ['Fossil', 34, 24, 48],
      ['Smoky Quartz', 28, 16, 42],
      ['Dolomite', 202, 14, 68],
      ['Chert', 24, 18, 38],
      ['Mica', 44, 18, 66],
      ['Feldspar', 18, 28, 68],
      ['Schist', 194, 14, 46],
      ['Calcite', 42, 30, 82],
      ['Talc', 160, 12, 84],
      ['Pyroxene', 112, 18, 34],
      ['Galena', 220, 12, 34],
      ['Bauxite', 14, 42, 46],
      ['Marl', 48, 20, 62],
    ],
    tiers: [
      {suffixes: ['Core', 'Deep', 'Vein', 'Dark'], hShift: -2, sShift: 2, lTarget: 24, lMode: 'abs'},
      {suffixes: ['Strata', 'Bed', 'Slab', 'Cut'], hShift: 0, sShift: 6, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Dust', 'Flour', 'Grain', 'Chalk'], hShift: 4, sShift: -6, lTarget: 84, lMode: 'abs'},
      {suffixes: ['Band', 'Geode', 'Fleck', 'Marble'], hShift: 8, sShift: 6, lTarget: 54, lMode: 'abs', swirl: 'shimmer'},
    ],
  },
  // 30. Woven Tapestry & Loom
  {
    id: 'tapestry',
    shortLabel: 'Loom',
    label: 'Woven Tapestry & Loom 64',
    dotBg: 'linear-gradient(135deg, #7A2E3A, #26547C, #D9A05B)',
    anchors: [
      ['Madder', 6, 62, 42],
      ['Woad', 216, 48, 38],
      ['Weld', 48, 72, 50],
      ['Loom Gold', 40, 64, 54],
      ['Cochineal', 342, 68, 40],
      ['Walnut Hull', 26, 42, 32],
      ['Logwood', 274, 42, 34],
      ['Indigo Vat', 224, 58, 28],
      ['Flax', 40, 32, 72],
      ['Raw Wool', 38, 24, 82],
      ['Warp', 200, 36, 44],
      ['Weft', 18, 52, 48],
      ['Tapestry', 322, 40, 44],
      ['Braid', 152, 36, 38],
      ['Tweed', 84, 24, 40],
      ['Selvage', 30, 38, 56],
    ],
    tiers: [
      {suffixes: ['Dyed', 'Heavy', 'Deep', 'Knot'], hShift: -3, sShift: 4, lTarget: 22, lMode: 'abs'},
      {suffixes: ['Thread', 'Spun', 'Ply', 'Yarn'], hShift: 0, sShift: 8, lTarget: 0, lMode: 'delta'},
      {suffixes: ['Fleece', 'Linen', 'Unbleached', 'Mist'], hShift: 4, sShift: -10, lTarget: 82, lMode: 'abs'},
      {suffixes: ['Plaid', 'Brocade', 'Weave', 'Twill'], hShift: 12, sShift: 6, lTarget: 48, lMode: 'abs', swirl: 'triad'},
    ],
  },
];

// Bonus Box 31 (50 colors): Grand 4K Jubilee 50 (4 centered rows: 13 + 13 + 12 + 12 = 50)
export const RAW_GRAND50_ROWS: ExtraRawCrayon[][] = [
  // Row 0 (13): Signature Rich Solids
  [
    {name: 'Jubilee Crimson', hex: '#C1121F'},
    {name: 'Studio Tangerine', hex: '#F35B04'},
    {name: 'Sunburst Gold', hex: '#F7B801'},
    {name: 'Canopy Emerald', hex: '#008148'},
    {name: 'Cerulean Crest', hex: '#0077B6'},
    {name: 'Jubilee Iris', hex: '#4338CA'},
    {name: 'Mulberry Velvet', hex: '#7B2CBF'},
    {name: 'Fuchsia Ribbon', hex: '#D90368'},
    {name: 'Deep Espresso', hex: '#3B2314'},
    {name: 'Slate Harbor', hex: '#334155'},
    {name: 'Copper Penny', hex: '#B85D3B'},
    {name: 'Jade Lantern', hex: '#0F766E'},
    {name: 'Atelier Ink', hex: '#141B2D'},
  ],
  // Row 1 (13): Luminous Brights
  [
    {name: 'Cherry Pop 4K', hex: '#FF2D55'},
    {name: 'Papaya Glow', hex: '#FF7A2F'},
    {name: 'Canary Zing', hex: '#FFE01B'},
    {name: 'Electric Clover', hex: '#25C758'},
    {name: 'Poolside Aqua', hex: '#00C2D1'},
    {name: 'Skyburst Blue', hex: '#2F80ED'},
    {name: 'Orchid Bright', hex: '#B44CFF'},
    {name: 'Bubblegum Spark', hex: '#FF5CA8'},
    {name: 'Honey Apricot', hex: '#FFB347'},
    {name: 'Spring Pistachio', hex: '#90D65D'},
    {name: 'Periwinkle Spark', hex: '#7C8BFF'},
    {name: 'Coral Fiesta', hex: '#FF6B6B'},
    {name: 'Silver Comet', hex: '#C5CFD9'},
  ],
  // Row 2 (12): Soft Atelier Pastels
  [
    {name: 'Petal Milk', hex: '#FBD5DC'},
    {name: 'Peach Nectar', hex: '#FDE0C5'},
    {name: 'Butter Cream', hex: '#FFF4C2'},
    {name: 'Cool Spearmint', hex: '#C9F2DE'},
    {name: 'Powder Sky', hex: '#CBE8FA'},
    {name: 'Iris Whisper', hex: '#DBD3FC'},
    {name: 'Rosewater Mist', hex: '#F6D8EB'},
    {name: 'Oat Linen', hex: '#ECE2D0'},
    {name: 'Sage Chalk', hex: '#D4E2D4'},
    {name: 'Dove Cloud', hex: '#E1E5EA'},
    {name: 'Warm Shell', hex: '#F5E6DC'},
    {name: 'Moonlight Ivory', hex: '#FAF8F2'},
  ],
  // Row 3 (12): Grand 4K Jubilee Swirls
  [
    {
      name: '4K Grand Rainbow',
      hex: '#FF2D55',
      rainbowStops: ['#FF2D55', '#FF9F1C', '#FFE01B', '#25C758', '#00C2D1', '#4338CA'],
    },
    {
      name: 'Jubilee Firework',
      hex: '#F7B801',
      rainbowStops: ['#141B2D', '#C1121F', '#F7B801', '#FFF4C2'],
    },
    {
      name: 'Atelier Aurora',
      hex: '#00C2D1',
      rainbowStops: ['#102A43', '#00C2D1', '#25C758', '#B44CFF'],
    },
    {
      name: 'Sakura Horizon',
      hex: '#FBD5DC',
      rainbowStops: ['#7B2CBF', '#FF5CA8', '#FBD5DC', '#FFE01B'],
    },
    {
      name: 'Crown Jewel Swirl',
      hex: '#4338CA',
      rainbowStops: ['#6B0F1A', '#008148', '#4338CA', '#F7B801'],
    },
    {
      name: 'Confetti Ribbon',
      hex: '#FF5CA8',
      rainbowStops: ['#FF5CA8', '#00C2D1', '#FFE01B', '#25C758'],
    },
    {
      name: 'Sunset Canyon Duo',
      hex: '#F35B04',
      rainbowStops: ['#3B2314', '#C1121F', '#F35B04', '#FDE0C5'],
    },
    {
      name: 'Glacier Shimmer',
      hex: '#CBE8FA',
      rainbowStops: ['#0077B6', '#00C2D1', '#CBE8FA', '#DBD3FC'],
    },
    {
      name: 'Botanical Weave',
      hex: '#008148',
      rainbowStops: ['#13462B', '#008148', '#90D65D', '#F7B801'],
    },
    {
      name: 'Vintage Tapestry',
      hex: '#B85D3B',
      rainbowStops: ['#334155', '#B85D3B', '#F7B801', '#ECE2D0'],
    },
    {
      name: 'Starlight Shimmer',
      hex: '#7C8BFF',
      rainbowStops: ['#141B2D', '#4338CA', '#7C8BFF', '#FAF8F2'],
    },
    {
      name: 'Gilded Finale',
      hex: '#D4AF37',
      rainbowStops: ['#3B2314', '#B85D3B', '#D4AF37', '#FFF4C2'],
    },
  ],
];

export const EXTRA_1970_COLLECTIONS_META: Extra1970CollectionMeta[] = [
  ...BOX_BLUEPRINTS.map(
    (bp): Extra1970CollectionMeta => ({
      id: bp.id,
      shortLabel: bp.shortLabel,
      label: bp.label,
      dotBg: bp.dotBg,
      rawRows: buildBoxRows(bp),
    })
  ),
  {
    id: 'grand50',
    shortLabel: '4K Top 50',
    label: 'Grand 4K Jubilee 50',
    dotBg: 'conic-gradient(#FF2D55, #F7B801, #25C758, #00C2D1, #4338CA, #D90368, #FF2D55)',
    rawRows: RAW_GRAND50_ROWS,
  },
];
