const M = (f) => `/models/${f}`

export const GLASSES = M('glasses.glb')

const SCULPT = {
  tint: 0.84,
  rough: 0.55,
  env: 0.75
}

export const PROPS = [
  {
    url: M('anatomy_study_-_eyes.glb'),
    size: 1.7,
    at: 0.27,
    x: -3.8,
    z: -1.5,
    spd: 1.0,
    ry: 0.12,
    anim: {
      x: 0.09,
      y: 0.14,
      z: 0.06,
      speed: 0.65
    },
    float: {
      amount: 0.12,
      speed: 0.65,
      phase: 0.3
    },
    cursor: 0.36,
    look: SCULPT
  },
  {
    url: M('davids_eye_-_scan.glb'),
    size: 0.95,
    at: 0.35,
    x: -1.0,
    z: 2.5,
    spd: 1.5,
    ry: 0.12,
    anim: {
      x: 0.07,
      y: 0.13,
      z: 0.05,
      speed: 0.9
    },
    float: {
      amount: 0.10,
      speed: 0.85,
      phase: 2.0
    },
    cursor: 0.34,
    look: SCULPT
  },
  {
    url: M('eye_sculpt_2.glb'),
    size: 1.9,
    at: 0.44,
    x: -3.8,
    z: -1.0,
    spd: 1.2,
    ry: 0.12,
    anim: {
      x: 0.08,
      y: 0.14,
      z: 0.06,
      speed: 0.75
    },
    float: {
      amount: 0.13,
      speed: 0.72,
      phase: 4.0
    },
    cursor: 0.38,
    look: SCULPT
  },
  {
    url: M('woman_head (1).glb'),
    size: 2.4,
    at: 0.57,
    x: -3.2,
    z: -1.5,
    spd: 0.9,
    ry: 0.45,
    anim: {
      x: 0.035,
      y: 0.075,
      z: 0.025,
      speed: 0.42
    },
    float: {
      amount: 0.075,
      speed: 0.42,
      phase: 1.2
    },
    cursor: 0.30,
    look: SCULPT
  },
  {
    url: M('mannequin_head.glb'),
    size: 2.8,
    at: 0.72,
    x: 3.2,
    z: -1.5,
    spd: 0.8,
    ry: -2.0,
    anim: {
      x: 0.03,
      y: 0.065,
      z: 0.02,
      speed: 0.36
    },
    float: {
      amount: 0.08,
      speed: 0.48,
      phase: 3.3
    },
    cursor: 0.30,
    look: SCULPT
  }
]

// Approximate focus points in the normalized glasses model.
// These can be fine-tuned after testing the real GLB in the browser.
export const PART_VIEWS = {
  // Front-on view: selecting FRAME or LENSES always returns to this baseline.
  frame: {
    target: [0, 0, 0],
    rotation: [0, 0, 0],
    zoom: 1
  },
  lenses: {
    target: [0, 0, 0],
    rotation: [0, 0, 0],
    zoom: 1.35
  },
  // Three-quarter view toward the hinge area.
  hinge: {
    target: [0.39, 0.025, 0.015],
    rotation: [0, -0.48, 0],
    zoom: 1.7
  },
  // Side-oriented view that reveals the temple/arm.
  temple: {
    target: [0.43, 0.015, -0.24],
    rotation: [0.02, 0.72, 0],
    zoom: 1.5
  },
  // Slight downward view toward the bridge and nose pads.
  nosepads: {
    target: [0, -0.015, 0.045],
    rotation: [-0.32, 0, 0],
    zoom: 1.7
  }
}

export const GK = {
  x: [[0, 0], [0.2, 2.5], [0.45, -2.6], [0.62, 2.4], [0.78, 0], [1, 0]],
  y: [[0, 0.1], [0.2, -1.2], [0.45, 0.9], [0.62, -0.6], [0.78, 0], [1, 0.2]],
  s: [[0, 3.4], [0.2, 1.5], [0.45, 1.3], [0.62, 1.0], [0.78, 3.2], [1, 3.8]],
  r: [[0, -0.5], [0.2, 1.6], [0.45, 3.1], [0.62, 4.4], [0.78, 6.3], [1, 9.4]]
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
