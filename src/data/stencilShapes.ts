export type StencilCategory = 'geometry' | 'holiday' | 'nature' | 'fun';

export type StencilMode = 'stencil' | 'stamp';

export type StampStyle = 'fill' | 'outline' | 'both';

export interface StencilContour {
  points: Array<[number, number]>;
  closed: boolean;
}

export interface StencilShapeDefinition {
  id: string;
  name: string;
  category: StencilCategory;
  /** Primary closed cutout / stamp silhouette contours in normalized [-1, 1] space */
  contours: StencilContour[];
  /** Optional etched guide lines or interior details rendered on outline trace / SVG preview */
  detailContours?: StencilContour[];
  /** Set for open-path shapes (e.g. spiral) so stencil cutout & fill use a ribbon track width */
  openTrackWidth?: number;
}

export interface ActiveStencilPlacement {
  shapeId: string;
  /** Center X in canvas coordinates (0..1200) */
  cx: number;
  /** Center Y in canvas coordinates (0..840) */
  cy: number;
  /** Half-extent radius in canvas pixels (40..360) */
  radius: number;
  /** Rotation in degrees (-180..180) */
  rotationDeg: number;
}

function makeCircle(cx: number, cy: number, r: number, steps = 48): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

function makeRegularPolygon(
  sides: number,
  r: number,
  startAngle = -Math.PI / 2
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < sides; i++) {
    const a = startAngle + (i / sides) * Math.PI * 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

function makeStar(
  pointsCount: number,
  outerR: number,
  innerR: number,
  startAngle = -Math.PI / 2
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const total = pointsCount * 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = startAngle + (i / total) * Math.PI * 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

function makeHeart(steps = 56): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rawX = 16 * Math.pow(Math.sin(t), 3);
    const rawY = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    pts.push([rawX / 17.5, (rawY + 1.5) / 17.5]);
  }
  return pts;
}

function makeCrescent(steps = 36): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  // Outer arc from top-ish to bottom-ish clockwise
  const startOuter = -Math.PI * 0.42;
  const endOuter = Math.PI * 1.42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startOuter + (endOuter - startOuter) * t;
    pts.push([Math.cos(a) * 0.86, Math.sin(a) * 0.86]);
  }
  // Inner concave arc returning back
  const startInner = Math.PI * 1.24;
  const endInner = -Math.PI * 0.24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startInner + (endInner - startInner) * t;
    pts.push([0.3 + Math.cos(a) * 0.66, -0.06 + Math.sin(a) * 0.66]);
  }
  return pts;
}

function makeSpiral(turns = 2.65, steps = 84): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const maxTheta = turns * Math.PI * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = t * maxTheta;
    const r = 0.08 + t * 0.82;
    pts.push([Math.cos(theta - Math.PI / 2) * r, Math.sin(theta - Math.PI / 2) * r]);
  }
  return pts;
}

function makeSnowflakeContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  // 6-arm crisp crystalline silhouette as one unified closed polygon
  const pts: Array<[number, number]> = [];
  const armHalfW = 0.078;
  const branchR1 = 0.46;
  const branchR2 = 0.68;

  for (let arm = 0; arm < 6; arm++) {
    const baseAngle = (arm / 6) * Math.PI * 2 - Math.PI / 2;
    const cos = Math.cos(baseAngle);
    const sin = Math.sin(baseAngle);
    const toWorld = (lx: number, ly: number): [number, number] => [
      lx * cos - ly * sin,
      lx * sin + ly * cos,
    ];

    // Walk arm in local X-axis (+X is outward from center)
    const armProfile: Array<[number, number]> = [
      [0.18, -armHalfW],
      [branchR1 - 0.08, -armHalfW],
      [branchR1 + 0.08, -0.27],
      [branchR1 + 0.16, -0.21],
      [branchR1 + 0.03, -armHalfW],
      [branchR2 - 0.06, -armHalfW],
      [branchR2 + 0.06, -0.19],
      [branchR2 + 0.13, -0.13],
      [branchR2 + 0.04, -armHalfW],
      [0.92, -armHalfW * 0.72],
      [0.98, 0],
      [0.92, armHalfW * 0.72],
      [branchR2 + 0.04, armHalfW],
      [branchR2 + 0.13, 0.13],
      [branchR2 + 0.06, 0.19],
      [branchR2 - 0.06, armHalfW],
      [branchR1 + 0.03, armHalfW],
      [branchR1 + 0.16, 0.21],
      [branchR1 + 0.08, 0.27],
      [branchR1 - 0.08, armHalfW],
      [0.18, armHalfW],
    ];
    for (const [lx, ly] of armProfile) {
      pts.push(toWorld(lx, ly));
    }
  }

  return {
    contours: [{points: pts, closed: true}],
    detailContours: [{points: makeRegularPolygon(6, 0.22, -Math.PI / 2), closed: true}],
  };
}

function makePineTreeContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const tree: Array<[number, number]> = [
    [0, -0.95],
    [0.34, -0.42],
    [0.17, -0.42],
    [0.54, 0.04],
    [0.29, 0.04],
    [0.74, 0.56],
    [0.16, 0.56],
    [0.16, 0.92],
    [-0.16, 0.92],
    [-0.16, 0.56],
    [-0.74, 0.56],
    [-0.29, 0.04],
    [-0.54, 0.04],
    [-0.17, -0.42],
    [-0.34, -0.42],
  ];

  // Classic topper star outline + garland swoops as etched details
  const detailContours: StencilContour[] = [
    {
      points: [
        [-0.28, -0.22],
        [0, -0.14],
        [0.28, -0.22],
      ],
      closed: false,
    },
    {
      points: [
        [-0.46, 0.26],
        [0, 0.37],
        [0.46, 0.26],
      ],
      closed: false,
    },
  ];
  return {contours: [{points: tree, closed: true}], detailContours};
}

function makeCandyCaneContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const pts: Array<[number, number]> = [];
  const hookCenterX = -0.05;
  const hookCenterY = -0.44;
  const outerR = 0.44;
  const innerR = 0.16;

  // Outer hook from left end up over the top to right shaft
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI - (i / 18) * Math.PI;
    pts.push([hookCenterX + Math.cos(a) * outerR, hookCenterY - Math.sin(a) * outerR]);
  }
  // Right shaft down + rounded bottom tip
  pts.push([hookCenterX + outerR, 0.78]);
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    const midX = hookCenterX + (outerR + innerR) * 0.5;
    const halfW = (outerR - innerR) * 0.5;
    pts.push([midX + Math.cos(a) * halfW, 0.78 + Math.sin(a) * halfW]);
  }
  // Inner shaft up + inner hook curve
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI;
    pts.push([hookCenterX + Math.cos(a) * innerR, hookCenterY - Math.sin(a) * innerR]);
  }
  // Rounded left hook tip
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    const midX = hookCenterX - (outerR + innerR) * 0.5;
    const halfW = (outerR - innerR) * 0.5;
    pts.push([midX + Math.cos(a) * halfW, hookCenterY + Math.sin(a) * halfW]);
  }

  const stripes: StencilContour[] = [
    {
      points: [
        [0.12, 0.52],
        [0.38, 0.38],
      ],
      closed: false,
    },
    {
      points: [
        [0.12, 0.16],
        [0.38, 0.02],
      ],
      closed: false,
    },
    {
      points: [
        [0.12, -0.2],
        [0.38, -0.34],
      ],
      closed: false,
    },
    {
      points: [
        [-0.08, -0.6],
        [-0.02, -0.88],
      ],
      closed: false,
    },
    {
      points: [
        [-0.24, -0.45],
        [-0.46, -0.58],
      ],
      closed: false,
    },
  ];

  return {contours: [{points: pts, closed: true}], detailContours: stripes};
}

function makeBellContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const bell: Array<[number, number]> = [
    [-0.1, -0.82],
    [0, -0.9],
    [0.1, -0.82],
    [0.09, -0.68],
    [0.34, -0.58],
    [0.48, -0.28],
    [0.54, 0.16],
    [0.72, 0.5],
    [0.72, 0.58],
    [-0.72, 0.58],
    [-0.72, 0.5],
    [-0.54, 0.16],
    [-0.48, -0.28],
    [-0.34, -0.58],
    [-0.09, -0.68],
  ];
  const clapper = makeCircle(0, 0.72, 0.17, 24);
  const rimHighlight: StencilContour = {
    points: [
      [-0.56, 0.44],
      [0.56, 0.44],
    ],
    closed: false,
  };
  return {
    contours: [
      {points: bell, closed: true},
      {points: clapper, closed: true},
    ],
    detailContours: [rimHighlight],
  };
}

function makePumpkinContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const body: Array<[number, number]> = [];
  const steps = 48;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    // Slightly lobed wide pumpkin oval
    const lobe = 1 + 0.045 * Math.cos(a * 4);
    const px = Math.cos(a) * 0.88 * lobe;
    const py = 0.14 + Math.sin(a) * 0.66 * lobe;
    body.push([px, py]);
  }
  const stem: Array<[number, number]> = [
    [-0.1, -0.46],
    [-0.07, -0.78],
    [0.14, -0.88],
    [0.2, -0.74],
    [0.1, -0.46],
  ];

  const ribLeft: Array<[number, number]> = [];
  const ribRight: Array<[number, number]> = [];
  for (let i = 0; i <= 14; i++) {
    const a = -Math.PI * 0.44 + (i / 14) * Math.PI * 0.88;
    ribLeft.push([-0.34 * Math.cos(a), 0.14 + 0.62 * Math.sin(a)]);
    ribRight.push([0.34 * Math.cos(a), 0.14 + 0.62 * Math.sin(a)]);
  }

  return {
    contours: [
      {points: stem, closed: true},
      {points: body, closed: true},
    ],
    detailContours: [
      {points: ribLeft, closed: false},
      {points: ribRight, closed: false},
    ],
  };
}

function makeCloverContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const pts: Array<[number, number]> = [];
  const leafOffset = 0.44;
  const leafRadius = 0.42;
  const centers: Array<[number, number]> = [
    [0, -leafOffset],
    [leafOffset, 0],
    [0, leafOffset],
    [-leafOffset, 0],
  ];

  for (let l = 0; l < 4; l++) {
    const [cx, cy] = centers[l];
    const baseA = (l / 4) * Math.PI * 2 - Math.PI / 2;
    for (let i = 0; i <= 14; i++) {
      const a = baseA - Math.PI * 0.66 + (i / 14) * Math.PI * 1.32;
      // Subtle heart dimple at outer tip of each clover leaf
      const distToTip = Math.abs(a - baseA);
      const dimple = distToTip < 0.25 ? (0.25 - distToTip) * 0.35 : 0;
      const r = leafRadius - dimple;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  const stem: Array<[number, number]> = [
    [-0.06, 0.32],
    [0.06, 0.32],
    [0.14, 0.94],
    [0.0, 0.94],
  ];

  return {
    contours: [
      {points: pts, closed: true},
      {points: stem, closed: true},
    ],
    detailContours: [
      {points: [[0, 0], [0, -0.58]], closed: false},
      {points: [[0, 0], [0.58, 0]], closed: false},
      {points: [[0, 0], [-0.58, 0]], closed: false},
    ],
  };
}

function makeGiftBoxContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const box: Array<[number, number]> = [
    [-0.76, -0.44],
    [0.76, -0.44],
    [0.76, -0.18],
    [0.68, -0.18],
    [0.68, 0.84],
    [-0.68, 0.84],
    [-0.68, -0.18],
    [-0.76, -0.18],
  ];
  const leftBow: Array<[number, number]> = [
    [0, -0.44],
    [-0.44, -0.84],
    [-0.56, -0.66],
    [-0.36, -0.44],
  ];
  const rightBow: Array<[number, number]> = [
    [0, -0.44],
    [0.36, -0.44],
    [0.56, -0.66],
    [0.44, -0.84],
  ];

  return {
    contours: [
      {points: box, closed: true},
      {points: leftBow, closed: true},
      {points: rightBow, closed: true},
    ],
    detailContours: [
      {
        points: [
          [-0.68, -0.18],
          [0.68, -0.18],
        ],
        closed: false,
      },
      {
        points: [
          [-0.12, -0.44],
          [-0.12, 0.84],
        ],
        closed: false,
      },
      {
        points: [
          [0.12, -0.44],
          [0.12, 0.84],
        ],
        closed: false,
      },
      {
        points: [
          [-0.68, 0.24],
          [0.68, 0.24],
        ],
        closed: false,
      },
      {
        points: [
          [-0.68, 0.44],
          [0.68, 0.44],
        ],
        closed: false,
      },
    ],
  };
}

function makeSnowmanContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  // Unified snowman silhouette + top hat
  const pts: Array<[number, number]> = [
    [-0.22, -0.94],
    [0.22, -0.94],
    [0.22, -0.7],
    [0.36, -0.7],
    [0.36, -0.6],
    [0.24, -0.6],
  ];
  // Right side of head, mid, bottom balls
  const rightHead = makeCircle(0, -0.44, 0.25, 24).filter(([x, y]) => x >= 0 && y > -0.62);
  rightHead.sort((a, b) => a[1] - b[1]);
  pts.push(...rightHead);

  const rightMid = makeCircle(0, -0.02, 0.34, 28).filter(([x, y]) => x >= 0 && y > -0.24 && y < 0.22);
  rightMid.sort((a, b) => a[1] - b[1]);
  pts.push(...rightMid);

  const rightBot = makeCircle(0, 0.48, 0.44, 32).filter(([x, y]) => x >= 0 && y > 0.16);
  rightBot.sort((a, b) => a[1] - b[1]);
  pts.push(...rightBot);

  const leftBot = makeCircle(0, 0.48, 0.44, 32).filter(([x, y]) => x < 0 && y > 0.16);
  leftBot.sort((a, b) => b[1] - a[1]);
  pts.push(...leftBot);

  const leftMid = makeCircle(0, -0.02, 0.34, 28).filter(([x, y]) => x < 0 && y > -0.24 && y < 0.22);
  leftMid.sort((a, b) => b[1] - a[1]);
  pts.push(...leftMid);

  const leftHead = makeCircle(0, -0.44, 0.25, 24).filter(([x, y]) => x < 0 && y > -0.62);
  leftHead.sort((a, b) => b[1] - a[1]);
  pts.push(...leftHead);

  pts.push([-0.24, -0.6], [-0.36, -0.6], [-0.36, -0.7], [-0.22, -0.7]);

  const detailContours: StencilContour[] = [
    {points: [[-0.22, -0.23], [0.22, -0.23]], closed: false},
    {points: [[0.14, -0.23], [0.24, 0.02]], closed: false},
    {points: makeCircle(-0.08, -0.48, 0.03, 10), closed: true},
    {points: makeCircle(0.08, -0.48, 0.03, 10), closed: true},
    {points: [[0, -0.42], [0.16, -0.39], [0, -0.36]], closed: true},
    {points: makeCircle(0, -0.04, 0.035, 10), closed: true},
    {points: makeCircle(0, 0.1, 0.035, 10), closed: true},
    {points: makeCircle(0, 0.42, 0.04, 10), closed: true},
  ];
  return {contours: [{points: pts, closed: true}], detailContours};
}

function makeOrnamentContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const cap: Array<[number, number]> = [
    [-0.18, -0.74],
    [-0.16, -0.58],
    [0.16, -0.58],
    [0.18, -0.74],
  ];
  const loop = makeCircle(0, -0.84, 0.11, 20);
  const ball = makeCircle(0, 0.12, 0.72, 48);
  const detailContours: StencilContour[] = [
    {
      points: [
        [-0.68, -0.04],
        [-0.4, 0.12],
        [-0.14, -0.04],
        [0.14, 0.12],
        [0.4, -0.04],
        [0.68, 0.12],
      ],
      closed: false,
    },
    {
      points: [
        [-0.68, 0.24],
        [-0.4, 0.4],
        [-0.14, 0.24],
        [0.14, 0.4],
        [0.4, 0.24],
        [0.68, 0.4],
      ],
      closed: false,
    },
  ];
  return {
    contours: [
      {points: loop, closed: true},
      {points: cap, closed: true},
      {points: ball, closed: true},
    ],
    detailContours,
  };
}

function makeStockingContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const cuff: Array<[number, number]> = [
    [-0.44, -0.86],
    [0.34, -0.86],
    [0.38, -0.54],
    [-0.48, -0.54],
  ];
  const boot: Array<[number, number]> = [
    [-0.4, -0.54],
    [0.3, -0.54],
    [0.3, 0.18],
    [0.58, 0.34],
    [0.72, 0.56],
    [0.62, 0.8],
    [0.34, 0.88],
    [-0.26, 0.84],
    [-0.48, 0.64],
    [-0.4, 0.26],
  ];
  const detailContours: StencilContour[] = [
    {points: [[-0.46, -0.7], [0.36, -0.7]], closed: false},
    {points: [[-0.4, 0.34], [-0.14, 0.44], [-0.18, 0.78]], closed: false},
    {points: [[0.34, 0.34], [0.22, 0.64], [0.36, 0.86]], closed: false},
  ];
  return {
    contours: [
      {points: cuff, closed: true},
      {points: boot, closed: true},
    ],
    detailContours,
  };
}

function makeGingerbreadContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const pts: Array<[number, number]> = [];
  // Head top arc
  for (let i = 0; i <= 18; i++) {
    const a = -Math.PI * 1.18 + (i / 18) * Math.PI * 1.36;
    pts.push([Math.cos(a) * 0.29, -0.58 + Math.sin(a) * 0.28]);
  }
  // Right arm
  pts.push([0.66, -0.28], [0.76, -0.14], [0.64, -0.02], [0.27, -0.06]);
  // Right leg
  pts.push([0.38, 0.78], [0.26, 0.9], [0.1, 0.82], [0, 0.44]);
  // Left leg
  pts.push([-0.1, 0.82], [-0.26, 0.9], [-0.38, 0.78], [-0.27, -0.06]);
  // Left arm
  pts.push([-0.64, -0.02], [-0.76, -0.14], [-0.66, -0.28]);

  const detailContours: StencilContour[] = [
    {points: makeCircle(-0.1, -0.62, 0.04, 10), closed: true},
    {points: makeCircle(0.1, -0.62, 0.04, 10), closed: true},
    {
      points: [
        [-0.12, -0.47],
        [0, -0.4],
        [0.12, -0.47],
      ],
      closed: false,
    },
    {points: makeCircle(0, -0.08, 0.05, 10), closed: true},
    {points: makeCircle(0, 0.14, 0.05, 10), closed: true},
  ];
  return {contours: [{points: pts, closed: true}], detailContours};
}

function makeSunContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  // Unified sun burst star + inner center circle detail
  return {
    contours: [{points: makeStar(12, 0.94, 0.58), closed: true}],
    detailContours: [{points: makeCircle(0, 0, 0.42, 32), closed: true}],
  };
}

function makeCloudContours(): StencilContour[] {
  const pts: Array<[number, number]> = [
    [-0.58, 0.48],
    [0.58, 0.48],
  ];
  // Right bump -> top-right -> top crown -> left bump
  const puffs: Array<{cx: number; cy: number; r: number; a0: number; a1: number}> = [
    {cx: 0.56, cy: 0.2, r: 0.28, a0: Math.PI * 0.5, a1: -Math.PI * 0.35},
    {cx: 0.32, cy: -0.08, r: 0.32, a0: Math.PI * 0.05, a1: -Math.PI * 0.72},
    {cx: -0.1, cy: -0.18, r: 0.38, a0: -Math.PI * 0.15, a1: -Math.PI * 0.92},
    {cx: -0.54, cy: 0.16, r: 0.32, a0: -Math.PI * 0.68, a1: -Math.PI * 1.5},
  ];
  for (const puff of puffs) {
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const a = puff.a0 + (puff.a1 - puff.a0) * (i / steps);
      pts.push([puff.cx + Math.cos(a) * puff.r, puff.cy + Math.sin(a) * puff.r]);
    }
  }
  return [{points: pts, closed: true}];
}

function makeLeafContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const pts: Array<[number, number]> = [
    [0, -0.92],
    [0.24, -0.56],
    [0.48, -0.64],
    [0.38, -0.34],
    [0.78, -0.24],
    [0.52, 0.02],
    [0.64, 0.24],
    [0.26, 0.28],
    [0.08, 0.5],
    [0.08, 0.9],
    [-0.08, 0.9],
    [-0.08, 0.5],
    [-0.26, 0.28],
    [-0.64, 0.24],
    [-0.52, 0.02],
    [-0.78, -0.24],
    [-0.38, -0.34],
    [-0.48, -0.64],
    [-0.24, -0.56],
  ];
  const detailContours: StencilContour[] = [
    {points: [[0, -0.68], [0, 0.48]], closed: false},
    {points: [[0, 0.08], [0.44, -0.14]], closed: false},
    {points: [[0, 0.08], [-0.44, -0.14]], closed: false},
    {points: [[0, -0.22], [0.3, -0.44]], closed: false},
    {points: [[0, -0.22], [-0.3, -0.44]], closed: false},
  ];
  return {contours: [{points: pts, closed: true}], detailContours};
}

function makeFlowerContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const pts: Array<[number, number]> = [];
  const petals = 6;
  const stepsPerPetal = 14;
  for (let p = 0; p < petals; p++) {
    const baseA = (p / petals) * Math.PI * 2 - Math.PI / 2;
    const petalCx = Math.cos(baseA) * 0.48;
    const petalCy = Math.sin(baseA) * 0.48;
    for (let i = 0; i <= stepsPerPetal; i++) {
      const a = baseA - Math.PI * 0.62 + (i / stepsPerPetal) * Math.PI * 1.24;
      pts.push([petalCx + Math.cos(a) * 0.36, petalCy + Math.sin(a) * 0.36]);
    }
  }
  return {
    contours: [{points: pts, closed: true}],
    detailContours: [{points: makeCircle(0, 0, 0.25, 24), closed: true}],
  };
}

function makeButterflyContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const pts: Array<[number, number]> = [
    [0, -0.48],
    [0.09, -0.28],
    // Right upper wing
    [0.36, -0.74],
    [0.74, -0.72],
    [0.92, -0.44],
    [0.82, -0.08],
    [0.44, 0.12],
    // Right lower wing
    [0.72, 0.26],
    [0.64, 0.62],
    [0.34, 0.72],
    [0.09, 0.42],
    // Body tail
    [0, 0.62],
    [-0.09, 0.42],
    // Left lower wing
    [-0.34, 0.72],
    [-0.64, 0.62],
    [-0.72, 0.26],
    [-0.44, 0.12],
    // Left upper wing
    [-0.82, -0.08],
    [-0.92, -0.44],
    [-0.74, -0.72],
    [-0.36, -0.74],
    [-0.09, -0.28],
  ];
  const detailContours: StencilContour[] = [
    {points: [[0, -0.44], [0, 0.54]], closed: false},
    {points: [[0, -0.46], [-0.18, -0.82]], closed: false},
    {points: [[0, -0.46], [0.18, -0.82]], closed: false},
    {points: makeCircle(0.56, -0.36, 0.12, 16), closed: true},
    {points: makeCircle(-0.56, -0.36, 0.12, 16), closed: true},
  ];
  return {contours: [{points: pts, closed: true}], detailContours};
}

function makePawPrintContours(): StencilContour[] {
  const pad: Array<[number, number]> = [
    [0, -0.14],
    [0.32, 0.04],
    [0.48, 0.36],
    [0.34, 0.68],
    [0, 0.58],
    [-0.34, 0.68],
    [-0.48, 0.36],
    [-0.32, 0.04],
  ];
  const makeOval = (cx: number, cy: number, rx: number, ry: number, tilt: number) => {
    const pts: Array<[number, number]> = [];
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      pts.push([cx + lx * cos - ly * sin, cy + lx * sin + ly * cos]);
    }
    return pts;
  };

  return [
    {points: pad, closed: true},
    {points: makeOval(-0.56, -0.18, 0.15, 0.22, -0.35), closed: true},
    {points: makeOval(-0.2, -0.52, 0.16, 0.24, -0.12), closed: true},
    {points: makeOval(0.2, -0.52, 0.16, 0.24, 0.12), closed: true},
    {points: makeOval(0.56, -0.18, 0.15, 0.22, 0.35), closed: true},
  ];
}

function makeCrownContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const crown: Array<[number, number]> = [
    [-0.82, 0.58],
    [-0.88, -0.38],
    [-0.42, 0.06],
    [0, -0.64],
    [0.42, 0.06],
    [0.88, -0.38],
    [0.82, 0.58],
  ];
  const detailContours: StencilContour[] = [
    {points: [[-0.82, 0.38], [0.82, 0.38]], closed: false},
    {points: makeCircle(0, -0.74, 0.09, 14), closed: true},
    {points: makeCircle(-0.88, -0.46, 0.08, 14), closed: true},
    {points: makeCircle(0.88, -0.46, 0.08, 14), closed: true},
  ];
  return {contours: [{points: crown, closed: true}], detailContours};
}

function makeRocketContours(): {
  contours: StencilContour[];
  detailContours: StencilContour[];
} {
  const body: Array<[number, number]> = [
    [0, -0.94],
    [0.24, -0.52],
    [0.32, 0.18],
    [0.64, 0.54],
    [0.54, 0.72],
    [0.26, 0.52],
    [0.18, 0.68],
    [-0.18, 0.68],
    [-0.26, 0.52],
    [-0.54, 0.72],
    [-0.64, 0.54],
    [-0.32, 0.18],
    [-0.24, -0.52],
  ];
  const detailContours: StencilContour[] = [
    {points: makeCircle(0, -0.14, 0.16, 20), closed: true},
    {points: [[-0.24, -0.44], [0.24, -0.44]], closed: false},
    {points: [[-0.12, 0.72], [0, 0.94], [0.12, 0.72]], closed: false},
  ];
  return {contours: [{points: body, closed: true}], detailContours};
}

function makeMusicNoteContours(): StencilContour[] {
  const beamAndStems: Array<[number, number]> = [
    [-0.26, -0.64],
    [0.64, -0.84],
    [0.64, 0.48],
    [0.48, 0.48],
    [0.48, -0.56],
    [-0.1, -0.44],
    [-0.1, 0.64],
    [-0.26, 0.64],
  ];
  const headLeft = makeCircle(-0.34, 0.62, 0.24, 24);
  const headRight = makeCircle(0.4, 0.46, 0.24, 24);
  return [
    {points: beamAndStems, closed: true},
    {points: headLeft, closed: true},
    {points: headRight, closed: true},
  ];
}

function makeSpeechBubbleContours(): StencilContour[] {
  const pts: Array<[number, number]> = [];
  // Rounded rectangle top & right & bottom to tail
  const rx = 0.84;
  const ry = 0.6;
  const cy = -0.1;
  const corner = 0.28;
  const addArc = (cxA: number, cyA: number, a0: number, a1: number) => {
    for (let i = 0; i <= 8; i++) {
      const a = a0 + (a1 - a0) * (i / 8);
      pts.push([cxA + Math.cos(a) * corner, cyA + Math.sin(a) * corner]);
    }
  };
  addArc(-rx + corner, cy - ry + corner, Math.PI, Math.PI * 1.5);
  addArc(rx - corner, cy - ry + corner, Math.PI * 1.5, Math.PI * 2);
  addArc(rx - corner, cy + ry - corner, 0, Math.PI * 0.5);
  // Tail
  pts.push([-0.14, cy + ry], [-0.46, 0.86], [-0.38, cy + ry]);
  addArc(-rx + corner, cy + ry - corner, Math.PI * 0.5, Math.PI);
  return [{points: pts, closed: true}];
}

const snowflake = makeSnowflakeContours();
const pineTree = makePineTreeContours();
const candyCane = makeCandyCaneContours();
const bell = makeBellContours();
const pumpkin = makePumpkinContours();
const clover = makeCloverContours();
const giftBox = makeGiftBoxContours();
const snowman = makeSnowmanContours();
const ornament = makeOrnamentContours();
const stocking = makeStockingContours();
const gingerbread = makeGingerbreadContours();
const sunShape = makeSunContours();
const leafShape = makeLeafContours();
const flowerShape = makeFlowerContours();
const butterflyShape = makeButterflyContours();
const crownShape = makeCrownContours();
const rocketShape = makeRocketContours();

export const STENCIL_SHAPES: StencilShapeDefinition[] = [
  // Classic Geometrical Shapes (10)
  {
    id: 'circle',
    name: 'Circle',
    category: 'geometry',
    contours: [{points: makeCircle(0, 0, 0.88, 56), closed: true}],
  },
  {
    id: 'square',
    name: 'Square',
    category: 'geometry',
    contours: [
      {
        points: [
          [-0.78, -0.78],
          [0.78, -0.78],
          [0.78, 0.78],
          [-0.78, 0.78],
        ],
        closed: true,
      },
    ],
  },
  {
    id: 'triangle',
    name: 'Triangle',
    category: 'geometry',
    contours: [{points: makeRegularPolygon(3, 0.9, -Math.PI / 2), closed: true}],
  },
  {
    id: 'diamond',
    name: 'Diamond',
    category: 'geometry',
    contours: [
      {
        points: [
          [0, -0.92],
          [0.72, 0],
          [0, 0.92],
          [-0.72, 0],
        ],
        closed: true,
      },
    ],
  },
  {
    id: 'pentagon',
    name: 'Pentagon',
    category: 'geometry',
    contours: [{points: makeRegularPolygon(5, 0.88, -Math.PI / 2), closed: true}],
  },
  {
    id: 'hexagon',
    name: 'Hexagon',
    category: 'geometry',
    contours: [{points: makeRegularPolygon(6, 0.88, -Math.PI / 2), closed: true}],
  },
  {
    id: 'star-4',
    name: '4-Point Star',
    category: 'geometry',
    contours: [{points: makeStar(4, 0.94, 0.3), closed: true}],
  },
  {
    id: 'star-5',
    name: '5-Point Star',
    category: 'geometry',
    contours: [{points: makeStar(5, 0.92, 0.39), closed: true}],
  },
  {
    id: 'star-6',
    name: '6-Point Star',
    category: 'geometry',
    contours: [{points: makeStar(6, 0.92, 0.48), closed: true}],
  },
  {
    id: 'star-7',
    name: '7-Point Star',
    category: 'geometry',
    contours: [{points: makeStar(7, 0.92, 0.44), closed: true}],
  },
  {
    id: 'star-8',
    name: '8-Point Star',
    category: 'geometry',
    contours: [{points: makeStar(8, 0.92, 0.48), closed: true}],
  },
  {
    id: 'star-10',
    name: '10-Point Star',
    category: 'geometry',
    contours: [{points: makeStar(10, 0.94, 0.5), closed: true}],
  },
  {
    id: 'star-12',
    name: '12-Point Star',
    category: 'geometry',
    contours: [{points: makeStar(12, 0.94, 0.52), closed: true}],
  },
  {
    id: 'star-16',
    name: '16-Point Starburst',
    category: 'geometry',
    contours: [{points: makeStar(16, 0.95, 0.58), closed: true}],
  },
  {
    id: 'crescent',
    name: 'Crescent Moon',
    category: 'geometry',
    contours: [{points: makeCrescent(32), closed: true}],
  },
  {
    id: 'spiral',
    name: 'Spiral',
    category: 'geometry',
    contours: [{points: makeSpiral(2.55, 84), closed: false}],
    openTrackWidth: 0.16,
  },

  // Holiday & Seasonal Shapes (12)
  {
    id: 'heart',
    name: 'Heart',
    category: 'holiday',
    contours: [{points: makeHeart(56), closed: true}],
  },
  {
    id: 'snowflake',
    name: 'Snowflake',
    category: 'holiday',
    contours: snowflake.contours,
    detailContours: snowflake.detailContours,
  },
  {
    id: 'pine-tree',
    name: 'Holiday Tree',
    category: 'holiday',
    contours: pineTree.contours,
    detailContours: pineTree.detailContours,
  },
  {
    id: 'candy-cane',
    name: 'Candy Cane',
    category: 'holiday',
    contours: candyCane.contours,
    detailContours: candyCane.detailContours,
  },
  {
    id: 'bell',
    name: 'Jingle Bell',
    category: 'holiday',
    contours: bell.contours,
    detailContours: bell.detailContours,
  },
  {
    id: 'snowman',
    name: 'Snowman',
    category: 'holiday',
    contours: snowman.contours,
    detailContours: snowman.detailContours,
  },
  {
    id: 'ornament',
    name: 'Ornament',
    category: 'holiday',
    contours: ornament.contours,
    detailContours: ornament.detailContours,
  },
  {
    id: 'stocking',
    name: 'Stocking',
    category: 'holiday',
    contours: stocking.contours,
    detailContours: stocking.detailContours,
  },
  {
    id: 'gingerbread',
    name: 'Gingerbread',
    category: 'holiday',
    contours: gingerbread.contours,
    detailContours: gingerbread.detailContours,
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    category: 'holiday',
    contours: pumpkin.contours,
    detailContours: pumpkin.detailContours,
  },
  {
    id: 'clover',
    name: 'Clover',
    category: 'holiday',
    contours: clover.contours,
    detailContours: clover.detailContours,
  },
  {
    id: 'gift-box',
    name: 'Gift Box',
    category: 'holiday',
    contours: giftBox.contours,
    detailContours: giftBox.detailContours,
  },

  // Nature & Sky Shapes (6)
  {
    id: 'sun',
    name: 'Sun',
    category: 'nature',
    contours: sunShape.contours,
    detailContours: sunShape.detailContours,
  },
  {
    id: 'cloud',
    name: 'Fluffy Cloud',
    category: 'nature',
    contours: makeCloudContours(),
  },
  {
    id: 'leaf',
    name: 'Leaf',
    category: 'nature',
    contours: leafShape.contours,
    detailContours: leafShape.detailContours,
  },
  {
    id: 'flower',
    name: 'Daisy Flower',
    category: 'nature',
    contours: flowerShape.contours,
    detailContours: flowerShape.detailContours,
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    category: 'nature',
    contours: butterflyShape.contours,
    detailContours: butterflyShape.detailContours,
  },
  {
    id: 'paw-print',
    name: 'Paw Print',
    category: 'nature',
    contours: makePawPrintContours(),
  },

  // Fun & Studio Shapes (6)
  {
    id: 'crown',
    name: 'Crown',
    category: 'fun',
    contours: crownShape.contours,
    detailContours: crownShape.detailContours,
  },
  {
    id: 'lightning',
    name: 'Lightning',
    category: 'fun',
    contours: [
      {
        points: [
          [0.14, -0.92],
          [-0.46, 0.06],
          [0.02, 0.06],
          [-0.22, 0.92],
          [0.48, -0.1],
          [0.0, -0.1],
        ],
        closed: true,
      },
    ],
  },
  {
    id: 'rocket',
    name: 'Rocket',
    category: 'fun',
    contours: rocketShape.contours,
    detailContours: rocketShape.detailContours,
  },
  {
    id: 'music-note',
    name: 'Music Note',
    category: 'fun',
    contours: makeMusicNoteContours(),
  },
  {
    id: 'speech-bubble',
    name: 'Speech Bubble',
    category: 'fun',
    contours: makeSpeechBubbleContours(),
  },
  {
    id: 'arrow',
    name: 'Arrow',
    category: 'fun',
    contours: [
      {
        points: [
          [-0.86, -0.26],
          [0.1, -0.26],
          [0.1, -0.64],
          [0.9, 0],
          [0.1, 0.64],
          [0.1, 0.26],
          [-0.86, 0.26],
        ],
        closed: true,
      },
    ],
  },
];

export function getStencilShapeById(id: string): StencilShapeDefinition {
  return STENCIL_SHAPES.find((s) => s.id === id) ?? STENCIL_SHAPES[0];
}

export function contoursToSvgPath(
  contours: StencilContour[],
  cx: number,
  cy: number,
  radius: number,
  rotationDeg = 0
): string {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const parts: string[] = [];
  for (const contour of contours) {
    if (contour.points.length === 0) continue;
    for (let i = 0; i < contour.points.length; i++) {
      const [nx, ny] = contour.points[i];
      const rx = (nx * cos - ny * sin) * radius + cx;
      const ry = (nx * sin + ny * cos) * radius + cy;
      parts.push(`${i === 0 ? 'M' : 'L'}${rx.toFixed(2)},${ry.toFixed(2)}`);
    }
    if (contour.closed) {
      parts.push('Z');
    }
  }
  return parts.join(' ');
}
