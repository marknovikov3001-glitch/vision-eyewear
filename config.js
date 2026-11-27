
const M = (f) => `/models/${f}`

export const GLASSES = M('glasses.glb')

const SCULPT = {
  tint: 0.84,
  rough: 0.55,
  env: 0.75
}

export const PROPS = [
  // 1. Anatomy Study
  {
    url: M('anatomy_study_-_eyes.glb'),
    size: 1.7,
    at: 0.27,
    x: -2.7,
    z: -1,
    spd: 1.0,
    rs: 7,
    look: SCULPT
  },

  // 2. Blue Eyeball
  {
    url: M('blue_eyeball_free.glb'),
    size: 1.0,
    at: 0.31,
    x: 2.6,
    z: -3,
    spd: 0.7,
    rs: -5
  },

  // 3. David's Eye Scan
  {
    url: M('davids_eye_-_scan.glb'),
    size: 0.95,
    at: 0.35,
    x: -0.6,
    z: 1.5,
    spd: 1.5,
    rs: 9,
    look: SCULPT
  },

  // 4. Eye Sculpt
  {
    url: M('eye_sculpt_2.glb'),
    size: 1.9,
    at: 0.44,
    x: -3.1,
    z: -0.5,
    spd: 1.2,
    rs: -6,
    look: SCULPT
  },

  // 5. Mannequin Head
  {
    url: M('mannequin_head.glb'),
    size: 3.9,
    at: 0.57,
    x: -2.4,
    z: -2,
    spd: 0.8,
    ry: 0.5,
    turn: 2.5,
    look: SCULPT
  },

  // 6. Woman Head
  {
    url: M('woman_head (1).glb'),
    size: 2.1,
    at: 0.62,
    x: 2.6,
    z: 0,
    spd: 1.6,
    ry: -0.5,
    turn: -2.5,
    look: SCULPT
  }
]

export const GK = {
  x: [
    [0, 0],
    [0.2, 2.5],
    [0.45, -2.6],
    [0.62, 2.4],
    [0.78, 0],
    [1, 0]
  ],
  y: [
    [0, 0.1],
    [0.2, -1.2],
    [0.45, 0.9],
    [0.62, -0.6],
    [0.78, 0],
    [1, 0.2]
  ],
  s: [
    [0, 3.4],
    [0.2, 1.5],
    [0.45, 1.3],
    [0.62, 1.0],
    [0.78, 3.2],
    [1, 3.8]
  ],
  r: [
    [0, -0.5],
    [0.2, 1.6],
    [0.45, 3.1],
    [0.62, 4.4],
    [0.78, 6.3],
    [1, 9.4]
  ]
}

export const WIN = [
  ['#h0', 0, 0, 0.1, 0.18],
  ['#s0', 0, 0, 0.08, 0.14],
  ['#h1', 0.2, 0.26, 0.4, 0.46],
  ['#s1', 0.24, 0.3, 0.4, 0.46],
  ['#h2', 0.47, 0.52, 0.66, 0.7],
  ['#s2', 0.5, 0.55, 0.64, 0.69],
  ['#h3', 0.71, 0.75, 0.85, 0.89],
  ['#s3', 0.73, 0.77, 0.85, 0.89],
  ['#cta', 0.75, 0.79, 0.86, 0.9],
  ['#h4', 0.91, 0.95, 2, 3],
  ['#s4', 0.94, 0.98, 2, 3]
]
