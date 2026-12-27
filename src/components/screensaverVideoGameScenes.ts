export interface VideoGameSceneMeta {
  id: VideoGameStyleId;
  label: string;
  description: string;
  swatch: string;
}

export const VIDEO_GAME_STYLE_IDS = [
  'game-brick-breaker',
  'game-pong-rally',
  'game-space-invaders',
  'game-snake-auto',
  'game-tetris-rain',
  'game-pacman-chase',
  'game-asteroids',
  'game-flappy-sky',
  'game-dino-runner',
  'game-frogger-stream',
  'game-missile-defense',
  'game-pinball-neon',
  'game-racing-outrun',
  'game-dungeon-torch',
  'game-rpg-sky',
  'game-platformer-coins',
  'game-shield-defense',
  'game-cyber-matrix',
  'game-boss-lasers',
  'game-match-gems',
  'game-rhythm-lanes',
  'game-golf-putt',
  'game-fishing-pond',
  'game-castle-moon',
  'game-starfighter-trench',
  'game-radar-sweep',
  'game-sonar-deep',
  'game-card-shuffle',
  'game-slot-reels',
  'game-checkers-wave',
  'game-voxel-hills',
  'game-portal-rings',
  'game-shield-hex',
  'game-level-up',
  'game-health-hearts',
  'game-lava-cavern',
  'game-ice-cave',
  'game-neon-city-run',
  'game-space-dock',
  'game-warp-tunnel',
  'game-boomerang-arc',
  'game-bubble-shooter',
  'game-tower-beams',
  'game-chess-neon',
  'game-crt-bars',
  'game-controller-glow',
  'game-campfire-save',
  'game-loading-bars',
  'game-high-score',
  'game-boss-warning',
] as const;

export type VideoGameStyleId = (typeof VIDEO_GAME_STYLE_IDS)[number];

export const VIDEO_GAME_SCREENSAVER_STYLES: VideoGameSceneMeta[] = [
  {id: 'game-brick-breaker', label: 'Brick Breaker Rally', description: 'Paddle rallying a glowing ball across colorful arcade bricks.', swatch: 'linear-gradient(180deg, #EF4444 0%, #F59E0B 30%, #22C55E 55%, #090D16 100%)'},
  {id: 'game-pong-rally', label: 'Classic Pong Match', description: 'Two glowing paddles rallying a fast pixel ball over a net.', swatch: 'linear-gradient(90deg, #000000 0%, #FFFFFF 49%, #000000 51%, #000000 100%)'},
  {id: 'game-space-invaders', label: 'Pixel Alien March', description: 'Classic alien ranks marching across deep space behind shields.', swatch: 'linear-gradient(180deg, #050816 0%, #22C55E 60%, #10B981 100%)'},
  {id: 'game-snake-auto', label: 'Neon Snake Maze', description: 'Glowing segmented pixel snake weaving after bright apples.', swatch: 'linear-gradient(135deg, #020617 0%, #22C55E 55%, #EF4444 100%)'},
  {id: 'game-tetris-rain', label: 'Falling Tetrominoes', description: 'Colorful rotating block pieces drifting down a grid matrix.', swatch: 'linear-gradient(135deg, #0F172A 0%, #06B6D4 35%, #A855F7 68%, #FACC15 100%)'},
  {id: 'game-pacman-chase', label: 'Arcade Pellet Chase', description: 'Golden chomper racing power pellets ahead of neon ghosts.', swatch: 'linear-gradient(90deg, #000018 0%, #FACC15 45%, #F472B6 75%, #38BDF8 100%)'},
  {id: 'game-asteroids', label: 'Vector Asteroid Field', description: 'Crisp wireframe asteroids drifting around a vector ship.', swatch: 'radial-gradient(circle, #334155 0%, #090D16 70%, #000000 100%)'},
  {id: 'game-flappy-sky', label: 'Sky Pipe Flyer', description: 'Pixel flyer weaving smoothly between scrolling green pipes.', swatch: 'linear-gradient(180deg, #38BDF8 0%, #BAE6FD 65%, #22C55E 100%)'},
  {id: 'game-dino-runner', label: 'Desert Cactus Run', description: 'Side-scrolling pixel runner leaping over desert silhouettes.', swatch: 'linear-gradient(180deg, #1E1B4B 0%, #F97316 62%, #FDE68A 100%)'},
  {id: 'game-frogger-stream', label: 'River Crossing Logs', description: 'Pixel frog hopping safely over drifting logs and lily pads.', swatch: 'linear-gradient(180deg, #15803D 0%, #0369A1 45%, #166534 100%)'},
  {id: 'game-missile-defense', label: 'Sky Missile Guard', description: 'Interceptor trails blooming above a glowing skyline.', swatch: 'linear-gradient(180deg, #020617 0%, #1D4ED8 60%, #F59E0B 100%)'},
  {id: 'game-pinball-neon', label: 'Neon Pinball Table', description: 'Chrome steel ball ricocheting off pulsing arcade bumpers.', swatch: 'linear-gradient(135deg, #1E1B4B 0%, #EC4899 45%, #06B6D4 100%)'},
  {id: 'game-racing-outrun', label: 'Retro Horizon Racer', description: 'Scrolling synthwave highway rushing toward a striped sun.', swatch: 'linear-gradient(180deg, #3B0764 0%, #EC4899 48%, #0F172A 100%)'},
  {id: 'game-dungeon-torch', label: 'Dungeon Torch Walk', description: 'Warm flickering wall torches lighting a stone brick hall.', swatch: 'linear-gradient(180deg, #1C1917 0%, #9A3412 58%, #FDE047 100%)'},
  {id: 'game-rpg-sky', label: 'JRPG Airship Voyage', description: 'Floating airship gliding over sunlit world-map cloud seas.', swatch: 'linear-gradient(180deg, #1D4ED8 0%, #93C5FD 55%, #FEF3C7 100%)'},
  {id: 'game-platformer-coins', label: 'Floating Coin Stage', description: 'Scrolling bricks, spinning gold coins, and sunny hills.', swatch: 'linear-gradient(180deg, #38BDF8 0%, #FACC15 55%, #16A34A 100%)'},
  {id: 'game-shield-defense', label: 'Laser Turret Orbit', description: 'Orbital defense turret firing pulses at drifting meteors.', swatch: 'radial-gradient(circle, #38BDF8 0%, #0F172A 55%, #020617 100%)'},
  {id: 'game-cyber-matrix', label: 'Hacker Code Cascade', description: 'Glowing emerald terminal glyphs cascading in crisp streams.', swatch: 'linear-gradient(180deg, #00140A 0%, #10B981 62%, #D1FAE5 100%)'},
  {id: 'game-boss-lasers', label: 'Bullet Hell Mandala', description: 'Hypnotic neon projectile spirals blooming from center.', swatch: 'radial-gradient(circle, #FEF08A 0%, #EC4899 42%, #1E1B4B 100%)'},
  {id: 'game-match-gems', label: 'Puzzle Gem Cascade', description: 'Glossy match-3 crystals shimmering across a tiled board.', swatch: 'linear-gradient(135deg, #1E1B4B 0%, #38BDF8 32%, #F43F5E 66%, #4ADE80 100%)'},
  {id: 'game-rhythm-lanes', label: 'Rhythm Highway Notes', description: 'Glowing beat markers rushing down a neon fret highway.', swatch: 'linear-gradient(180deg, #090D16 0%, #7C3AED 50%, #06B6D4 100%)'},
  {id: 'game-golf-putt', label: 'Night Golf Putting', description: 'Arcing glowing golf shots curving toward a moonlit flag.', swatch: 'linear-gradient(180deg, #0F172A 0%, #15803D 68%, #4ADE80 100%)'},
  {id: 'game-fishing-pond', label: 'Cozy Pixel Fishing', description: 'Bobber rippling quiet twilight water under glowing stars.', swatch: 'linear-gradient(180deg, #0B132B 0%, #1E3A8A 55%, #0EA5E9 100%)'},
  {id: 'game-castle-moon', label: 'Gothic Castle Moon', description: 'Circling bats silhouetted against a glowing pixel blood moon.', swatch: 'linear-gradient(180deg, #180A14 0%, #7F1D1D 52%, #F87171 100%)'},
  {id: 'game-starfighter-trench', label: 'Starfighter Trench', description: 'Glowing wireframe canyon walls rushing past in perspective.', swatch: 'linear-gradient(180deg, #020617 0%, #0EA5E9 55%, #020617 100%)'},
  {id: 'game-radar-sweep', label: 'Tactical Radar Sweep', description: 'Phosphor green radar sweep pinging glowing target blips.', swatch: 'radial-gradient(circle, #22C55E 0%, #064E3B 55%, #02120C 100%)'},
  {id: 'game-sonar-deep', label: 'Deep Ocean Sonar', description: 'Expanding sonar rings sweeping over dark ocean trenches.', swatch: 'linear-gradient(180deg, #082F49 0%, #0E7490 55%, #04151F 100%)'},
  {id: 'game-card-shuffle', label: 'Arcade Card Fan', description: 'Glowing deck cards fanning and floating in smooth arcs.', swatch: 'linear-gradient(135deg, #064E3B 0%, #F8FAFC 50%, #DC2626 100%)'},
  {id: 'game-slot-reels', label: 'Retro Reel Spin', description: 'Three spinning arcade reels flashing stars, bars, and 7s.', swatch: 'linear-gradient(135deg, #450A0A 0%, #F59E0B 50%, #FEF08A 100%)'},
  {id: 'game-checkers-wave', label: 'Checkered 3D Floor', description: 'Perspective checkered plane beneath a bouncing chrome orb.', swatch: 'linear-gradient(180deg, #1E1B4B 0%, #06B6D4 55%, #0F172A 100%)'},
  {id: 'game-voxel-hills', label: 'Voxel Block Meadow', description: 'Stepped isometric green blocks rolling beneath bright sun.', swatch: 'linear-gradient(180deg, #38BDF8 0%, #4ADE80 55%, #15803D 100%)'},
  {id: 'game-portal-rings', label: 'Dual Warp Portals', description: 'Blue and orange wormhole rings tossing glowing energy orbs.', swatch: 'linear-gradient(90deg, #0EA5E9 0%, #0F172A 50%, #F97316 100%)'},
  {id: 'game-shield-hex', label: 'Energy Shield Grid', description: 'Hexagonal sci-fi barrier rippling with bright cyan waves.', swatch: 'radial-gradient(circle, #67E8F9 0%, #1D4ED8 55%, #020617 100%)'},
  {id: 'game-level-up', label: 'RPG Level Up Burst', description: 'Golden light beams and rising XP gems celebrating progress.', swatch: 'linear-gradient(180deg, #1C1917 0%, #F59E0B 55%, #FEF9C3 100%)'},
  {id: 'game-health-hearts', label: 'Pixel Heart Meters', description: 'Rows of retro RPG hearts pulsing and refilling smoothly.', swatch: 'linear-gradient(135deg, #2D0A1E 0%, #EF4444 55%, #FCA5A5 100%)'},
  {id: 'game-lava-cavern', label: 'Volcano Boss Stage', description: 'Glowing embers drifting above bubbling molten magma pools.', swatch: 'linear-gradient(180deg, #1C1917 0%, #991B1B 58%, #F97316 100%)'},
  {id: 'game-ice-cave', label: 'Crystal Ice Stage', description: 'Snow pixels and refracting icicles inside a glacial cave.', swatch: 'linear-gradient(180deg, #082F49 0%, #38BDF8 55%, #E0F2FE 100%)'},
  {id: 'game-neon-city-run', label: 'Cyber Rooftop Dash', description: 'Parallax neon rooftops flashing under streaking speed trails.', swatch: 'linear-gradient(180deg, #090D1F 0%, #A855F7 55%, #06B6D4 100%)'},
  {id: 'game-space-dock', label: 'Orbital Docking Bay', description: 'Spinning ring space station above a glowing blue planet.', swatch: 'linear-gradient(180deg, #020617 0%, #1D4ED8 60%, #7DD3FC 100%)'},
  {id: 'game-warp-tunnel', label: 'Arcade Warp Tunnel', description: 'Nested neon square gates zooming toward the horizon.', swatch: 'radial-gradient(circle, #F472B6 0%, #3B82F6 48%, #020617 100%)'},
  {id: 'game-boomerang-arc', label: 'Golden Boomerang', description: 'Spinning curved blades tracing glowing arcs over night ruins.', swatch: 'linear-gradient(135deg, #0F172A 0%, #EAB308 55%, #FEF08A 100%)'},
  {id: 'game-bubble-shooter', label: 'Bubble Pop Ceiling', description: 'Hex-packed colorful arcade bubbles gently bobbing overhead.', swatch: 'linear-gradient(180deg, #1E1B4B 0%, #EC4899 35%, #38BDF8 68%, #0F172A 100%)'},
  {id: 'game-tower-beams', label: 'Tower Defense Beams', description: 'Glowing laser towers tracking marching diamond paths.', swatch: 'linear-gradient(135deg, #064E3B 0%, #0EA5E9 55%, #F43F5E 100%)'},
  {id: 'game-chess-neon', label: 'Holo Chess Board', description: 'Glowing perspective chessboard with pulsing tactical tiles.', swatch: 'linear-gradient(180deg, #090D16 0%, #6366F1 55%, #A5B4FC 100%)'},
  {id: 'game-crt-bars', label: 'CRT Arcade Standby', description: 'Retro SMPTE color calibration bars with gentle scanlines.', swatch: 'linear-gradient(90deg, #E2E8F0, #FACC15, #22D3EE, #22C55E, #E879F9, #EF4444, #3B82F6)'},
  {id: 'game-controller-glow', label: 'Neon Gamepad Drift', description: 'Glowing retro D-pad and ABXY button icons pulsing in rhythm.', swatch: 'linear-gradient(135deg, #1E1B4B 0%, #EC4899 48%, #22C55E 100%)'},
  {id: 'game-campfire-save', label: 'Bonfire Save Point', description: 'Crackling pixel campfire warming a starry meadow camp.', swatch: 'linear-gradient(180deg, #090D16 0%, #EA580C 62%, #FDE047 100%)'},
  {id: 'game-loading-bars', label: 'Retro Loading Rings', description: 'Orbiting cyber spinner gauges and pixel progress meters.', swatch: 'linear-gradient(135deg, #020617 0%, #06B6D4 55%, #A855F7 100%)'},
  {id: 'game-high-score', label: 'High Score Marquee', description: 'Flashing arcade marquee bulbs framing a golden star trophy.', swatch: 'linear-gradient(135deg, #3B0764 0%, #F59E0B 50%, #FEF08A 100%)'},
  {id: 'game-boss-warning', label: 'Arcade Boss Alert', description: 'Amber diagonal hazard stripes with sweeping scan pulses.', swatch: 'repeating-linear-gradient(135deg, #F59E0B 0 10px, #1C1917 10px 20px)'},
];

const ARCADE_COLORS = [
  '#EF4444',
  '#F97316',
  '#FACC15',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
  '#A855F7',
  '#EC4899',
];

export function isVideoGameStyleId(id: string): id is VideoGameStyleId {
  return id.startsWith('game-');
}

function drawScanlines(ctx: CanvasRenderingContext2D, width: number, height: number, alpha = 0.08) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  for (let y = 0; y < height; y += 4) {
    ctx.fillRect(0, y, width, 1);
  }
  ctx.restore();
}

function drawStarsField(ctx: CanvasRenderingContext2D, width: number, height: number, t: number, count = 48) {
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < count; i++) {
    const sx = ((i * 197.3) % 1) * width;
    const sy = ((i * 311.7) % 1) * height;
    const a = 0.25 + 0.65 * Math.abs(Math.sin(t * 2 + i * 1.7));
    ctx.globalAlpha = a;
    ctx.fillRect(sx, sy, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
}

export function renderVideoGameScreensaverScene(
  ctx: CanvasRenderingContext2D,
  style: VideoGameStyleId,
  width: number,
  height: number,
  t: number
): void {
  const cx = width * 0.5;
  const cy = height * 0.5;
  const minDim = Math.min(width, height);

  switch (style) {
    case 'game-brick-breaker': {
      ctx.fillStyle = '#090D16';
      ctx.fillRect(0, 0, width, height);
      const cols = 10;
      const rows = 5;
      const bw = (width * 0.84) / cols;
      const bh = Math.max(22, height * 0.048);
      const ox = width * 0.08;
      const oy = height * 0.12;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const alive = Math.sin(t * 0.6 + r * 1.3 + c * 0.8) > -0.65;
          if (!alive) continue;
          ctx.fillStyle = ARCADE_COLORS[r % ARCADE_COLORS.length];
          ctx.fillRect(ox + c * bw + 3, oy + r * bh + 3, bw - 6, bh - 6);
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.fillRect(ox + c * bw + 3, oy + r * bh + 3, bw - 6, 4);
        }
      }
      const bx = width * (0.5 + 0.38 * Math.sin(t * 1.55));
      const by = height * (0.6 + 0.24 * Math.sin(t * 2.7));
      const px = Math.max(60, Math.min(width - 60, bx + Math.sin(t * 4) * 14));
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(px - 62, height * 0.86, 124, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();
      drawScanlines(ctx, width, height, 0.1);
      break;
    }

    case 'game-pong-rally': {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let y = 16; y < height; y += 28) {
        ctx.fillRect(cx - 3, y, 6, 14);
      }
      const bx = width * (0.5 + 0.41 * Math.sin(t * 1.75));
      const by = height * (0.5 + 0.36 * Math.sin(t * 2.42));
      const leftY = by * 0.82 + height * 0.09;
      const rightY = by * 0.86 + height * 0.07;
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(width * 0.06, leftY - 52, 16, 104);
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(width * 0.94 - 16, rightY - 52, 16, 104);
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 16;
      ctx.fillRect(bx - 9, by - 9, 18, 18);
      ctx.shadowBlur = 0;
      break;
    }

    case 'game-space-invaders': {
      ctx.fillStyle = '#04060E';
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 56);
      const sway = Math.sin(t * 0.9) * width * 0.11;
      const step = Math.floor(t * 2.2) % 2;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          const x = width * 0.18 + c * (width * 0.09) + sway;
          const y = height * 0.14 + r * 54;
          const p = 6;
          ctx.fillStyle = r === 0 ? '#F472B6' : r === 1 ? '#38BDF8' : '#4ADE80';
          ctx.fillRect(x - p * 2, y - p, p * 4, p * 2);
          ctx.fillRect(x - p * 3, y, p * 6, p);
          ctx.fillRect(x + (step ? -p * 3 : -p * 2), y + p, p, p);
          ctx.fillRect(x + (step ? p * 2 : p), y + p, p, p);
        }
      }
      ctx.fillStyle = '#22C55E';
      for (let s = 0; s < 4; s++) {
        ctx.fillRect(width * (0.14 + s * 0.22), height * 0.72, 68, 22);
      }
      const shipX = cx + Math.sin(t * 1.4) * width * 0.32;
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(shipX - 24, height * 0.86, 48, 12);
      ctx.fillRect(shipX - 6, height * 0.86 - 10, 12, 10);
      const laserY = height * 0.84 - ((t * 520) % (height * 0.72));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(shipX - 2, laserY, 4, 24);
      break;
    }

    case 'game-snake-auto': {
      ctx.fillStyle = '#030812';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(34,197,94,0.09)';
      const gs = 36;
      for (let x = 0; x < width; x += gs) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gs) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      for (let i = 28; i >= 0; i--) {
        const tt = t - i * 0.045;
        const sx = cx + Math.sin(tt * 1.05) * width * 0.34;
        const sy = cy + Math.sin(tt * 2.1) * height * 0.28;
        ctx.fillStyle = i === 0 ? '#BEF264' : '#22C55E';
        ctx.globalAlpha = Math.max(0.25, 1 - i / 36);
        ctx.beginPath();
        ctx.roundRect(sx - 13, sy - 13, 26, 26, 6);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const ax = cx + Math.sin(t * 1.05 + 0.5) * width * 0.34;
      const ay = cy + Math.sin((t + 0.5) * 2.1) * height * 0.28;
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(ax, ay, 12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-tetris-rain': {
      ctx.fillStyle = '#0B1020';
      ctx.fillRect(0, 0, width, height);
      const cell = 26;
      const shapes = [
        [[0, 0], [1, 0], [2, 0], [3, 0]],
        [[0, 0], [1, 0], [0, 1], [1, 1]],
        [[1, 0], [0, 1], [1, 1], [2, 1]],
        [[0, 0], [0, 1], [1, 1], [2, 1]],
        [[0, 0], [1, 0], [1, 1], [2, 1]],
      ];
      for (let i = 0; i < 14; i++) {
        const x = ((i * 137) % Math.max(100, width - 120)) + 40;
        const y = ((t * (70 + (i % 4) * 25) + i * 110) % (height + 160)) - 80;
        const shape = shapes[i % shapes.length];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.floor(t * 0.8 + i) * (Math.PI / 2));
        ctx.fillStyle = ARCADE_COLORS[i % ARCADE_COLORS.length];
        for (const [bx, by] of shape) {
          ctx.fillRect(bx * cell - cell, by * cell - cell, cell - 3, cell - 3);
        }
        ctx.restore();
      }
      break;
    }

    case 'game-pacman-chase': {
      ctx.fillStyle = '#000018';
      ctx.fillRect(0, 0, width, height);
      const laneY = cy;
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, laneY - 90, width - 40, 180);
      const px = ((t * 175) % (width + 260)) - 130;
      for (let x = 60; x < width - 40; x += 56) {
        if (x < px - 10) continue;
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(x, laneY, (x % 280 === 60) ? 11 : 5, 0, Math.PI * 2);
        ctx.fill();
      }
      const mouth = 0.25 + 0.25 * Math.abs(Math.sin(t * 9));
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(px, laneY);
      ctx.arc(px, laneY, 34, mouth * Math.PI, (2 - mouth) * Math.PI);
      ctx.closePath();
      ctx.fill();
      const ghostCols = ['#EF4444', '#F472B6', '#22D3EE', '#FB923C'];
      ghostCols.forEach((gc, idx) => {
        const gx = px - 95 - idx * 62;
        ctx.fillStyle = gc;
        ctx.beginPath();
        ctx.arc(gx, laneY - 6, 22, Math.PI, 0);
        ctx.lineTo(gx + 22, laneY + 22);
        ctx.lineTo(gx - 22, laneY + 22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(gx - 10, laneY - 10, 7, 8);
        ctx.fillRect(gx + 4, laneY - 10, 7, 8);
      });
      break;
    }

    case 'game-asteroids': {
      ctx.fillStyle = '#03040A';
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 36);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const ax = ((i * 211 + t * (28 + (i % 4) * 14)) % (width + 160)) - 80;
        const ay = ((i * 157 + t * (i % 2 === 0 ? 18 : -16) + height * 4) % (height + 160)) - 80;
        const r = 24 + (i % 4) * 16;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(t * (0.3 + i * 0.08));
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const rr = r * (0.76 + 0.24 * Math.sin(k * 2.1 + i));
          if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.9);
      ctx.strokeStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-18, -14);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-18, 14);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'game-flappy-sky': {
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#0284C7');
      sky.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      const gap = 170;
      const spacing = 260;
      const off = (t * 145) % spacing;
      for (let x = -off; x < width + spacing; x += spacing) {
        const idx = Math.floor((x + t * 145) / spacing);
        const topH = height * (0.24 + 0.26 * (0.5 + 0.5 * Math.sin(idx * 2.3)));
        ctx.fillStyle = '#16A34A';
        ctx.fillRect(x, 0, 74, topH);
        ctx.fillRect(x - 6, topH - 22, 86, 22);
        ctx.fillRect(x, topH + gap, 74, height);
        ctx.fillRect(x - 6, topH + gap, 86, 22);
      }
      const by = cy + Math.sin(t * 3.1) * height * 0.16;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.ellipse(width * 0.28, by, 24, 18, Math.sin(t * 6) * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(width * 0.28 + 10, by - 5, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.fillRect(width * 0.28 + 18, by - 2, 16, 8);
      break;
    }

    case 'game-dino-runner': {
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#1E1B4B');
      sky.addColorStop(0.7, '#F97316');
      sky.addColorStop(1, '#FDE68A');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      const ground = height * 0.78;
      ctx.fillStyle = '#451A03';
      ctx.fillRect(0, ground, width, height - ground);
      const sp = 320;
      const off = (t * 250) % sp;
      for (let x = -off; x < width + sp; x += sp) {
        ctx.fillStyle = '#14532D';
        ctx.fillRect(x + 20, ground - 58, 16, 58);
        ctx.fillRect(x + 8, ground - 40, 12, 12);
        ctx.fillRect(x + 36, ground - 34, 12, 12);
      }
      const jump = Math.max(0, Math.sin(t * 3.1)) * 120;
      const dx = width * 0.24;
      const dy = ground - 56 - jump;
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(dx, dy, 34, 38);
      ctx.fillRect(dx + 14, dy - 18, 28, 20);
      ctx.fillRect(dx - 12, dy + 18, 14, 12);
      ctx.fillRect(dx + 6, dy + 38, 8, 18);
      ctx.fillRect(dx + 22, dy + 38, 8, 18);
      break;
    }

    case 'game-frogger-stream': {
      ctx.fillStyle = '#0369A1';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(0, 0, width, height * 0.16);
      ctx.fillRect(0, height * 0.84, width, height * 0.16);
      for (let row = 0; row < 4; row++) {
        const y = height * (0.24 + row * 0.15);
        const dir = row % 2 === 0 ? 1 : -1;
        const speed = 75 + row * 18;
        const sp = 280;
        const off = ((t * speed * dir) % sp + sp) % sp;
        ctx.fillStyle = '#92400E';
        for (let x = -sp + off; x < width + sp; x += sp) {
          ctx.beginPath();
          ctx.roundRect(x, y - 18, 150, 36, 16);
          ctx.fill();
        }
      }
      const fx = cx + Math.sin(t * 1.1) * width * 0.2;
      const fy = height * (0.88 - ((t * 0.32) % 0.72));
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(fx, fy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(fx - 7, fy - 10, 5, 0, Math.PI * 2);
      ctx.arc(fx + 7, fy - 10, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-missile-defense': {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 45);
      for (let i = 0; i < 6; i++) {
        const prog = (t * 0.28 + i * 0.17) % 1;
        const sx = width * (0.1 + i * 0.15);
        const tx = width * (0.18 + ((i * 0.27) % 0.68));
        const ex = sx + (tx - sx) * prog;
        const ey = prog * height * 0.72;
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        if (prog > 0.75) {
          const br = (prog - 0.75) * 260;
          ctx.fillStyle = `rgba(253,224,71,${1 - (prog - 0.75) * 4})`;
          ctx.beginPath();
          ctx.arc(ex, ey, br, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#1E293B';
      for (let c = 0; c < 12; c++) {
        const bh = 38 + (c % 4) * 22;
        ctx.fillRect(c * (width / 12) + 4, height - bh, width / 12 - 8, bh);
      }
      break;
    }

    case 'game-pinball-neon': {
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, '#0F0A28');
      bg.addColorStop(1, '#240B36');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      const bumpers = [
        [0.34, 0.34, '#EC4899'],
        [0.66, 0.34, '#06B6D4'],
        [0.5, 0.56, '#FACC15'],
      ] as const;
      bumpers.forEach(([bx, by, col], idx) => {
        const pulse = 1 + 0.14 * Math.abs(Math.sin(t * 5 + idx * 1.6));
        ctx.save();
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(width * bx, height * by, 42 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      const ballX = cx + Math.sin(t * 2.4) * width * 0.28;
      const ballY = cy + Math.cos(t * 3.1) * height * 0.28;
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-racing-outrun': {
      const sky = ctx.createLinearGradient(0, 0, 0, height * 0.55);
      sky.addColorStop(0, '#12052E');
      sky.addColorStop(1, '#BE185D');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height * 0.55);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cx, height * 0.44, minDim * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, height * 0.52, width, height * 0.48);
      for (let i = 0; i < 16; i++) {
        const p = ((i / 16) + t * 0.9) % 1;
        const y = height * 0.52 + p * p * height * 0.48;
        const roadW = width * (0.04 + p * 0.9);
        ctx.fillStyle = i % 2 === 0 ? '#334155' : '#1E293B';
        ctx.fillRect(cx - roadW / 2, y, roadW, 14 + p * 18);
        ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#FFFFFF';
        ctx.fillRect(cx - roadW / 2 - 12, y, 12, 12 + p * 14);
        ctx.fillRect(cx + roadW / 2, y, 12, 12 + p * 14);
      }
      break;
    }

    case 'game-dungeon-torch': {
      ctx.fillStyle = '#14110F';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 2;
      for (let r = 0; r < height; r += 44) {
        const off = (Math.floor(r / 44) % 2) * 38;
        for (let c = -38; c < width; c += 76) {
          ctx.strokeRect(c + off, r, 76, 44);
        }
      }
      for (const tx of [width * 0.25, width * 0.75]) {
        const flick = 0.85 + 0.15 * Math.sin(t * 14 + tx);
        const g = ctx.createRadialGradient(tx, height * 0.42, 6, tx, height * 0.42, 260 * flick);
        g.addColorStop(0, 'rgba(253,224,71,0.55)');
        g.addColorStop(0.45, 'rgba(249,115,22,0.22)');
        g.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#44403C';
        ctx.fillRect(tx - 6, height * 0.44, 12, 54);
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.arc(tx, height * 0.42, 18 * flick, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'game-rpg-sky': {
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#0284C7');
      sky.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 8; i++) {
        const cw = 150 + (i % 3) * 55;
        const x = ((width - ((t * (38 + i * 7) + i * 240) % (width + cw * 2))) + cw);
        const y = height * (0.2 + (i % 5) * 0.15);
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.beginPath();
        ctx.ellipse(x, y, cw * 0.5, 32, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const sy = cy + Math.sin(t * 2.1) * 18;
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.moveTo(cx - 56, sy);
      ctx.lineTo(cx + 58, sy);
      ctx.lineTo(cx + 36, sy + 28);
      ctx.lineTo(cx - 42, sy + 28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(cx - 8, sy - 64);
      ctx.lineTo(cx + 36, sy - 12);
      ctx.lineTo(cx - 8, sy - 12);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'game-platformer-coins': {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(0, height * 0.82, width, height * 0.18);
      const sp = 140;
      const off = (t * 110) % sp;
      for (let x = -off; x < width + sp; x += sp) {
        ctx.fillStyle = '#B45309';
        ctx.fillRect(x, height * 0.56, 52, 52);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 2, height * 0.56 + 2, 48, 48);
        const coinW = Math.max(4, Math.abs(Math.cos(t * 4 + x * 0.02)) * 16);
        ctx.beginPath();
        ctx.ellipse(x + 26, height * 0.44 + Math.sin(t * 4 + x * 0.02) * 8, coinW, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'game-shield-defense': {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 48);
      const pulse = (t * 1.4) % 1;
      ctx.strokeStyle = '#38BDF8';
      ctx.globalAlpha = 1 - pulse;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 40 + pulse * minDim * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 6; i++) {
        const a = t * 0.8 + (i * Math.PI) / 3;
        const r = minDim * 0.34;
        const ox = cx + Math.cos(a) * r;
        const oy = cy + Math.sin(a) * r;
        ctx.strokeStyle = '#22D3EE';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ox, oy);
        ctx.stroke();
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.arc(ox, oy, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-cyber-matrix': {
      ctx.fillStyle = '#000C06';
      ctx.fillRect(0, 0, width, height);
      const cols = Math.floor(width / 22);
      ctx.font = 'bold 16px monospace';
      for (let c = 0; c < cols; c++) {
        const headY = ((t * (110 + (c % 5) * 45) + c * 97) % (height + 240)) - 80;
        for (let k = 0; k < 12; k++) {
          const y = headY - k * 20;
          if (y < 0 || y > height) continue;
          ctx.fillStyle = k === 0 ? '#D1FAE5' : '#10B981';
          ctx.globalAlpha = Math.max(0.1, 1 - k / 12);
          const ch = String.fromCharCode(48 + ((c * 7 + k * 13 + Math.floor(t * 6)) % 42));
          ctx.fillText(ch, c * 22 + 4, y);
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'game-boss-lasers': {
      ctx.fillStyle = '#0A0618';
      ctx.fillRect(0, 0, width, height);
      const arms = 12;
      for (let i = 0; i < arms; i++) {
        for (let j = 0; j < 7; j++) {
          const dist = ((t * 140 + j * 64) % (minDim * 0.56));
          const a = (i / arms) * Math.PI * 2 + t * 0.55 + dist * 0.008;
          ctx.fillStyle = ARCADE_COLORS[(i + j) % ARCADE_COLORS.length];
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-match-gems': {
      ctx.fillStyle = '#120F28';
      ctx.fillRect(0, 0, width, height);
      const sz = 52;
      const cols = Math.floor(width / sz);
      const rows = Math.floor(height / sz);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const shift = Math.sin(t * 2 + c * 0.7 + r * 0.5) * 4;
          const col = ARCADE_COLORS[(r * 3 + c * 5 + Math.floor(t * 0.5)) % ARCADE_COLORS.length];
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(c * sz + sz / 2, r * sz + 8 + shift);
          ctx.lineTo(c * sz + sz - 8, r * sz + sz / 2 + shift);
          ctx.lineTo(c * sz + sz / 2, r * sz + sz - 8 + shift);
          ctx.lineTo(c * sz + 8, r * sz + sz / 2 + shift);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }

    case 'game-rhythm-lanes': {
      ctx.fillStyle = '#070412';
      ctx.fillRect(0, 0, width, height);
      const topW = width * 0.14;
      const botW = width * 0.86;
      for (let l = 0; l <= 4; l++) {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.moveTo(cx - topW / 2 + (topW * l) / 4, height * 0.18);
        ctx.lineTo(cx - botW / 2 + (botW * l) / 4, height);
        ctx.stroke();
      }
      for (let n = 0; n < 12; n++) {
        const lane = n % 4;
        const p = (t * 0.7 + n * 0.11) % 1;
        const y = height * 0.18 + p * p * height * 0.82;
        const span = topW + (botW - topW) * p * p;
        const nx = cx - span / 2 + ((lane + 0.5) / 4) * span;
        ctx.fillStyle = ARCADE_COLORS[lane * 2];
        ctx.beginPath();
        ctx.ellipse(nx, y, 10 + p * 34, 4 + p * 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'game-golf-putt': {
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#0F172A');
      sky.addColorStop(0.65, '#1E293B');
      sky.addColorStop(1, '#14532D');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 32);
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.ellipse(cx, height * 0.96, width * 0.7, height * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(width * 0.78, height * 0.54, 4, height * 0.22);
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(width * 0.78 + 4, height * 0.54);
      ctx.lineTo(width * 0.78 + 54, height * 0.58);
      ctx.lineTo(width * 0.78 + 4, height * 0.62);
      ctx.closePath();
      ctx.fill();
      const p = (t * 0.45) % 1;
      const bx = width * (0.16 + 0.62 * p);
      const by = height * 0.75 - Math.sin(p * Math.PI) * height * 0.36;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx, by, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-fishing-pond': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#09112B');
      bg.addColorStop(0.55, '#1E3A8A');
      bg.addColorStop(1, '#082F49');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 40);
      const ring = (t * 0.6) % 1;
      ctx.strokeStyle = 'rgba(186,230,253,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, height * 0.68, 18 + ring * 95, 6 + ring * 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      const bobY = height * 0.68 + Math.sin(t * 3.2) * 6;
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(cx, bobY - 4, 9, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, bobY - 4, 9, 0, Math.PI);
      ctx.fill();
      break;
    }

    case 'game-castle-moon': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#180612');
      bg.addColorStop(1, '#450A0A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#FCA5A5';
      ctx.shadowColor = '#EF4444';
      ctx.shadowBlur = 45;
      ctx.beginPath();
      ctx.arc(cx, height * 0.34, minDim * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#090509';
      ctx.fillRect(width * 0.38, height * 0.56, width * 0.24, height * 0.44);
      ctx.fillRect(width * 0.34, height * 0.46, 36, height * 0.54);
      ctx.fillRect(width * 0.66 - 36, height * 0.46, 36, height * 0.54);
      for (let i = 0; i < 6; i++) {
        const bx = cx + Math.cos(t * 0.9 + i * 1.1) * width * 0.25;
        const by = height * 0.3 + Math.sin(t * 1.6 + i * 1.5) * 65;
        ctx.fillStyle = '#090509';
        ctx.fillRect(bx - 12, by - 2, 24, 5);
      }
      break;
    }

    case 'game-starfighter-trench': {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const p = (i / 10 + t * 0.65) % 1;
        const s = 0.08 + p * p * 1.15;
        ctx.strokeRect(cx - (width * s) / 2, cy - (height * s) / 2, width * s, height * s);
      }
      break;
    }

    case 'game-radar-sweep': {
      ctx.fillStyle = '#02140B';
      ctx.fillRect(0, 0, width, height);
      const r = minDim * 0.4;
      ctx.strokeStyle = 'rgba(34,197,94,0.38)';
      ctx.lineWidth = 2;
      for (let k = 1; k <= 4; k++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (r * k) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 1.4);
      const g = ctx.createLinearGradient(0, 0, r, 0);
      g.addColorStop(0, 'rgba(74,222,128,0.8)');
      g.addColorStop(1, 'rgba(74,222,128,0.12)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -0.45, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      for (let b = 0; b < 5; b++) {
        const a = b * 1.3 + 0.4;
        const d = r * (0.28 + (b % 3) * 0.22);
        ctx.fillStyle = '#86EFAC';
        ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + b));
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'game-sonar-deep': {
      ctx.fillStyle = '#041A24';
      ctx.fillRect(0, 0, width, height);
      for (let k = 0; k < 4; k++) {
        const p = (t * 0.35 + k * 0.25) % 1;
        ctx.strokeStyle = '#22D3EE';
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, p * Math.hypot(width, height) * 0.55, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'game-card-shuffle': {
      ctx.fillStyle = '#064E3B';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.22 + Math.sin(t * 1.2) * 0.1;
        ctx.save();
        ctx.translate(cx, height * 0.68);
        ctx.rotate(a);
        ctx.fillStyle = '#FCF9F2';
        ctx.strokeStyle = '#D4C9B4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-48, -220, 96, 136, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#1F1B16';
        ctx.font = 'bold 34px serif';
        ctx.textAlign = 'center';
        ctx.fillText(i % 2 === 0 ? '♥' : '♠', 0, -142);
        ctx.restore();
      }
      break;
    }

    case 'game-slot-reels': {
      ctx.fillStyle = '#2B0A0A';
      ctx.fillRect(0, 0, width, height);
      const syms = ['7', '★', '◆', '♣'];
      for (let r = 0; r < 3; r++) {
        const rx = cx + (r - 1) * 140;
        ctx.fillStyle = '#FCF9F2';
        ctx.beginPath();
        ctx.roundRect(rx - 56, cy - 86, 112, 172, 14);
        ctx.fill();
        const idx = Math.floor(t * (3.5 + r * 0.7)) % syms.length;
        ctx.fillStyle = idx === 0 ? '#DC2626' : '#1F1B16';
        ctx.font = '900 72px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(syms[idx], rx, cy);
      }
      break;
    }

    case 'game-checkers-wave': {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, width, height * 0.5);
      const rows = 10;
      const cols = 12;
      for (let r = 0; r < rows; r++) {
        const y0 = height * 0.5 + (r / rows) ** 1.6 * height * 0.5;
        const y1 = height * 0.5 + ((r + 1) / rows) ** 1.6 * height * 0.5;
        for (let c = 0; c < cols; c++) {
          const checker = (r + c + Math.floor(t * 4)) % 2 === 0;
          ctx.fillStyle = checker ? '#06B6D4' : '#0F172A';
          ctx.fillRect((c / cols) * width, y0, width / cols + 1, y1 - y0 + 1);
        }
      }
      const orbY = height * 0.36 + Math.abs(Math.sin(t * 3.1)) * -80;
      const g = ctx.createRadialGradient(cx - 18, orbY - 18, 4, cx, orbY, 54);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.5, '#38BDF8');
      g.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, orbY, 54, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-voxel-hills': {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, 0, width, height);
      const bw = 54;
      for (let x = 0; x < width + bw; x += bw) {
        const h = 110 + Math.sin((x + t * 80) * 0.012) * 75 + Math.cos((x + t * 40) * 0.03) * 28;
        ctx.fillStyle = '#16A34A';
        ctx.fillRect(x, height - h, bw - 2, 24);
        ctx.fillStyle = '#78350F';
        ctx.fillRect(x, height - h + 24, bw - 2, h);
      }
      break;
    }

    case 'game-portal-rings': {
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, width, height);
      for (const [px, col] of [[width * 0.25, '#0EA5E9'], [width * 0.75, '#F97316']] as const) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 24;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(px, cy, 48, 128, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const p = (t * 0.8) % 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(width * (0.25 + 0.5 * p), cy + Math.sin(p * Math.PI * 2) * 32, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-shield-hex': {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);
      const r = 36;
      for (let y = 0; y < height + r; y += r * 1.55) {
        for (let x = 0; x < width + r; x += r * 1.75) {
          const glow = 0.15 + 0.65 * Math.abs(Math.sin(t * 2.2 - Math.hypot(x - cx, y - cy) * 0.015));
          ctx.strokeStyle = '#22D3EE';
          ctx.globalAlpha = glow;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            const px = x + Math.cos(a) * (r * 0.85);
            const py = y + Math.sin(a) * (r * 0.85);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'game-level-up': {
      ctx.fillStyle = '#140E06';
      ctx.fillRect(0, 0, width, height);
      const beam = ctx.createLinearGradient(cx - 120, 0, cx + 120, 0);
      beam.addColorStop(0, 'rgba(253,224,71,0)');
      beam.addColorStop(0.5, 'rgba(253,224,71,0.45)');
      beam.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(cx - 120, 0, 240, height);
      for (let i = 0; i < 24; i++) {
        const y = height - ((t * (120 + (i % 4) * 30) + i * 50) % (height + 80));
        const x = cx + Math.sin(i * 2.1 + t) * 200;
        ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#F59E0B';
        ctx.fillRect(x - 5, y - 5, 10, 10);
      }
      ctx.fillStyle = '#FEF9C3';
      ctx.font = '900 48px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LEVEL UP!', cx, cy + Math.sin(t * 3) * 10);
      break;
    }

    case 'game-health-hearts': {
      ctx.fillStyle = '#1D0614';
      ctx.fillRect(0, 0, width, height);
      const cols = 8;
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = width * (0.14 + (c / (cols - 1)) * 0.72);
          const y = height * (0.24 + (r / (rows - 1)) * 0.52);
          const beat = 1 + 0.14 * Math.sin(t * 4 + c * 0.6 + r);
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(beat, beat);
          ctx.fillStyle = (r * cols + c) <= ((t * 5) % (rows * cols)) ? '#EF4444' : '#4C0519';
          ctx.fillRect(-14, -10, 12, 12);
          ctx.fillRect(2, -10, 12, 12);
          ctx.fillRect(-16, -2, 32, 12);
          ctx.fillRect(-10, 10, 20, 8);
          ctx.fillRect(-4, 18, 8, 6);
          ctx.restore();
        }
      }
      break;
    }

    case 'game-lava-cavern': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#140806');
      bg.addColorStop(0.76, '#7F1D1D');
      bg.addColorStop(1, '#F97316');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 36; i++) {
        const y = height - ((t * (70 + (i % 5) * 28) + i * 33) % height);
        const x = ((i * 89) % width) + Math.sin(t * 2 + i) * 18;
        ctx.fillStyle = i % 2 === 0 ? '#FDE047' : '#FB923C';
        ctx.fillRect(x, y, 5, 5);
      }
      break;
    }

    case 'game-ice-cave': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#082F49');
      bg.addColorStop(1, '#0EA5E9');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#E0F2FE';
      for (let i = 0; i < 12; i++) {
        const x = i * (width / 11);
        const h = 48 + (i % 4) * 34;
        ctx.beginPath();
        ctx.moveTo(x - 24, 0);
        ctx.lineTo(x + 24, 0);
        ctx.lineTo(x, h);
        ctx.closePath();
        ctx.fill();
      }
      for (let s = 0; s < 55; s++) {
        const x = ((s * 173 + t * 22) % width);
        const y = ((s * 91 + t * 55) % height);
        ctx.fillRect(x, y, 4, 4);
      }
      break;
    }

    case 'game-neon-city-run': {
      ctx.fillStyle = '#09061B';
      ctx.fillRect(0, 0, width, height);
      const off = (t * 130) % 90;
      for (let x = -off; x < width + 90; x += 90) {
        const bh = 120 + (Math.abs(Math.sin(x * 0.05)) * height * 0.42);
        ctx.fillStyle = '#1E1B4B';
        ctx.fillRect(x, height - bh, 78, bh);
        ctx.fillStyle = '#EC4899';
        ctx.fillRect(x + 10, height - bh + 18, 18, 12);
        ctx.fillStyle = '#22D3EE';
        ctx.fillRect(x + 42, height - bh + 44, 18, 12);
      }
      break;
    }

    case 'game-space-dock': {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 54);
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(cx, height * 1.18, width * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, height * 0.4);
      ctx.rotate(t * 0.35);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-82, 0);
      ctx.lineTo(82, 0);
      ctx.moveTo(0, -82);
      ctx.lineTo(0, 82);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'game-warp-tunnel': {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 12; i++) {
        const p = (i / 12 + t * 0.7) % 1;
        const s = 0.05 + p * p * 1.25;
        ctx.strokeStyle = ARCADE_COLORS[i % ARCADE_COLORS.length];
        ctx.lineWidth = 3 + p * 6;
        ctx.strokeRect(cx - (width * s) / 2, cy - (height * s) / 2, width * s, height * s);
      }
      break;
    }

    case 'game-boomerang-arc': {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 5; i++) {
        const a = t * 1.3 + (i * Math.PI * 2) / 5;
        const x = cx + Math.cos(a) * width * 0.28;
        const y = cy + Math.sin(a * 2) * height * 0.22;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 9 + i);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0.2, Math.PI * 0.9);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'game-bubble-shooter': {
      ctx.fillStyle = '#120D2A';
      ctx.fillRect(0, 0, width, height);
      const r = 24;
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < Math.ceil(width / (r * 2)) + 1; col++) {
          const bx = col * r * 2 + (row % 2 ? r : 0);
          const by = 40 + row * r * 1.72 + Math.sin(t * 2 + row) * 6;
          ctx.fillStyle = ARCADE_COLORS[(row + col) % ARCADE_COLORS.length];
          ctx.beginPath();
          ctx.arc(bx, by, r - 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(bx - 7, by - 7, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const sy = height - ((t * 360) % (height * 0.72));
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(cx + Math.sin(t * 2.2) * 140, sy, r - 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game-tower-beams': {
      ctx.fillStyle = '#052E16';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.25);
      ctx.lineTo(width * 0.5, height * 0.25);
      ctx.lineTo(width * 0.5, height * 0.75);
      ctx.lineTo(width, height * 0.75);
      ctx.stroke();
      const creepX = width * ((t * 0.22) % 1);
      const creepY = creepX < width * 0.5 ? height * 0.25 : height * 0.75;
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(width * 0.3, height * 0.5);
      ctx.lineTo(creepX, creepY);
      ctx.stroke();
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.arc(width * 0.3, height * 0.5, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(creepX - 14, creepY - 14, 28, 28);
      break;
    }

    case 'game-chess-neon': {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, width, height);
      const n = 8;
      const sz = minDim * 0.085;
      const ox = cx - (n * sz) / 2;
      const oy = cy - (n * sz) / 2;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const lit = (r + c) % 2 === 0;
          ctx.fillStyle = lit ? '#4F46E5' : '#0F172A';
          ctx.fillRect(ox + c * sz, oy + r * sz, sz - 2, sz - 2);
        }
      }
      const pulseR = Math.floor(t * 2) % n;
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 4;
      ctx.strokeRect(ox + pulseR * sz, oy + ((pulseR * 3) % n) * sz, sz - 2, sz - 2);
      break;
    }

    case 'game-crt-bars': {
      const bars = ['#E2E8F0', '#FACC15', '#22D3EE', '#22C55E', '#E879F9', '#EF4444', '#3B82F6'];
      bars.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect((i * width) / bars.length, 0, width / bars.length + 1, height * 0.78);
      });
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, height * 0.78, width, height * 0.22);
      const barY = (t * 140) % height;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, barY, width, 40);
      drawScanlines(ctx, width, height, 0.16);
      break;
    }

    case 'game-controller-glow': {
      ctx.fillStyle = '#0F0A24';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(cx - 210, cy - 105, 420, 210, 72);
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(cx - 145, cy - 16, 74, 32);
      ctx.fillRect(cx - 124, cy - 37, 32, 74);
      const btns = [
        [108, -32, '#FACC15'],
        [142, 0, '#EF4444'],
        [108, 32, '#22C55E'],
        [74, 0, '#3B82F6'],
      ] as const;
      btns.forEach(([bx, by, col], i) => {
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 3 + i));
        ctx.beginPath();
        ctx.arc(cx + bx, cy + by, 16, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      break;
    }

    case 'game-campfire-save': {
      ctx.fillStyle = '#080C18';
      ctx.fillRect(0, 0, width, height);
      drawStarsField(ctx, width, height, t, 50);
      const g = ctx.createRadialGradient(cx, height * 0.72, 12, cx, height * 0.72, 240);
      g.addColorStop(0, 'rgba(251,146,60,0.62)');
      g.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(cx - 56, height * 0.74, 112, 16);
      const flick = 1 + 0.14 * Math.sin(t * 10);
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(cx - 32, height * 0.74);
      ctx.lineTo(cx, height * 0.74 - 88 * flick);
      ctx.lineTo(cx + 32, height * 0.74);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(cx - 16, height * 0.74);
      ctx.lineTo(cx, height * 0.74 - 54 * flick);
      ctx.lineTo(cx + 16, height * 0.74);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'game-loading-bars': {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.translate(cx, cy - 30);
      ctx.rotate(t * 2.2);
      for (let i = 0; i < 8; i++) {
        ctx.strokeStyle = ARCADE_COLORS[i];
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 62, i * (Math.PI / 4), i * (Math.PI / 4) + 0.5);
        ctx.stroke();
      }
      ctx.restore();
      const prog = (t * 0.32) % 1;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 160, cy + 72, 320, 22);
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(cx - 156, cy + 76, 312 * prog, 14);
      break;
    }

    case 'game-high-score': {
      ctx.fillStyle = '#1E0833';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 8;
      ctx.strokeRect(width * 0.14, height * 0.2, width * 0.72, height * 0.6);
      for (let i = 0; i < 16; i++) {
        const lit = (i + Math.floor(t * 8)) % 2 === 0;
        ctx.fillStyle = lit ? '#FEF08A' : '#78350F';
        ctx.beginPath();
        ctx.arc(width * (0.16 + (i / 15) * 0.68), height * 0.2, 8, 0, Math.PI * 2);
        ctx.arc(width * (0.16 + (i / 15) * 0.68), height * 0.8, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FDE047';
      ctx.font = '900 58px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('HIGH SCORE', cx, cy - 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 42px monospace';
      ctx.fillText(String(Math.floor(124500 + t * 120)), cx, cy + 44);
      break;
    }

    case 'game-boss-warning': {
      ctx.fillStyle = '#181105';
      ctx.fillRect(0, 0, width, height);
      const off = (t * 95) % 64;
      ctx.save();
      ctx.fillStyle = '#F59E0B';
      for (let x = -width; x < width * 2; x += 64) {
        ctx.fillRect(x + off, 0, 28, 36);
        ctx.fillRect(x - off, height - 36, 28, 36);
      }
      ctx.restore();
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 4));
      ctx.fillStyle = `rgba(245,158,11,${pulse})`;
      ctx.font = '900 72px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('WARNING', cx, cy);
      drawScanlines(ctx, width, height, 0.14);
      break;
    }
  }
}
