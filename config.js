const M = (f) => `/models/${f}`

export const GLASSES = M('glasses.glb')

const SCULPT = {
  tint: .84,
  rough: .55,
  env: .75
}

export const PROPS = [
  // 3 новые скульптуры глаз
  {
    url: M('anatomy_study_-_eyes.glb'),
    size: 1.7,
    at: .27,
    x: -2.7,
    z: -1,
    spd: 1.0,
    rs: 7,
    look: SCULPT
  },
  {
    url: M('davids_eye_-_scan.glb'),
    size: .95,
    at: .35,
    x: -.6,
    z: 1.5,
    spd: 1.5,
    rs: 9,
    look: SCULPT
  },
  {
    url: M('eye_sculpt_2.glb'),
    size: 1.9,
    at: .44,
    x: -3.1,
    z: -.5,
    spd: 1.2,
    rs: -6,
    look: SCULPT
  },

  // 2 новые головы
  {
    url: M('mannequin_head.glb'),
    size: 3.9,
    at: .57,
    x: -2.4,
    z: -2,
    spd: .8,
    ry: .5,
    turn: 2.5,
    look: SCULPT
  },
  {
    url: M('woman_head (1).glb'),
    size: 2.1,
    at: .62,
    x: 2.6,
    z: 0,
    spd: 1.6,
    ry: -.5,
    turn: -2.5,
    look: SCULPT
  }
]

export const GK = {
  x: [
    [0, 0],
    [.2, 2.5],
    [.45, -2.6],
    [.62, 2.4],
    [.78, 0],
    [1, 0]
  ],
  y: [
    [0, .1],
    [.2, -1.2],
    [.45, .9],
    [.62, -.6],
    [.78, 0],
    [1, .2]
  ],
  s: [
    [0, 3.4],
    [.2, 1.5],
    [.45, 1.3],
    [.62, 1.0],
    [.78, 3.2],
    [1, 3.8]
  ],
  r: [
    [0, -.5],
    [.2, 1.6],
    [.45, 3.1],
    [.62, 4.4],
    [.78, 6.3],
    [1, 9.4]
  ]
}

export const WIN = [
  ['#h0', 0, 0, .1, .18],
  ['#s0', 0, 0, .08, .14],
  ['#h1', .2, .26, .4, .46],
  ['#s1', .24, .3, .4, .46],
  ['#h2', .47, .52, .66, .7],
  ['#s2', .5, .55, .64, .69],
  ['#h3', .71, .75, .85, .89],
  ['#s3', .73, .77, .85, .89],
  ['#cta', .75, .79, .86, .9],
  ['#h4', .91, .95, 2, 3],
  ['#s4', .94, .98, 2, 3]
]
