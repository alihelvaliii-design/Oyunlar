// İlay Airlines — aircraft exteriors. Global: PLANES.
// Every shape is generated here (no model files). All moving parts of one aircraft live in a few merged meshes and are
// posed by "bones" (rigid 3×4 matrices in a uniform array), so a complete airliner costs about ten draw calls.
// Local axes: nose −z, right wing +x, up +y, origin = CG, metres.
'use strict';
const PLANES = (() => {
  const PI = Math.PI, TAU = PI * 2, V3 = THREE.Vector3, M4 = THREE.Matrix4;
  const C = { navy: '#0d2b45', moon: '#ffe9a8', coral: '#ff6b4a', white: '#f4f6f8', grey: '#aeb6bd', wing: '#b9c0c6', dark: '#1a1d20', metal: '#c9ced3', chrome: '#e6eaee', tyre: '#17181a', rim: '#c4c9cd', primer: '#4a5144', gear: '#d3d7da', hot: '#6d655e' };

  // ================================================================ shape tables
  // fus: [distance from the nose tip, crown y, belly y, half width] — y relative to the fuselage axis, which sits at yF above the CG
  // wing.st: [x, z of leading edge, chord, y, twist°, thickness/chord]; wing.tip: same, continuing around the wing-tip device
  // pane corners: ['f', x, y] seen from the front, or ['s', distance from nose, y] seen from the side
  const T = {
    b738: {
      L: 38.02, nose: -18.5, yF: .15,
      fus: [[0, -.62, -.62, 0], [.1, -.40, -.86, .25], [.35, -.19, -1.06, .48], [.8, .08, -1.28, .74], [1.35, .36, -1.49, 1.02], [1.8, .57, -1.63, 1.22], [2.3, .97, -1.76, 1.40], [2.8, 1.33, -1.84, 1.53], [3.4, 1.58, -1.91, 1.65], [4.4, 1.83, -1.98, 1.78], [5.6, 1.96, -2.02, 1.86], [6.8, 1.98, -2.03, 1.88], [16, 1.98, -2.03, 1.88], [25, 1.98, -2.03, 1.88], [27.5, 1.98, -1.86, 1.86], [30, 1.97, -1.4, 1.75], [32.5, 1.93, -.8, 1.49], [35, 1.84, -.12, 1.09], [36.8, 1.72, .4, .72], [37.7, 1.6, .7, .47], [38.02, 1.5, .84, .34]],
      panes: [[['f', .05, .64], ['f', .82, .53], ['f', .66, 1.19], ['f', .05, 1.28]], [['f', .87, .53], ['s', 2.98, .34], ['s', 3.2, 1.12], ['f', .71, 1.19]], [['s', 3.05, .35], ['s', 3.72, .55], ['s', 3.8, 1.02], ['s', 3.27, 1.11]]],
      win: { y: .47, w: .26, h: .38, p: .508, rows: [[5.95, 29.6]] }, doors: [[5.05, .86, 1.83], [30.7, .76, 1.75]], exits: [[16.0, .55, .97], [16.95, .55, .97]], sill: -.58, cargo: [[8.9, 1.2, .9], [25.3, 1.2, .85]], hinge: 1,
      title: [7.4, 9.0, 1.05, 1.21], reg: [22.0, 2.7, 1.2], cheat: -.36,
      wing: { st: [[1.2, -4.75, 7.65, -1.28, 2.5, .145], [1.9, -4.15, 7.1, -1.2, 2.2, .14], [4.83, -2.03, 5.15, -.89, 1.2, .118], [5.9, -1.47, 4.68, -.78, .8, .112], [12, 1.7, 2.92, -.14, -.6, .105], [17, 4.3, 1.55, .39, -1.6, .10]], tip: [[17.25, 4.46, 1.46, .44], [17.5, 4.72, 1.33, .62], [17.63, 5.05, 1.18, .92], [17.72, 5.55, .98, 1.5], [17.84, 6.2, .74, 2.35], [17.9, 6.52, .52, 2.72]], flex: 1.05 },
      slatIn: [2.25, 3.95], slatOut: [5.55, 16.7], krueger: true, flapIn: [2.0, 4.75], flapOut: [5.15, 12.4], ail: [12.6, 16.3], flaperon: null, tf: .68, dbl: 1, canoe: [[2.75, 1], [6.35, 0], [9.6, 0]], canoeL: .62,
      spIn: [[2.3, 4.5, 2]], spOut: [[5.4, 12.1, 4]],
      eng: { y: -1.78, z0: -4.95, rl: .885, rt: .775, rf: .775, rm: 1.06, zm: 1.15, L: 3.3, re: .87, core: [.6, .39, 4.2], plug: 4.75, blades: 24, flat: .17, fz: .95 },
      fin: { z0: 30.5, y0: 1.7, c0: 6.0, z1: 36.15, y1: 9.05, c1: 1.85, rud: .70, fil: [25.8, 31.9, 3.35] }, stab: { x0: .55, z0: 33.4, y0: 1.02, c0: 4.35, x1: 7.17, z1: 38.05, y1: 1.86, c1: 1.32, el: .70 },
      gear: { rm: .565, wm: .42, sm: .43, ax: [0], rn: .345, wn: .2, sn: .22, pivY: -1.05, pivX: 2.72, drop: .72, wells: 'open' },
      fair: [-5.6, 6.2, 2.0, -2.22, -.75]
    },
    a20n: {
      L: 37.57, nose: -16.66, yF: .2,
      fus: [[0, -.48, -.48, 0], [.1, -.1, -.86, .38], [.35, .21, -1.18, .71], [.8, .54, -1.44, 1.03], [1.3, .75, -1.58, 1.23], [1.75, .98, -1.7, 1.4], [2.3, 1.33, -1.81, 1.56], [2.9, 1.63, -1.9, 1.69], [3.6, 1.84, -1.97, 1.8], [4.6, 1.99, -2.03, 1.9], [5.8, 2.06, -2.06, 1.96], [6.8, 2.07, -2.07, 1.975], [15, 2.07, -2.07, 1.975], [23.5, 2.07, -2.07, 1.975], [26, 2.07, -1.93, 1.96], [29, 2.06, -1.42, 1.81], [32, 2.01, -.66, 1.44], [34.5, 1.9, .03, 1.0], [36.4, 1.74, .55, .62], [37.3, 1.58, .82, .38], [37.57, 1.5, .92, .28]],
      panes: [[['f', .05, 1.0], ['f', .98, .86], ['f', .80, 1.52], ['f', .05, 1.62]], [['f', 1.03, .86], ['s', 3.12, .72], ['s', 3.22, 1.4], ['f', .85, 1.51]], [['s', 3.19, .72], ['s', 3.95, .72], ['s', 3.95, 1.25], ['s', 3.29, 1.39]]], paneCut: true,
      win: { y: .47, w: .23, h: .33, p: .533, rows: [[6.6, 29.1]] }, doors: [[5.75, .81, 1.85], [30.0, .81, 1.85]], exits: [[14.7, .51, 1.02], [15.55, .51, 1.02]], sill: -.55, cargo: [[9.2, 1.82, 1.24], [24.4, 1.82, 1.2]],
      title: [8.0, 9.2, 1.08, 1.23], reg: [21.6, 2.7, 1.24], cheat: -.36,
      wing: { st: [[1.2, -4.3, 7.0, -1.26, 2.6, .15], [1.97, -3.9, 6.65, -1.18, 2.4, .148], [6.4, -1.6, 4.6, -.66, .9, .118], [12, 1.31, 2.95, -.1, -.5, .108], [16.9, 3.86, 1.56, .39, -1.5, .104]], tip: [[17.15, 4.02, 1.48, .44], [17.4, 4.3, 1.36, .62], [17.53, 4.62, 1.23, .91], [17.62, 5.1, 1.06, 1.5], [17.78, 5.75, .85, 2.3], [17.88, 6.12, .7, 2.77]], flex: 1.0 },
      slatIn: [2.75, 5.35], slatOut: [6.2, 16.6], flapIn: [2.05, 6.2], flapOut: [6.35, 13.0], ail: [13.15, 16.4], flaperon: null, tf: .70, dbl: 0, canoe: [[6.0, 1], [8.8, 0], [11.7, 0]], canoeL: .66,
      spIn: [[3.1, 6.1, 1]], spOut: [[6.5, 12.9, 4]],
      eng: { y: -1.92, z0: -5.0, rl: 1.05, rt: .955, rf: .985, rm: 1.24, zm: 1.3, L: 3.75, re: 1.0, core: [.7, .43, 4.75], plug: 5.45, blades: 18, flat: 0, fz: 1.0 },
      fin: { z0: 29.0, y0: 1.8, c0: 6.0, z1: 33.95, y1: 7.96, c1: 1.95, rud: .70, fil: [27.4, 30.0, 2.75] }, stab: { x0: .55, z0: 31.3, y0: 1.05, c0: 4.0, x1: 6.22, z1: 35.0, y1: 1.62, c1: 1.35, el: .70 },
      gear: { rm: .585, wm: .43, sm: .465, ax: [0], rn: .38, wn: .23, sn: .25, pivY: -1.1, pivX: 3.72, drop: .5, wells: 'doors' },
      fair: [-5.3, 6.6, 2.12, -2.32, -.72]
    },
    b77w: {
      L: 73.1, nose: -35.2, yF: .15,
      fus: [[0, -.95, -.95, 0], [.15, -.52, -1.38, .5], [.5, -.14, -1.78, .96], [1.2, .32, -2.21, 1.54], [2, .72, -2.5, 1.98], [2.7, 1.08, -2.68, 2.27], [3.4, 1.62, -2.81, 2.47], [4.2, 2.13, -2.91, 2.65], [5.2, 2.54, -2.99, 2.81], [6.6, 2.87, -3.06, 2.96], [8.2, 3.05, -3.1, 3.06], [10, 3.1, -3.1, 3.1], [30, 3.1, -3.1, 3.1], [50, 3.1, -3.1, 3.1], [54, 3.1, -2.9, 3.06], [59, 3.08, -2.1, 2.77], [64, 3.0, -.95, 2.1], [68, 2.85, .05, 1.32], [71, 2.62, .85, .6], [72.5, 2.36, 1.28, .22], [73.1, 2.1, 1.5, .09]],
      panes: [[['f', .06, 1.12], ['f', 1.12, .98], ['f', .92, 1.92], ['f', .06, 2.05]], [['f', 1.18, .98], ['s', 4.15, .84], ['s', 4.55, 1.78], ['f', .98, 1.91]], [['s', 4.23, .85], ['s', 5.0, 1.0], ['s', 5.15, 1.62], ['s', 4.63, 1.77]]],
      win: { y: .68, w: .28, h: .41, p: .533, rows: [[7.95, 18.2], [19.6, 32.0], [33.4, 45.6], [47.0, 58.6]] }, doors: [[7.2, 1.07, 1.88], [18.9, 1.07, 1.88], [32.7, 1.07, 1.88], [46.3, 1.07, 1.88], [59.4, 1.07, 1.88]], exits: [], sill: -.62, cargo: [[13.3, 2.7, 1.7], [50.2, 1.8, 1.7]],
      title: [9.8, 16.2, 1.72, 1.78], reg: [42.6, 4.2, 1.85], cheat: -.36,
      wing: { st: [[1.8, -9.2, 13.6, -1.95, 2.8, .14], [3.1, -8.2, 12.6, -1.8, 2.5, .135], [6.5, -5.95, 10.35, -1.43, 1.7, .12], [10, -3.65, 8.1, -1.06, .9, .108], [20, 2.95, 5.3, 0, -.5, .10], [29.6, 9.28, 2.6, 1.02, -1.6, .098]], tip: [[30.3, 9.95, 2.15, 1.1], [31.1, 10.95, 1.65, 1.2], [31.8, 11.9, 1.18, 1.3], [32.4, 12.8, .62, 1.39]], flex: 2.6 },
      slatIn: [4.0, 8.7], slatOut: [10.6, 29.3], flapIn: [3.3, 8.75], flapOut: [10.75, 21.9], ail: [22.1, 28.3], flaperon: [8.9, 10.6], tf: .74, dbl: 0, canoe: [[6.2, 1], [12.4, 0], [16.4, 0], [20.4, 0]], canoeL: .56,
      spIn: [[4.0, 8.6, 2]], spOut: [[10.9, 21.7, 5]],
      eng: { y: -2.72, z0: -9.75, rl: 1.72, rt: 1.6, rf: 1.63, rm: 1.98, zm: 2.05, L: 5.7, re: 1.62, core: [1.22, .76, 7.5], plug: 8.7, blades: 22, flat: 0, fz: 1.55 },
      fin: { z0: 58.7, y0: 2.8, c0: 9.6, z1: 67.55, y1: 12.95, c1: 3.5, rud: .70, fil: [55.6, 60.2, 4.4] }, stab: { x0: .9, z0: 62.4, y0: 1.75, c0: 7.6, x1: 10.76, z1: 70.7, y1: 2.95, c1: 2.45, el: .72 },
      gear: { rm: .66, wm: .53, sm: .7, ax: [-1.46, 0, 1.46], rn: .54, wn: .4, sn: .42, pivY: -1.45, pivX: 5.3, drop: .7, wells: 'doors', tilt: -.2 },
      fair: [-9.8, 10.8, 3.28, -3.42, -1.0]
    },
    a359: {
      L: 66.6, nose: -31.9, yF: .1,
      fus: [[0, -.98, -.98, 0], [.15, -.46, -1.44, .57], [.5, .05, -1.84, 1.09], [1.1, .63, -2.21, 1.62], [1.8, 1.16, -2.48, 2.01], [2.6, 1.68, -2.69, 2.3], [3.5, 2.15, -2.83, 2.52], [4.6, 2.56, -2.93, 2.71], [6, 2.86, -3.01, 2.86], [7.6, 3.01, -3.05, 2.95], [9.2, 3.05, -3.05, 2.98], [25, 3.05, -3.05, 2.98], [44, 3.05, -3.05, 2.98], [48, 3.05, -2.85, 2.95], [53, 3.03, -2.05, 2.67], [58, 2.94, -.9, 2.02], [62, 2.75, .1, 1.27], [65, 2.45, .85, .64], [66.3, 2.15, 1.2, .36], [66.6, 2.0, 1.34, .26]],
      panes: [[['f', .05, 1.3], ['f', 1.12, 1.16], ['f', .92, 2.0], ['f', .05, 2.13]], [['f', 1.17, 1.16], ['s', 3.72, 1.04], ['s', 4.12, 1.84], ['f', .97, 1.99]], [['s', 3.8, 1.04], ['s', 4.55, 1.16], ['s', 4.75, 1.62], ['s', 4.2, 1.83]]],
      mask: [[['f', 0, 1.14], ['f', 0, 2.27]], [['f', .5, 1.11], ['f', .45, 2.23]], [['f', 1.18, .98], ['f', 1.0, 2.13]], [['s', 3.3, .88], ['s', 3.95, 2.02]], [['s', 4.1, .88], ['s', 4.6, 1.9]], [['s', 4.8, 1.0], ['s', 5.05, 1.72]], [['s', 5.12, 1.2], ['s', 5.2, 1.52]]],
      win: { y: .66, w: .27, h: .39, p: .533, rows: [[7.7, 18.1], [19.5, 39.0], [40.5, 51.9]] }, doors: [[6.95, 1.07, 1.9], [18.8, 1.07, 1.9], [39.75, 1.07, 1.9], [52.6, 1.07, 1.9]], exits: [], sill: -.62, cargo: [[13.2, 2.8, 1.7], [45.0, 2.8, 1.7]],
      title: [9.0, 15.6, 1.68, 1.75], reg: [38.8, 4.0, 1.82], cheat: -.36,
      wing: { st: [[1.8, -8.85, 13.2, -1.85, 2.8, .14], [3, -8.0, 12.4, -1.75, 2.5, .135], [6.6, -5.55, 10.1, -1.4, 1.7, .12], [10.3, -3.1, 7.8, -1.05, .8, .108], [20, 3.52, 5.15, -.12, -.5, .10], [28.3, 9.2, 2.98, .68, -1.4, .098]], tip: [[29.3, 9.95, 2.68, .82], [30.25, 10.8, 2.32, 1.1], [31.0, 11.65, 1.96, 1.52], [31.6, 12.5, 1.58, 2.08], [32.05, 13.35, 1.15, 2.75], [32.37, 14.15, .6, 3.5]], flex: 3.0 },
      slatIn: [3.9, 9.3], slatOut: [11.7, 27.9], flapIn: [3.2, 10.2], flapOut: [10.35, 21.2], ail: [24.6, 28.0], flaperon: [21.35, 24.45], tf: .75, dbl: 0, canoe: [[6.6, 1], [13.0, 0], [16.6, 0], [20.2, 0]], canoeL: .5, slatPaint: 1,
      spIn: [[4.0, 10.0, 2]], spOut: [[10.6, 21.0, 5]],
      eng: { y: -2.72, z0: -8.9, rl: 1.58, rt: 1.47, rf: 1.5, rm: 1.84, zm: 1.95, L: 5.6, re: 1.42, core: [1.02, .64, 7.0], plug: 8.0, blades: 22, flat: 0, fz: 1.45 },
      fin: { z0: 52.6, y0: 2.8, c0: 8.9, z1: 60.7, y1: 11.75, c1: 3.3, rud: .69, fil: [50.6, 53.8, 3.85] }, stab: { x0: .9, z0: 56.6, y0: 1.7, c0: 6.8, x1: 9.35, z1: 62.9, y1: 2.55, c1: 2.35, el: .72 },
      gear: { rm: .70, wm: .53, sm: .8, ax: [-1.02, 1.02], rn: .525, wn: .39, sn: .42, pivY: -1.4, pivX: 5.1, drop: .7, wells: 'doors', tilt: -.24 },
      fair: [-9.6, 10.8, 3.2, -3.36, -1.0]
    },
    // hump: main = crown of the main lobe, r2 = radius of the upper-deck lobe; engs: engine pairs from the inside out; gear.b: the second pair of main legs (body gear)
    b748: {
      L: 74.6, nose: -35.0, yF: -.5, R: 3.25,
      fus: [[0, -1.15, -1.15, 0], [.15, -.52, -1.78, .68], [.5, .02, -2.18, 1.22], [1.2, .72, -2.6, 1.8], [2.1, 1.38, -2.86, 2.2], [3.1, 1.95, -3.03, 2.45], [3.9, 2.5, -3.14, 2.66], [4.7, 3.26, -3.21, 2.82], [5.5, 3.78, -3.25, 2.94], [6.8, 4.2, -3.28, 3.07], [8.6, 4.44, -3.3, 3.18], [11, 4.55, -3.3, 3.25], [27, 4.55, -3.3, 3.25], [30, 4.4, -3.3, 3.25], [33, 3.98, -3.3, 3.25], [36, 3.48, -3.3, 3.25], [39, 3.25, -3.3, 3.25], [51, 3.25, -3.3, 3.25], [55, 3.25, -3.02, 3.21], [60, 3.22, -2.1, 2.88], [65, 3.12, -.88, 2.18], [69.5, 2.92, .42, 1.3], [73, 2.55, 1.3, .6], [74.6, 2.28, 1.66, .26]],
      hump: { main: [[0, -1.15], [1.2, .72], [2.1, 1.38], [3.1, 1.88], [3.9, 2.12], [5, 2.42], [7, 2.8], [9, 3.05], [12, 3.25], [75, 3.25]], r2: [[2, 1.3], [3.9, 1.72], [5.5, 1.95], [8, 2.12], [28, 2.18], [32, 2.3], [36, 2.8], [39, 3.1]] }, sx: [4.3, 5.1, 28.5, 30, 31.5, 33, 34.5, 36, 37.5],
      panes: [[['f', .05, 2.74], ['f', .98, 2.64], ['f', .80, 3.36], ['f', .05, 3.46]], [['f', 1.04, 2.64], ['s', 4.98, 2.6], ['s', 5.32, 3.26], ['f', .85, 3.35]], [['s', 5.06, 2.6], ['s', 5.82, 2.7], ['s', 5.9, 3.2], ['s', 5.4, 3.26]]],
      win: { y: .55, w: .28, h: .40, p: .508, rows: [[5.6, 9.6], [11.3, 20.6], [22.3, 34.6], [36.4, 47.5], [49.2, 59.4]] }, win2: { y: 3.12, rows: [[8.6, 19.4], [21.0, 29.6]] }, doors: [[10.45, 1.07, 1.9], [21.45, 1.07, 1.9], [35.5, 1.07, 1.9], [48.35, 1.07, 1.9], [60.4, 1.07, 1.9]], doorsU: [[20.2, 1.07, 1.75, 2.22]], exits: [], sill: -.7, cargo: [[14.6, 2.7, 1.7], [50.6, 2.7, 1.7]],
      title: [11.6, 15.4, 1.55, 1.86], reg: [40.2, 4.4, 1.85], cheat: -.40,
      wing: { st: [[1.9, -11.2, 15.9, -2.5, 2.4, .135], [3.2, -10.05, 14.75, -2.3, 2.1, .13], [7.2, -6.5, 11.9, -1.72, 1.3, .115], [12, -2.25, 9.35, -1.1, .6, .10], [21, 5.05, 6.85, -.08, -.6, .092], [30.4, 12.6, 4.2, 1.0, -1.8, .09]], tip: [[31.2, 13.4, 3.55, 1.1], [32.2, 14.65, 2.75, 1.24], [33.2, 16.05, 1.9, 1.4], [33.95, 17.25, 1.0, 1.53], [34.2, 17.85, .5, 1.58]], flex: 2.6 },
      slatIn: [4.6, 10.4], slatOut: [13.0, 30.0], slatGap: [19.8, 21.8], krueger: true, flapIn: [3.5, 10.4], flapOut: [13.1, 22.4], ail: [23.2, 30.0], flaperon: [10.5, 13.0], tf: .72, dbl: 0, canoe: [[5.0, 1], [8.9, 1], [15.0, 0], [18.7, 0], [21.7, 0]], canoeL: .56,
      spIn: [[4.4, 10.2, 2]], spOut: [[13.4, 22.2, 4]],
      eng: { y: -3.02, z0: -7.55, rl: 1.31, rt: 1.21, rf: 1.23, rm: 1.52, zm: 1.7, L: 4.55, re: 1.24, core: [.92, .57, 6.15], plug: 7.1, blades: 18, flat: 0, fz: 1.25, chev: 1 }, engs: [{ x: 11.7, y: -3.02, z0: -7.55 }, { x: 20.8, y: -2.02, z0: .0 }],
      fin: { z0: 59.6, y0: 2.9, c0: 13.0, z1: 71.6, y1: 14.0, c1: 4.3, rud: .69, fil: [56.2, 61.6, 4.6] }, filK: 1.5, stab: { x0: .9, z0: 62.6, y0: 1.7, c0: 9.6, x1: 11.08, z1: 71.6, y1: 2.95, c1: 2.7, el: .74 },
      gear: { rm: .66, wm: .5, sm: .56, ax: [-.74, .74], rn: .62, wn: .42, sn: .46, pivY: -1.9, pivX: 4.7, z: .95, drop: .7, wells: 'doors', tilt: -.2, da: [.42, .55], b: { x: 1.92, z: 4.05, ax: [-.74, .74], pivY: -2.5, pivX: 1.75, fwd: 98, tilt: 0, da: [.03, .42], dz: [-3.0, 1.3] } },
      fair: [-12.4, 13.6, 3.42, -3.72, -1.25],
      f: { fus: null, win2: null, doorsU: null, side: [52.0, 3.4, 3.1, -.68], hump: null }
    },
    a388: {
      L: 70.6, nose: -32.95, yF: .3, R: 4.2,
      fus: [[0, -1.62, -1.62, 0], [.15, -1.0, -2.2, .72], [.5, -.46, -2.68, 1.32], [1.1, .08, -3.16, 1.94], [1.8, .52, -3.5, 2.38], [2.5, .96, -3.71, 2.68], [3.3, 1.5, -3.87, 2.92], [4.3, 2.12, -4.0, 3.13], [5.6, 2.8, -4.1, 3.32], [7.2, 3.4, -4.17, 3.45], [9.2, 3.86, -4.2, 3.54], [11.6, 4.12, -4.2, 3.57], [14.2, 4.2, -4.2, 3.57], [30, 4.2, -4.2, 3.57], [43, 4.2, -4.2, 3.57], [47.5, 4.2, -3.92, 3.55], [53, 4.18, -2.85, 3.28], [58.5, 4.1, -1.35, 2.68], [63.5, 3.92, .2, 1.85], [67.5, 3.6, 1.38, 1.05], [69.8, 3.22, 2.0, .54], [70.6, 3.0, 2.22, .36]],
      panes: [[['f', .06, .72], ['f', 1.20, .58], ['f', 1.02, 1.36], ['f', .06, 1.50]], [['f', 1.27, .58], ['s', 3.35, .46], ['s', 3.85, 1.20], ['f', 1.09, 1.35]], [['s', 3.44, .46], ['s', 4.45, .56], ['s', 4.6, 1.0], ['s', 3.94, 1.19]]],
      win: { y: -.42, w: .28, h: .41, p: .533, rows: [[9.2, 16.2], [18.3, 28.0], [30.0, 41.9], [43.9, 51.9], [53.5, 57.2]] }, win2: { y: 2.26, rows: [[8.6, 13.9], [15.9, 31.9], [33.9, 46.9], [48.9, 55.4]] }, doors: [[8.0, 1.07, 1.93], [17.2, 1.07, 1.93], [28.95, 1.07, 1.93], [42.85, 1.07, 1.93], [52.65, 1.07, 1.93]], doorsU: [[14.85, 1.07, 1.8, 1.28], [32.85, 1.07, 1.8, 1.28], [47.85, 1.07, 1.8, 1.28]], exits: [], sill: -1.42, cargo: [[13.2, 3.1, 1.75], [47.0, 2.8, 1.7]],
      logoY: -.74, title: [10.4, 18.4, 1.75, .93], reg: [44.2, 4.4, .95], cheat: -.475,
      wing: { st: [[2.0, -13.35, 19.4, -2.95, 3.0, .15], [3.5, -12.0, 18.0, -2.72, 2.6, .145], [8.0, -8.35, 14.9, -1.72, 1.6, .125], [14.6, -3.05, 11.35, -.52, .5, .108], [26, 5.05, 7.65, .52, -.7, .096], [38.4, 13.95, 3.95, 1.45, -2.0, .09]], tip: [[38.9, 14.4, 3.7, 1.49], [39.4, 14.95, 3.3, 1.53], [39.72, 15.5, 2.8, 1.56]], flex: 4.0 }, fence: [1.25, 1.2, 2.7],
      slatIn: [5.2, 13.2], slatOut: [16.4, 38.0], slatGap: [24.6, 26.8], krueger: false, flapIn: [4.1, 13.9], flapOut: [14.1, 27.6], ail: [33.0, 38.1], flaperon: [27.8, 32.8], tf: .75, dbl: 0, canoe: [[6.6, 1], [11.9, 1], [17.6, 0], [21.8, 0], [27.0, 0]], canoeL: .5, slatPaint: 1,
      spIn: [[4.9, 13.6, 2]], spOut: [[14.5, 27.3, 6]],
      eng: { y: -3.55, z0: -9.2, rl: 1.6, rt: 1.47, rf: 1.5, rm: 1.86, zm: 2.0, L: 5.2, re: 1.5, core: [1.05, .68, 6.9], plug: 7.9, blades: 24, flat: 0, fz: 1.5 }, engs: [{ x: 14.9, y: -3.55, z0: -9.2 }, { x: 25.7, y: -2.3, z0: -.9, rev: 0 }],
      fin: { z0: 54.9, y0: 3.7, c0: 13.2, z1: 67.3, y1: 17.5, c1: 5.3, rud: .69, fil: [51.4, 57.4, 6.2] }, filK: 1.6, stab: { x0: 1.0, z0: 57.4, y0: 1.85, c0: 11.2, x1: 15.18, z1: 67.6, y1: 3.5, c1: 4.1, el: .72 },
      gear: { rm: .70, wm: .53, sm: .66, ax: [-.86, .86], rn: .635, wn: .45, sn: .5, pivY: -1.95, pivX: 5.35, z: .7, drop: .7, wells: 'doors', tilt: -.22, da: [.46, .56], b: { x: 2.64, z: 4.15, ax: [-1.7, 0, 1.7], pivY: -2.9, pivX: 2.3, fwd: -96, tilt: 0, da: [.03, .47], dz: [-1.9, 4.4] } },
      fair: [-14.6, 13.6, 3.8, -4.72, -1.75]
    },
    // turboprop: eng.nac = nacelle stations [dz, dy, half width, up, down, power]; the propeller turns pz ahead of z0; bodies = shapes blended into the fuselage [z, x, y, half width, up, down, power]
    at76: {
      L: 26.3, nose: -12.05, yF: -.5, prop: true, noSat: true,
      fus: [[0, -.42, -.42, 0], [.07, -.2, -.66, .25], [.25, -.01, -.88, .47], [.6, .2, -1.08, .73], [1.0, .38, -1.21, .94], [1.35, .55, -1.29, 1.08], [1.75, .86, -1.35, 1.2], [2.2, 1.12, -1.39, 1.3], [2.8, 1.32, -1.42, 1.38], [3.6, 1.41, -1.435, 1.425], [4.6, 1.43, -1.44, 1.435], [11, 1.43, -1.44, 1.435], [17.6, 1.43, -1.44, 1.435], [19.4, 1.43, -1.25, 1.41], [21.4, 1.42, -.72, 1.25], [23.4, 1.4, -.02, .92], [25, 1.35, .55, .52], [26, 1.26, .86, .22], [26.3, 1.2, .95, .12]],
      panes: [[['f', .035, .44], ['f', .62, .37], ['f', .52, .90], ['f', .035, .97]], [['f', .66, .37], ['s', 2.02, .28], ['s', 2.32, .84], ['f', .56, .89]], [['s', 2.08, .28], ['s', 2.72, .30], ['s', 2.76, .72], ['s', 2.38, .83]]],
      win: { y: .34, w: .25, h: .35, p: .762, rows: [[5.6, 19.4]] }, doors: [[20.35, .75, 1.72]], exits: [[4.55, .5, .9]], sill: -.60, cargo: [[3.6, 1.1, 1.3], [21.9, .8, .9]], cargoY: .56,
      title: [5.4, 4.7, .56, .86], reg: [15.2, 2.3, .86], cheat: -.38,
      wing: { st: [[.9, -.98, 2.62, .98, 2, .18], [1.3, -.98, 2.62, .98, 2, .18], [4.6, -.98, 2.62, 1.0, 2, .175], [9, -.74, 2.10, 1.17, 1.0, .155], [13.1, -.5, 1.62, 1.34, -.5, .13]], tip: [[13.3, -.44, 1.5, 1.35], [13.45, -.3, 1.22, 1.36], [13.52, -.12, .85, 1.36]], flex: .35 },
      flapIn: [1.42, 3.45], flapOut: [4.7, 9.5], ail: [9.65, 13.0], flaperon: null, tf: .72, dbl: 0, canoe: [[2.6, 1], [6.5, 0], [8.7, 0]], canoeL: .42, spOut: [[8.1, 9.3, 1]], ailMax: 20, flapDn: .10,
      eng: { x: 4.05, y: .62, z0: -3.05, rs: .33, sl: .62, pz: .26, ex: 3.05, R: 1.965, nac: [[0, 0, .35, .36, .46, 2], [.05, 0, .39, .40, .66, 2.2], [.35, -.01, .46, .46, .80, 2.4], [1.0, 0, .50, .53, .83, 2.6], [2.0, .04, .52, .56, .78, 2.6], [3.2, .10, .50, .50, .74, 2.5], [4.3, .17, .43, .36, .66, 2.3], [5.1, .22, .36, .29, .52, 2.3], [5.7, .24, .26, .22, .38, 2.2], [6.0, .25, .13, .12, .20, 2], [6.08, .25, .01, .01, .02, 2]] },
      fin: { z0: 20.35, y0: 1.2, c0: 5.0, z1: 24.1, y1: 5.58, c1: 2.55, rud: .66, fil: [16.6, 21.6, 2.75] }, filK: 1.9, stab: { x0: .02, z0: 24.35, y0: 5.5, c0: 2.2, x1: 3.66, z1: 25.1, y1: 5.6, c1: 1.2, el: .64 },
      bodies: [{ mid: 1, st: [[-3.3, 0, .74, .04, .02, .1], [-2.9, 0, .74, .36, .10, .2], [-2.0, 0, .76, .82, .30, .5], [-1.0, 0, .78, 1.08, .44, .7], [.4, 0, .78, 1.14, .47, .7], [1.8, 0, .77, 1.08, .40, .6], [3.1, 0, .74, .82, .26, .4], [4.3, 0, .70, .42, .14, .25], [5.1, 0, .66, .04, .04, .1]], uv: [.45, .5] },
        { st: [[-3.3, .92, -1.5, .06, .06, .06], [-2.8, .93, -1.5, .38, .24, .22], [-1.9, .94, -1.5, .74, .44, .40, 2.2], [-.7, .95, -1.5, .92, .55, .47, 2.4], [.9, .95, -1.5, .94, .56, .48, 2.4], [2.2, .94, -1.48, .84, .48, .43, 2.3], [3.5, .9, -1.42, .58, .32, .32, 2.1], [4.6, .84, -1.32, .26, .16, .18], [5.2, .8, -1.24, .03, .03, .03]], uv: [.5, .02], far: 1 },
        { mid: 1, parts: 1, col: 'BASE', far: 1, st: [[11.55, 0, 5.04, .03, .03, .03], [11.85, 0, 5.04, .13, .13, .12], [12.5, 0, 5.05, .19, .19, .17], [13.6, 0, 5.07, .18, .18, .16], [14.6, 0, 5.08, .09, .09, .08], [15.05, 0, 5.08, .01, .01, .01]] }],
      gear: { rm: .43, wm: .26, sm: .23, ax: [0], rn: .235, wn: .16, sn: .17, pivY: -1.35, pivX: 1.35, drop: .4, wells: 'pod' }, pitot: [[1.0, -.2], [1.12, -.4]]
    }
  };

  const baseOf = type => type.endsWith('_f') ? type.slice(0, -2) : type, AX = type => AC[baseOf(type)];
  /** freighter of a type: the same aircraft without cabin windows (747: with the short hump of the cargo version) */
  function cargoOf(type) {
    const k = type + '_f'; if (T[k]) return k; const t = T[type], hs = t.hump && { fus: t.fus.map(p => p[0] > 20 && p[0] < 39 ? null : p).filter(Boolean).concat([[20, 4.5, -3.3, 3.25], [22.5, 4.2, -3.3, 3.25], [25, 3.72, -3.3, 3.25], [27.5, 3.34, -3.3, 3.25]]).sort((a, b) => a[0] - b[0]), hump: { main: t.hump.main, r2: [[2, 1.3], [3.9, 1.72], [5.5, 1.95], [8, 2.12], [20, 2.2], [24, 2.5], [28, 3.1]] }, sx: [4.3, 5.1, 20, 21, 22, 23, 24, 25, 26, 27.5] }; T[k] = Object.assign({}, t, t.f || {}, hs, { cargo_: true, win: Object.assign({}, t.win, { rows: [] }), win2: null, doors: t.prop ? [[4.4, .75, 1.6]] : t.doors.slice(0, 1), doorsU: null, exits: [], side: t.f && t.f.side || (t.prop ? [7.4, 2.9, 1.85, -.6] : [t.L * .24, Math.min(3.5, t.L * .09), Math.min(3.05, t.R || t.fus[8][1]) * (t.L > 50 ? 1 : 1.15), t.sill]) });
    Object.defineProperty(T, k, { enumerable: false }); return k;
  }

  // liveries: invented carriers only
  // stil = how the fuselage is painted: 'kuyruk' sweep into the dark tail with a fine line (default), 'alt' coloured lower body, 'serit' three bands along the windows, 'capraz' slanted colour block at the tail
  const LIV = {
    ilay: { name: 'İlay Airlines', kod: 'ILA', base: C.white, belly: '#d5dae0', tail: C.navy, line: C.coral, engine: C.navy, ring: C.coral, txt: C.navy, emblem: 'moon', acc: C.moon, tip: C.navy, font: 'italic 700' },
    x1: { name: 'Kuzey Yıldızı', kod: 'KYZ', base: '#f2f4f3', belly: '#cfd6d4', tail: '#0b6b5e', line: '#8fd6c4', engine: '#f2f4f3', ring: '#0b6b5e', txt: '#0b6b5e', emblem: 'star', acc: '#ffffff', tip: '#0b6b5e', font: '700' },
    x2: { name: 'marmara jet', kod: 'MMJ', base: '#f7b52c', belly: '#eee9df', tail: '#7a1f3d', line: '#7a1f3d', engine: '#7a1f3d', ring: '#f7b52c', txt: '#7a1f3d', emblem: 'wave', acc: '#f7b52c', tip: '#7a1f3d', font: '800' },
    x3: { name: 'Bozkır Hava', kod: 'BZK', base: '#dfe3e8', belly: '#b9c0c9', tail: '#5b3f8f', line: '#e58ac0', engine: '#5b3f8f', ring: '#dfe3e8', txt: '#3c2a63', emblem: 'sun', acc: '#ffc27a', tip: '#5b3f8f', font: '600' },
    x4: { name: 'Poyraz Hava', kod: 'PYZ', stil: 'alt', base: '#f3f8fa', belly: '#0d8fb3', tail: '#0d8fb3', line: '#ffd23f', engine: '#ffd23f', ring: '#f3f8fa', txt: '#0b6d8a', emblem: 'wind', acc: '#ffffff', tip: '#ffd23f', font: '800' },
    x5: { name: 'NORDVIK', kod: 'NVK', stil: 'capraz', base: '#f4f4f1', belly: '#d3d5d6', tail: '#c4162f', line: '#23303c', engine: '#e9ebec', ring: '#c4162f', txt: '#23303c', emblem: 'peak', acc: '#ffffff', tip: '#c4162f', font: '600' },
    x6: { name: 'Solvanta', kod: 'SLV', stil: 'serit', base: '#fbf3e4', belly: '#d9d2c4', tail: '#e2601c', line: '#7b3f1d', line2: '#f2a33a', engine: '#fbf3e4', ring: '#e2601c', txt: '#7b3f1d', emblem: 'rings', acc: '#ffe2a6', tip: '#e2601c', font: 'italic 800' },
    x7: { name: 'Qarima Airways', kod: 'QRM', stil: 'capraz', base: '#e8e2d3', belly: '#c9c2b1', tail: '#1d1c22', line: '#cfa143', engine: '#1d1c22', ring: '#cfa143', txt: '#1d1c22', emblem: 'dia', acc: '#dcb155', tip: '#cfa143', font: '500' },
    x8: { name: 'tierrasol', kod: 'TSL', base: '#d9ecc6', belly: '#b9cfa5', tail: '#2f7d32', line: '#ffffff', engine: '#2f7d32', ring: '#ffffff', txt: '#1f5a22', emblem: 'leaf', acc: '#f3f06a', tip: '#2f7d32', font: '700' },
    k1: { name: 'Kervan Kargo', kod: 'KVN', cargo: 1, stil: 'capraz', base: '#3b5568', belly: '#2c4152', tail: '#ffb21a', line: '#e9eef1', engine: '#2c4152', ring: '#ffb21a', txt: '#ffffff', emblem: 'arrow', acc: '#22333f', tip: '#ffb21a', font: '800' },
    k2: { name: 'HALKON CARGO', kod: 'HLK', cargo: 1, stil: 'alt', base: '#f4f5f6', belly: '#b01c5e', tail: '#b01c5e', line: '#f7c9dc', engine: '#f4f5f6', ring: '#b01c5e', txt: '#b01c5e', emblem: 'box', acc: '#ffffff', tip: '#b01c5e', font: '700' }
  };

  // ================================================================ maths helpers
  const v = (x, y, z) => [x, y, z], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  /** monotone cubic through points (no overshoot) */
  function pchip(X, Y, flat0) {
    const n = X.length, d = [], m = new Array(n); for (let i = 0; i < n - 1; i++) d[i] = (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]);
    m[0] = flat0 ? 0 : d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return x => { let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = clamp((x - X[i]) / h, 0, 1), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * Y[i] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * Y[i + 1] + (b - a) * h * m[i + 1]; };
  }
  /** fuselage surface: th = angle from the crown (0) to the keel (π), sg = +1 right side, −1 left side */
  const FUS = {};
  function fus(type) {
    if (FUS[type]) return FUS[type];
    const t = T[type], X = t.fus.map(p => Math.sqrt(p[0])), mid = pchip(X, t.fus.map(p => (p[1] + p[2]) / 2), true), hh = pchip(X, t.fus.map(p => (p[1] - p[2]) / 2)), hw = pchip(X, t.fus.map(p => p[3]));
    const hm = t.hump && { m: pchip(t.hump.main.map(p => p[0]), t.hump.main.map(p => p[1])), r: pchip(t.hump.r2.map(p => p[0]), t.hump.r2.map(p => p[1])) };
    const f = { L: t.L, at(s) { const u = Math.sqrt(clamp(s, 0, t.L)), c0 = mid(u), h0 = hh(u), a = c0 + h0, b = c0 - h0, q = { t: a, b, w: Math.max(0, hw(u)), m: (a + b) / 2, h: Math.max(1e-4, (a - b) / 2) };
        if (hm) { const a1 = Math.min(a, hm.m(clamp(s, 0, t.L))); if (a - a1 > .02 && q.w > .2) { // two circles and their common tangent, in a space squeezed so that the main lobe is round
          const h1 = (a1 - b) / 2, k = h1 / q.w, R1 = q.w, R2 = Math.min(R1 * .97, hm.r(s)), mA = (a1 + b) / 2, Yt = (a - mA) / k, d = Yt - R2; if (d > R1 - R2 + 1e-4) q.u = { k, mA, R1, R2, d, sn: (R1 - R2) / d }; } } return q; },
      /** half width at height y */
      hx(q, y) { const U = q.u; if (!U) { const k = (y - q.m) / q.h; return Math.abs(k) > 1 ? 0 : q.w * Math.sqrt(1 - k * k); } const Y = (y - U.mA) / U.k, cs = Math.sqrt(1 - U.sn * U.sn), ya = U.R1 * U.sn, yb = U.d + U.R2 * U.sn; if (Y <= ya) return Math.sqrt(Math.max(0, U.R1 * U.R1 - Y * Y)); if (Y >= yb) return Math.sqrt(Math.max(0, U.R2 * U.R2 - (Y - U.d) * (Y - U.d))); return lerp(U.R1 * cs, U.R2 * cs, (Y - ya) / (yb - ya)); },
      raw(s, th, sg) { const q = f.at(s); return [sg * (q.u ? f.hx(q, q.m + q.h * Math.cos(th)) : q.w * Math.sin(th)), q.m + q.h * Math.cos(th) + t.yF, s + t.nose]; },
      nor(s, th, sg) { const e = t.L - s < .06 ? -.03 : Math.min(.03, .002 + s * .25), a = f.raw(s, th - .01, sg), b = f.raw(s, th + .01, sg), c = f.raw(s, th, sg), d = f.raw(s + e, th, sg); let n = norm(cross(sub(b, a), sub(d, c))); if (e < 0) n = n.map(q => -q); if (n[0] * sg * Math.sin(th) + n[1] * Math.cos(th) < 0) n = n.map(q => -q); return n; },
      P(s, th, sg, off = 0) { const p = f.raw(s, th, sg); return off ? add(p, f.nor(s, th, sg), off) : p; },
      th(s, y) { const q = f.at(s); return Math.acos(clamp((y - q.m) / q.h, -1, 1)); },
      /** station where the surface passes through front-view point (x,y) */
      sx(x, y) { let a = .02, b = 11; for (let i = 0; i < 40; i++) { const s = (a + b) / 2, q = f.at(s), k = (y - q.m) / q.h, w = Math.abs(k) > 1 ? -1 : f.hx(q, y); if (w < x) a = s; else b = s; } return b; },
      corner(c) { const s = c[0] === 'f' ? f.sx(c[1], c[2]) : c[1]; return [s, f.th(s, c[2])]; } };
    return FUS[type] = f;
  }
  const smoothPath = (pts, n) => { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), f = pchip(X, Y), o = []; for (let i = 0; i <= n; i++) { const x = lerp(X[0], X[X.length - 1], i / n); o.push([x, f(x)]); } return o; };
  /** livery curves on the fuselage side: the coral line, and the lower edge of the dark tail colour */
  const radOf = type => T[type].R || fus(type).at(T[type].L * .4).t;
  function curves(type) {
    const t = T[type], F = fus(type), R = radOf(type), c = t.cheat * R, L = t.L;
    const line = pchip([.6, 2.5, L * .2, L * .5, L * .62, L * .7, L * .765, L * .81], [-.42 * R, -.44 * R, c, c, c + .10 * R, c + .42 * R, R * .5, R * .97]);
    const low = pchip([L * .48, L * .58, L * .66, L * .74, L * .8], [c - .02, c - .1 * R, c - .28 * R, -.86 * R, -1.02 * R]);
    return { line, low, s0: L > 50 ? 1.9 : .75, s1: L * .81, l0: L * .48, l1: L * .8 };
  }

  // ================================================================ geometry builder
  // attributes: aBF = (bone index, signed x used for wing flex), aMR = (roughness, metalness), aEm = texture v-offset to the "lit at night" twin
  const hexC = {}, lin = h => hexC[h] || (hexC[h] = (c => [c.r, c.g, c.b])(new THREE.Color(h).convertSRGBToLinear()));
  class Geo {
    constructor(white) { this.p = []; this.n = []; this.uv = []; this.c = []; this.b = []; this.mr = []; this.e = []; this.i = []; this.white = white || [.5, .5]; }
    get tris() { return this.i.length / 3; }
    /**
     * Grid surface from rows of points. o: {col, r, m, bone, flex(number|'x'), uv(i,j,p)→[u,v], out: 1|-1|[dir], em, crease, nor(i,j)}
     * Winding is found automatically: closed shapes face outward, open ones follow o.out as a direction.
     */
    grid(rows, o = {}) {
      const M = rows.length, N = rows[0].length, F = [], base = this.p.length / 3, pts = []; for (const r of rows) for (const q of r) pts.push(q);
      let cx = 0, cy = 0, cz = 0; for (const q of pts) { cx += q[0]; cy += q[1]; cz += q[2]; } cx /= pts.length; cy /= pts.length; cz /= pts.length;
      const fn = [], tri = (a, b, c) => { const n = cross(sub(pts[b], pts[a]), sub(pts[c], pts[a])); if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-16) return; F.push(a, b, c); fn.push(n); };
      for (let i = 0; i < M - 1; i++) for (let j = 0; j < N - 1; j++) { const a = i * N + j, b = a + N; tri(a, b, b + 1); tri(a, b + 1, a + 1); }
      const dir = Array.isArray(o.out) ? o.out : null; let s = 0; for (let k = 0; k < fn.length; k++) { const q = pts[F[k * 3]]; s += dir ? dot(fn[k], dir) : fn[k][0] * (q[0] - cx) + fn[k][1] * (q[1] - cy) + fn[k][2] * (q[2] - cz); }
      if (!dir && o.out === -1) s = -s; const flip = s < 0; if (flip) for (let k = 0; k < fn.length; k++) { const a = F[k * 3 + 1]; F[k * 3 + 1] = F[k * 3 + 2]; F[k * 3 + 2] = a; fn[k] = fn[k].map(q => -q); }
      const nn = pts.map(() => [0, 0, 0]); for (let k = 0; k < fn.length; k++) for (let q = 0; q < 3; q++) { const w = nn[F[k * 3 + q]]; w[0] += fn[k][0]; w[1] += fn[k][1]; w[2] += fn[k][2]; }
      // merge normals across seams and poles, unless the surfaces meet at a sharp edge
      const map = new Map(), key = q => Math.round(q[0] * 2e3) + ',' + Math.round(q[1] * 2e3) + ',' + Math.round(q[2] * 2e3), un = nn.map(norm), cr = o.crease === undefined ? .35 : o.crease;
      pts.forEach((q, k) => { const h = key(q), l = map.get(h); if (l) l.push(k); else map.set(h, [k]); });
      const fin = nn.map(q => q.slice()); for (const l of map.values()) if (l.length > 1) for (const a of l) for (const b of l) if (a !== b && dot(un[a], un[b]) > cr) { fin[a][0] += nn[b][0]; fin[a][1] += nn[b][1]; fin[a][2] += nn[b][2]; }
      const cf = typeof o.col === 'function' ? o.col : null, c0 = lin(cf ? '#fff' : o.col || '#ffffff'), bone = o.bone || 0, r0 = o.r === undefined ? .38 : o.r, m0 = o.m || 0;
      for (let i = 0, k = 0; i < M; i++) for (let j = 0; j < N; j++, k++) {
        const q = pts[k], n = norm(o.nor ? o.nor(i, j, q) : fin[k]), c = cf ? lin(cf(i, j, q)) : c0, uv = o.uv ? o.uv(i, j, q) : this.white;
        this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.uv.push(uv[0], uv[1]); this.c.push(c[0], c[1], c[2]);
        this.b.push(bone, o.flex === 'x' ? q[0] : o.flex || 0); this.mr.push(typeof r0 === 'function' ? r0(i, j) : r0, typeof m0 === 'function' ? m0(i, j) : m0); this.e.push(o.em || 0);
      }
      for (const k of F) this.i.push(base + k);
      return this;
    }
    /** flat polygon given in order, facing dir */
    poly(pts, dir, o = {}) { const c = pts.reduce((a, q) => add(a, q), [0, 0, 0]).map(q => q / pts.length); return this.grid([pts.concat([pts[0]]), pts.concat([pts[0]]).map(() => c)], Object.assign({ out: dir }, o)); }
    /** body of revolution about the line a→b; prof = [[along (m from a), radius], …] */
    rev(a, b, prof, seg, o = {}) {
      const d = norm(sub(b, a)), u = norm(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cross(d, u);
      return this.grid(prof.map(([t, r]) => { const row = []; for (let j = 0; j <= seg; j++) { const g = j / seg * TAU, c = Math.cos(g) * r, s = Math.sin(g) * r; row.push([a[0] + d[0] * t + u[0] * c + w[0] * s, a[1] + d[1] * t + u[1] * c + w[1] * s, a[2] + d[2] * t + u[2] * c + w[2] * s]); } return row; }), o);
    }
    /** closed body along z from stations [z, x, y, half width, height above, height below, power (2 = ellipse)] */
    loft(st, seg, o = {}) { return this.grid(st.map(q => { const r = [], e = 2 / (q[6] || 2); for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, c = Math.cos(a), n = Math.sin(a); r.push([q[1] + Math.sign(n) * Math.pow(Math.abs(n), e) * q[3], q[2] + Math.sign(c) * Math.pow(Math.abs(c), e) * (c > 0 ? q[4] : q[5]), q[0]]); } return r; }), o); }
    cyl(a, b, r1, r2, seg, o) { const l = Math.hypot(...sub(b, a)); return this.rev(a, b, [[0, 0], [0, r1], [l, r2], [l, 0]], seg, Object.assign({ crease: .75 }, o)); }
    box(c, sx, sy, sz, o) {
      const X = sx / 2, Y = sy / 2, Z = sz / 2, f = (n, a, b) => this.grid([[add(add(add(c, n), a), b), add(add(add(c, n), a), b, -1)], [add(add(add(c, n), a, -1), b), add(add(add(c, n), a, -1), b, -1)]], Object.assign({}, o, { out: n }));
      for (const s of [1, -1]) { f([X * s, 0, 0], [0, Y, 0], [0, 0, Z]); f([0, Y * s, 0], [X, 0, 0], [0, 0, Z]); f([0, 0, Z * s], [X, 0, 0], [0, Y, 0]); } return this;
    }
    build() {
      const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k));
      f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.uv, 2); f('aBF', this.b, 2);
      g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(this.c, q => Math.round(clamp(q, 0, 1) * 255)), 3, true)); g.setAttribute('aMR', new THREE.BufferAttribute(Uint8Array.from(this.mr, q => Math.round(q * 255)), 2, true));
      f('aEm', this.e, 1); g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 4; return g;
    }
  }

  // ================================================================ bones
  // the shader has NB slots; each type uses only the parts it has, so the slots are given out per type
  const NB = 64, two = a => a.flatMap(n => [n + 'L', n + 'R']), BCOM = ['none', ...two(['flapIn', 'flapOut', 'ail', 'spIn', 'spOut', 'canIn', 'canOut']), 'stab', 'elL', 'elR', 'rud', 'nLeg', 'nSteer', 'nWheel', 'nDoorL', 'nDoorR', ...two(['mLeg', 'mLow', 'mWh0', 'mDoor', 'fan']), 'door', 'wellN', 'wellM', 'hole'];
  const BALL = [...BCOM, ...two(['slatIn', 'slatOut', 'aftIn', 'aftOut', 'flp', 'mWh1', 'mWh2', 'slv', 'fan2', 'slv2', 'bLeg', 'bLow', 'bWh0', 'bWh1', 'bWh2', 'bDoor', 'pb0', 'pb1', 'pb2', 'pb3', 'pb4', 'pb5'])], BMAP = {};
  /** bone name → slot; names a type does not use share the last slot, which no vertex refers to */
  function bonesOf(type) {
    type = baseOf(type); if (BMAP[type]) return BMAP[type]; const t = T[type], g = t.gear, l = [...BCOM], o = {}; if (t.slatIn) l.push(...two(['slatIn'])); if (t.slatOut) l.push(...two(['slatOut'])); if (t.dbl) l.push(...two(['aftIn', 'aftOut'])); if (t.flaperon) l.push(...two(['flp']));
    for (let k = 1; k < g.ax.length; k++) l.push(...two(['mWh' + k])); if (g.b) { l.push(...two(['bLeg', 'bLow', 'bDoor'])); g.b.ax.forEach((q, k) => l.push(...two(['bWh' + k]))); }
    if (t.prop) l.push(...two(['pb0', 'pb1', 'pb2', 'pb3', 'pb4', 'pb5'])); else l.push(...two(['slv'])); if (t.engs && t.engs.length > 1) { l.push(...two(['fan2'])); if (t.engs[1].rev !== 0) l.push(...two(['slv2'])); }
    if (l.length > NB - 1) throw new Error('bones ' + type + ' ' + l.length); BALL.forEach(n => { const i = l.indexOf(n); o[n] = i < 0 ? NB - 1 : i; }); return BMAP[type] = o;
  }
  const LR = sg => sg > 0 ? 'R' : 'L';

  /** engine pairs from the inside out: [{x, y, z0}] */
  const engsOf = type => { const t = T[type]; return t.engs || [{ x: AX(type).engX, y: t.eng.y, z0: t.eng.z0 }]; };

  // ================================================================ aerofoil and wing sections
  const thick = t => 5 * (.2969 * Math.sqrt(t) - .126 * t - .3516 * t * t + .2843 * t * t * t - .1036 * t * t * t * t);
  const camb = t => .016 * Math.sin(PI * Math.pow(t, 1.35)) * (1 - .35 * t);            // rear-loaded, like a modern airliner section
  const foilU = (t, tc) => camb(t) + thick(t) * tc * .98, foilL = (t, tc) => camb(t) - thick(t) * tc * (1.02 - .25 * sstep(.45, .95, t));
  function wingOf(type) {
    const w = T[type].wing, st = w.st, tip = w.tip;
    const at = x => { let i = 0; while (i < st.length - 2 && x > st[i + 1][0]) i++; const a = st[i], b = st[i + 1], k = (x - a[0]) / (b[0] - a[0]), q = a.map((e, j) => lerp(e, b[j], k)); return { x: q[0], z: q[1], c: q[2], y: q[3], tw: q[4] * D2R, tc: q[5], ph: Math.atan2(b[3] - a[3], b[0] - a[0]) }; };
    const end = st[st.length - 1], all = [[end[0], end[1], end[2], end[3]], ...tip], tips = all.map((q, i) => { const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], k = i / (all.length - 1); return { x: q[0], z: q[1], c: q[2], y: q[3], tw: end[4] * D2R * (1 - k), tc: end[5] * lerp(1, .85, k), ph: i === 0 ? at(end[0]).ph : Math.atan2(b[3] - a[3], b[0] - a[0]) }; });
    return { at, tips, root: st[1][0], end: end[0], half: AX(type).span / 2 };
  }
  /** point of a section: t along the chord, h height above the chord line in chords, sg side */
  const secP = (q, t, h, sg) => { const H = h * q.c, A = t * q.c; return [sg * (q.x - Math.sin(q.ph) * H), q.y + Math.cos(q.ph) * H - Math.sin(q.tw) * (t - .3) * q.c, q.z + A]; };

  // ================================================================ atlas layout (2048 × 2048)
  const AT = { fin: [0, 0, 1024, 1024], title: [0, 1024, 2048, 256], win: [0, 1280, 2048, 128], winE: [0, 1408, 2048, 128], door: [1024, 0, 256, 512], doorE: [1024, 512, 256, 512], cargo: [1280, 0, 512, 384], exit: [1792, 0, 256, 384], pane: [1280, 384, 256, 256], paneE: [1280, 640, 256, 256], well: [1536, 384, 256, 256], spin: [1792, 384, 256, 256], reg: [1536, 640, 512, 128], white: [1536, 768, 64, 64], grille: [1616, 768, 192, 96], logo: [1280, 912, 384, 112], cut: [1808, 768, 128, 128], cutE: [1808, 896, 128, 128], stab: [0, 1536, 768, 512], door1: [768, 1536, 256, 512], disc: [1024, 1536, 512, 512], shadow: [1536, 1536, 512, 512], glow: [1680, 912, 112, 112], cowl: [1936, 768, 112, 112], rim: [1936, 880, 112, 112] };
  /** region → function (u right, v down, both 0..1) → texture coordinates; inset half a pixel */
  const auv = n => { const [x, y, w, h] = AT[n], q = n === 'reg' ? 22 : 2; return (a, b) => [(x + q + a * (w - 2 * q)) / 2048, 1 - (y + q + b * (h - 2 * q)) / 2048]; };
  const emOff = n => (AT[n][1] - AT[n + 'E'][1]) / 2048, WHITE = [(1536 + 32) / 2048, 1 - (768 + 32) / 2048];

  /** the rectangle (z, y) that the fin picture covers */
  const finBox = t => { const f = t.fin; return { z: [f.fil[0] + t.nose, Math.max(f.z0 + f.c0, f.z1 + f.c1) + t.nose + .15], y: [f.y0 + t.yF - .3, f.y1 + t.yF + .15] }; };

  // ================================================================ model
  function buildGeo(type, lod, liv) {
    const B = bonesOf(type), t = T[type], ac = AX(type), F = fus(type), W = wingOf(type), hi = lod === 0, low = lod === 2, yG = ac.yG;
    const G = { fus: new Geo(WHITE), wing: new Geo(WHITE), parts: new Geo(WHITE), dec: new Geo(WHITE), disc: new Geo(WHITE) }, rig = { type }, pr = G.parts;
    const wingG = lod ? pr : G.wing;                                             // far models: wings join the parts mesh
    // ------------------------------------------------ fuselage
    { const seg = hi ? 56 : low ? 10 : 22, S0 = [], nN = hi ? 26 : low ? 5 : 11, L = t.L, cyl0 = t.fus.find(q => q[3] === Math.max(...t.fus.map(e => e[3])))[0], cyl1 = t.fus.filter(q => q[3] === Math.max(...t.fus.map(e => e[3]))).pop()[0];
      for (let i = 0; i <= nN; i++) S0.push(cyl0 * Math.pow(i / nN, 1.75)); const mid = hi ? 14 : low ? 1 : 4, nT = hi ? 24 : low ? 4 : 9; for (let i = 1; i <= mid; i++) S0.push(lerp(cyl0, cyl1, i / mid)); for (let i = 1; i <= nT; i++) S0.push(lerp(cyl1, L, 1 - Math.pow(1 - i / nT, 1.15)));
      if (t.sx && !low) { S0.push(...(hi ? t.sx : t.sx.filter((q, i) => i % 2))); S0.sort((a, b) => a - b); for (let i = S0.length - 2; i > 0; i--) if (S0[i + 1] - S0[i] < .04) S0.splice(i, 1); }
      const rows = S0.map(s => { const r = []; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, sg = a < PI ? -1 : 1, th = a < PI ? PI - a : a - PI; r.push(F.P(s, th, sg)); } return r; });
      G.fus.grid(rows, { r: .3, uv: (i, j) => [S0[i] / L, 1 - j / seg], nor: (i, j) => { const a = j / seg * TAU, sg = a < PI ? -1 : 1, th = a < PI ? PI - a : a - PI; return i === 0 ? [0, 0, -1] : F.nor(Math.max(S0[i], .02), clamp(th, .001, PI - .001), sg); } });
      // tail cone end with the APU exhaust
      if (!low) { const q = F.at(L), c = [0, q.m + t.yF, L + t.nose], n = hi ? 20 : 8, ring = (k, dz) => { const r = []; for (let j = 0; j <= n; j++) { const a = j / n * TAU; r.push([Math.sin(a) * q.w * k, c[1] + Math.cos(a) * q.h * k, c[2] + dz]); } return r; }; pr.grid([ring(1, 0), ring(.8, .05), ring(.72, 0), ring(.66, -.3), ring(0, -.32)], { out: [0, 0, 1], col: i => i < 3 ? C.hot : '#0b0b0c', r: .45, m: i => i < 3 ? .8 : 0 }); }
    }
    /** nacelle, spinner, six separate blades and the blur disc of one turboprop */
    function turboprop(sg) {
      const S1 = LR(sg), E = t.eng, ex = sg * E.x || sg * ac.engX, y = E.y, z = E.z0, n = hi ? 28 : low ? 8 : 14, n2 = hi ? 20 : 8, fl = ex, eo = o => Object.assign({ flex: fl }, o), P = E.nac.map(q => [z + q[0], ex, y + q[1], q[2], q[3], q[4], q[5] || 2.3]);
      pr.loft(low ? P.filter((q, i) => i % 2 === 0 || i === P.length - 1) : P, n, eo({ col: (i, j, q) => q[2] < P[1][0] + .02 ? C.metal : 'ENG', r: .32 }));
      if (!low) { const c = [ex, y - E.rs * 1.08, z + .05], w = E.rs * .78, h = E.rs * .30, el = (k, dz) => { const r = []; for (let j = 0; j <= n2; j++) { const a = j / n2 * TAU; r.push([c[0] + Math.sin(a) * w * k, c[1] + Math.cos(a) * h * k - Math.abs(Math.sin(a)) * -.05, c[2] + dz]); } return r; }; // chin intake: bright lip, black throat
        pr.grid([el(1.3, .14), el(1.26, -.02), el(1.12, -.08), el(1, -.03), el(.94, .06)], eo({ out: [0, 0, -1], col: C.metal, m: .6, r: .28 })); pr.grid([el(.96, .05), el(0, .05)], eo({ out: [0, 0, -1], col: '#0c0d0f', r: .9 }));
        const xe = ex + sg * E.nac[4][2] * .82, ye = y + .12, ze = z + E.ex; pr.cyl([xe, ye, ze - .75], [xe + sg * .06, ye, ze], .14, .19, 12, eo({ col: '#7d756c', m: .8, r: .4 })); pr.cyl([xe + sg * .06, ye, ze - .02], [xe + sg * .06, ye, ze + .015], .165, .165, 12, eo({ col: '#0b0b0c', r: .9 }));
 }
      const zp = z - E.pz, H = [ex, y, zp], fb = B['fan' + S1], sp = [[-E.sl, 0], [-E.sl * .93, E.rs * .3], [-E.sl * .72, E.rs * .62], [-E.sl * .38, E.rs * .9], [0, E.rs], [E.pz - .02, E.rs * 1.02]];
      pr.rev([ex, y, zp], [ex, y, zp + 1], low ? sp.filter((q, i) => i % 2 === 0 || i === 5) : sp, hi ? 24 : low ? 6 : 12, eo({ bone: fb, col: 'SPN', r: .22, out: 1 }));
      const nb = 6; for (let k = 0; k < nb; k++) { // blade k at rest: chord in the disc plane, twisted; its own bone turns it to the pitch in use
        const a = k / nb * TAU, rd = [Math.cos(a), Math.sin(a), 0], tg = [Math.sin(a), -Math.cos(a), 0], K = hi ? [.17, .25, .38, .55, .72, .86, .925, .93, .985, 1] : low ? [.2, .6, 1] : [.18, .4, .7, 1], rows = K.map(u => { const c = E.R * (.085 + .11 * Math.sin(PI * clamp(u * .98, 0, 1)) * Math.pow(u, .35)) * (u > .97 ? .72 : 1), sw = E.R * (.05 * Math.sin(PI * u * .95) - .10 * Math.pow(u, 5)), b = lerp(24, -14, Math.pow(u, .7)) * D2R, th = lerp(.24, .035, Math.pow(u, .6)) * c, r = [];
          const at = (e, h) => { const q = e * c + sw, tt = q * Math.cos(b) - h * Math.sin(b), f = q * Math.sin(b) + h * Math.cos(b); return [H[0] + rd[0] * E.R * u + tg[0] * tt, H[1] + rd[1] * E.R * u + tg[1] * tt, H[2] - f]; };
          const pf = low ? [[.5, 0], [-.5, 0], [.5, 0]] : hi ? [[.5, 0], [.3, .5], [0, .62], [-.3, .3], [-.5, 0], [-.2, -.22], [.25, -.4], [.5, 0]] : [[.5, 0], [.1, .55], [-.5, 0], [.1, -.35], [.5, 0]]; for (const [e, h] of pf) r.push(at(e, h * th)); return r; });
        if (hi) rows.push(rows[K.length - 1].map((q, i, l) => mix3(q, mix3(l[0], l[4], .5), .9))); const tip = hi ? i => i > 6 ? '#e9e4d2' : '#33383d' : '#3a3f44'; if (low) { for (const o of [-1, 1]) pr.grid(rows.map(r => [r[0], r[1]]), eo({ bone: B['pb' + k + S1], out: [0, 0, o], col: tip, r: .45 })); } else pr.grid(rows, eo({ bone: B['pb' + k + S1], col: tip, r: .36, crease: .2 })); }
      const m = hi ? 48 : low ? 16 : 28, ring = (r, dz) => { const q = []; for (let j = 0; j <= m; j++) { const g = j / m * TAU; q.push([ex + Math.cos(g) * r, y + Math.sin(g) * r, zp + dz]); } return q; }; for (const o of [-1, 1]) G.disc.grid([ring(E.R * 1.0, o * .02), ring(E.rs * .8, o * .03)], eo({ bone: fb, out: [0, 0, o], r: .6, uv: (i, j) => { const r = i ? .495 * E.rs * .8 / E.R : .495, g = j / m * TAU; return auv('disc')(.5 + Math.cos(g) * r, .5 + Math.sin(g) * r); } }));
    }
    // ------------------------------------------------ bodies blended into the fuselage: gear sponsons, wing root on a high wing, fin bullet
    for (const b of t.bodies || []) for (const sg of b.mid ? [0] : [1, -1]) if (!low || b.far) (b.parts ? pr : G.fus).loft(b.st.filter((q, i) => !low || i % 2 === 0).map(q => [q[0], sg * q[1], ...q.slice(2)]), hi ? 28 : low ? 6 : 12, b.parts ? { col: b.col, r: .34 } : { r: .36, uv: () => b.uv });
    // ------------------------------------------------ wing–body fairing
    const [fz0, fz1, fw, fy, fty] = t.fair || [0, 1, 1, 0, 0], fairing = (z, a, sg) => { const k = clamp((z - fz0) / (fz1 - fz0), 0, 1), e = Math.pow(Math.sin(PI * Math.pow(k, .84)), .5), w = fw * (.80 + .20 * e), yb = lerp(F.at(z - t.nose).b * .86, fy, e), yt = fty, c = Math.cos(a), s = Math.sin(a), p = .72; return [sg * w * (e < .999 ? Math.max(.02, e) * .12 + .88 : 1) * Math.pow(Math.abs(s), p) * (k <= 0 || k >= 1 ? .55 : 1), t.yF + (c > 0 ? yt + (yt * .15) * 0 + c * .25 : yt + (yb - yt) * Math.pow(-c, p)), z]; };
    if (!low && t.fair) { const n = hi ? 34 : 8, m = hi ? 18 : 5, rows = []; for (let i = 0; i <= n; i++) { const z = lerp(fz0, fz1, (1 - Math.cos(PI * i / n)) / 2), r = []; for (let j = -m; j <= m; j++) r.push(fairing(z, PI - Math.abs(j) / m * PI * .62, j < 0 ? -1 : 1)); rows.push(r); } G.fus.grid(rows, { r: .42, out: [0, -1, 0], uv: () => [.5, .012] }); }
    // ------------------------------------------------ wings
    const nS = hi ? 13 : low ? 3 : 6, half = W.half, wu = (x, t, up) => [clamp(Math.abs(x) / half, 0, 1), up ? 1 - clamp(t, 0, 1) * .498 - .001 : .5 - clamp(t, 0, 1) * .498 - .001];
    const inR = (x, r) => r && x > r[0] - 1e-4 && x < r[1] + 1e-4, le = .115, tfix = .82;
    const cosT = (a, b, n, pow = 1) => { const o = []; for (let i = 0; i <= n; i++) o.push(lerp(a, b, 1 - Math.cos(i / n * PI / 2) * 1) * pow + 0); return o; };
    // colour of far models' wings comes from vertex colours
    const wo = o => lod ? Object.assign(o, { uv: undefined, col: o.col || C.wing }) : o;
    const hinges = {}; // axis lines on the right side
    const lineAt = (x, t, h) => secP(W.at(x), t, h, 1);
    const cutT = x => inR(x, t.ail) || inR(x, t.flaperon) ? .76 : t.tf;
    for (const sg of [1, -1]) {
      const S1 = LR(sg), sect = (q, c0, slat, uvs) => {                         // closed loop: upper cut → nose → lower cut → cove
        const r = [], tu = c0 < 1 ? (c0 === .76 ? .765 : tfix) : 1, tl = c0 < 1 ? c0 : 1, ts = []; for (let i = 0; i <= nS; i++) { const k = Math.cos(i / nS * PI / 2); ts.push(k); }
        const y = (tt, up) => { const e = up ? foilU : foilL; if (!slat || tt >= le) return e(tt, q.tc); const k = tt / le, a = foilU(le, q.tc), b = foilL(le, q.tc), mid = (a + b) / 2; return mid - .012 * (1 - k) + (up ? 1 : -1) * (a - b) / 2 * Math.sqrt(1 - (1 - k) * (1 - k)) * .93; };
        const sx = tt => slat ? tt < le ? .03 + tt * (1 - .03 / le) : tt : tt;
        for (const k of ts) { const tt = sx(1 - Math.pow(1 - k * k, 1) * 1 - (1 - k * k) * 0) * 1, u = k * k * tu; r.push(secP(q, sx(u), y(sx(u) <= .0301 && slat ? 0 : slat && u < le ? (sx(u) - .03) / (le - .03) * le : u, true), sg)); uvs && uvs.push([u, 1]); }
        for (let i = nS - 1; i >= 0; i--) { const k = ts[i], u = k * k * tl; r.push(secP(q, sx(u), y(slat && u < le ? (sx(u) - .03) / (le - .03) * le : u, false), sg)); uvs && uvs.push([u, 0]); }
        return r;
      };
      // spanwise break points
      const br = new Set([W.at(t.wing.st[0][0]).x, W.end]); for (const r of [t.flapIn, t.flapOut, t.ail, t.flaperon, t.slatIn, t.slatOut, t.slatGap]) if (r) { br.add(r[0]); br.add(r[1]); } for (const s of t.wing.st) br.add(s[0]);
      const xs = [...br].sort((a, b) => a - b), rowsOf = (a, b, m) => { const n = low ? 1 : Math.max(1, Math.round((b - a) / m)), o = []; for (let i = 0; i <= n; i++) o.push(lerp(a, b, i / n)); return o; };
      if (low) { const uv = [], X = t.wing.st.map(q => q[0]), rows = X.map(x => sect(W.at(x), 1, false)).concat(W.tips.filter((q, i) => i === 3 || i === W.tips.length - 1).map(q => sect(q, 1, false))); pr.grid(rows, { col: i => i >= X.length && W.tips[W.tips.length - 1].ph > .7 ? 'TIP' : C.wing, flex: 'x' }); }
      else for (let s = 0; s < xs.length - 1; s++) {
        const xa = xs[s], xb = xs[s + 1], xm = (xa + xb) / 2; if (xb - xa < .02) continue;
        const flap = inR(xm, t.flapIn) || inR(xm, t.flapOut), al = inR(xm, t.ail) || inR(xm, t.flaperon), cut = flap ? t.tf : al ? .76 : 1, sl = (inR(xm, t.slatOut) && !inR(xm, t.slatGap)) || (inR(xm, t.slatIn) && !t.krueger), X = rowsOf(xa - (s ? .006 : 0), xb + (s < xs.length - 2 ? .006 : 0), hi ? 1.3 : 4), uvs = [];  // panels overlap a little so no cracks show
        const rows = X.map((x, i) => sect(W.at(x), cut, sl, i ? null : uvs)); wingG.grid(rows, wo({ flex: 'x', r: .42, crease: .3, em: lod ? 0 : 7, uv: (i, j) => wu(X[i], uvs[j][0], uvs[j][1]) }));
        if (cut < 1) wingG.grid(X.map((x, i) => { const q = W.at(x), a = rows[i][0], b = rows[i][rows[i].length - 1], m = secP(q, cut + .02, foilU(cut + .02, q.tc) - .014, sg); return [a, secP(q, cut === .76 ? .75 : tfix - .02, foilU(tfix, q.tc) - .012, sg), m, b]; }), wo({ flex: 'x', out: [0, 0, 1], col: '#565d5c', r: .8, uv: () => [.5, .5] }));
        // end plates where neighbouring sections differ
        if (hi) for (const e of [0, X.length - 1]) wingG.poly((c => rows[e].map(q => mix3(q, c, .035)))(mix3(rows[e][nS], rows[e][0], .45)), [e ? sg : -sg, 0, 0], wo({ flex: 'x', col: '#9aa3a9', r: .8, uv: () => [.5, .5] }));
      }
      if (!low) { // wing tip device
        const uvs = [], rows = W.tips.map((q, i) => sect(q, 1, false, i ? null : uvs)), n = W.tips.length; if (hi) { const e = W.tips[n - 1], r = rows[n - 1], c = [sg * (e.x + .02), e.y + (e.ph > 1 ? .09 : .02), e.z + e.c * .55]; rows.push(r.map(q => add(mix3(q, c, .35), [0, e.ph > 1 ? .05 : 0, 0])), r.map(() => c)); }
        const wl = W.tips[n - 1].ph > .7; pr.grid(rows, { flex: 'x', r: .33, col: wl ? i => i > 1 ? 'TIP' : C.wing : C.wing });
      }
      if (t.fence && !low) { // small arrow-shaped plate above and below the tip
        const [h1, h2, c0] = t.fence, e = W.tips[W.tips.length - 1], n = hi ? 10 : 4, rows = []; for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1, a = Math.abs(k), y = e.y + (k > 0 ? h1 : h2) * k, c = c0 * (1 - .72 * a), z = e.z - .25 + a * c0 * .78, w = .055 * (1 - .5 * a), r = []; for (const [u, d] of [[0, 0], [.08, .7], [.35, 1], [1, .1], [.35, -1], [.08, -.7], [0, 0]]) r.push([sg * (e.x + d * w), y, z + u * c]); rows.push(r); } pr.grid(rows, { flex: sg * e.x, col: 'TIP', r: .33 });
      }
      // ---- moving surfaces of the wing
      const flapSec = (q, t0, r0, r1, n) => { // section of a trailing-edge element between fractions r0..r1 of the flap chord, rounded nose
        const up = [], dn = [], lt = 1 - t0; for (let i = 0; i <= n; i++) { const k = i / n, r = r0 + (r1 - r0) * k * k, tt = t0 + lt * r, U = foilU(tt, q.tc) - (tt < tfix && t0 < .755 ? .013 * (1 - sstep(tfix - .02, tfix, tt)) : 0), D = foilL(tt, q.tc), m = (U + D) / 2, rn = Math.min(1, (r - r0) / (.16 * (r1 - r0) + .02)), g = Math.sqrt(1 - (1 - rn) * (1 - rn)); let e = 1; if (r1 < 1) { const z = (r - r0) / (r1 - r0); e = 1 - .85 * sstep(.6, 1, z) * z; } up.push([tt, m + (U - m) * g]); dn.push([tt, U - (U - (m + (D - m) * g)) * e - (1 - e) * 0]); }
        return up.reverse().map(a => [a[0], a[1], 1]).concat(dn.slice(1).map(a => [a[0], a[1], 0]));
      };
      const flapMesh = (rg, t0, r0, r1, bone, col) => { const X = rowsOf(rg[0] + .02, rg[1] - .02, hi ? 1.6 : 5), S2 = X.map(x => flapSec(W.at(x), t0, r0, r1, hi ? 7 : 3)), rows = X.map((x, i) => S2[i].map(a => secP(W.at(x), a[0], a[1], sg))); wingG.grid(rows, wo({ bone: B[bone + S1], flex: 'x', r: .42, col, uv: (i, j) => wu(X[i], S2[i][j][2] ? Math.max(S2[i][j][0], .84) : S2[i][j][0], S2[i][j][2]) })); if (hi) for (const e of [0, X.length - 1]) wingG.poly(rows[e], [e ? sg : -sg, 0, 0], wo({ bone: B[bone + S1], flex: 'x', col: '#8d9599', uv: () => [.5, .5] })); };
      if (!low) {
        if (hi && t.dbl) { flapMesh(t.flapIn, t.tf, 0, .68, 'flapIn'); flapMesh(t.flapOut, t.tf, 0, .68, 'flapOut'); flapMesh(t.flapIn, t.tf, .6, 1, 'aftIn'); flapMesh(t.flapOut, t.tf, .6, 1, 'aftOut'); }
        else { flapMesh(t.flapIn, t.tf, 0, 1, 'flapIn'); flapMesh(t.flapOut, t.tf, 0, 1, 'flapOut'); }
        flapMesh(t.ail, .755, 0, 1, 'ail'); if (t.flaperon) flapMesh(t.flaperon, .755, 0, 1, 'flp');
        // slats: a thin curved skin that is flush when stowed
        const slat = (rg, bone) => { const X = rowsOf(rg[0] + .03, rg[1] - .03, hi ? 1.7 : 6), n = hi ? 7 : 3, le2 = le + .035; const S2 = X.map(x => { const q = W.at(x), a = []; for (let i = n; i >= 0; i--) { const u = le2 * Math.pow(i / n, 2); a.push([u, foilU(u, q.tc) + .0012, 1]); } for (let i = 1; i <= 3; i++) { const u = .05 * Math.pow(i / 3, 2); a.push([u, foilL(u, q.tc) - .0008, 0]); } a.push([.045, -.004, 0], [.05, foilU(.05, q.tc) - .02, 1], [le2 * .75, foilU(le2 * .75, q.tc) - .008, 1], [le2, foilU(le2, q.tc) + .0012, 1]); return a; });
          const rows = X.map((x, i) => S2[i].map(a => secP(W.at(x), a[0], a[1], sg))), metal = t.slatPaint !== 1; wingG.grid(rows, wo({ bone: B[bone + S1], flex: 'x', crease: .5, r: metal ? .26 : .42, m: metal ? .85 : 0, col: metal ? '#d6dadd' : '#c3c9ce', uv: () => [.5, .996] })); if (hi) for (const e of [0, X.length - 1]) wingG.poly(rows[e], [e ? sg : -sg, 0, 0], wo({ bone: B[bone + S1], flex: 'x', col: '#7c8285', uv: () => [.5, .996] })); };
        if (t.slatOut) { const q = t.slatGap; if (q) { slat([t.slatOut[0], q[0]], 'slatOut'); slat([q[1], t.slatOut[1]], 'slatOut'); } else slat(t.slatOut, 'slatOut'); } if (!t.slatIn) ; else if (!t.krueger) slat(t.slatIn, 'slatIn');
        else if (hi) { // 737 Krueger flap: a panel folded under the fixed leading edge
          const X = rowsOf(t.slatIn[0], t.slatIn[1], .9), rows = X.map(x => { const q = W.at(x), a = []; for (const [u, d] of [[.02, .002], [.05, .0035], [.09, .0035], [.115, .001], [.115, -.003], [.05, -.003], [.02, .002]]) a.push(secP(q, u, foilL(u, q.tc) - d, sg)); return a; }); wingG.grid(rows, wo({ bone: B['slatIn' + S1], flex: 'x', col: '#cfd4d8', r: .4, crease: .8, uv: () => [.5, .996] }));
        }
        // spoilers
        const spo = (l, bone) => { for (const [a, b, n] of l) for (let k = 0; k < n; k++) { const x0 = lerp(a, b, k / n) + .03, x1 = lerp(a, b, (k + 1) / n) - .03, r = (x, d) => { const q = W.at(x); return [t.tf - .015, (t.tf + tfix) / 2, tfix + .004].map(u => secP(q, u, foilU(u, q.tc) + d, sg)); }, th = .0045 * 4 / (W.at(x0).c + 1) + .001; const A = r(x0, .0012), Bb = r(x1, .0012), A2 = r(x0, .0012 - th), B2 = r(x1, .0012 - th), o = c => wo({ bone: B[bone + S1], flex: 'x', col: c, r: .45, uv: (i, j) => [.5 + (i ? .02 : 0), .008] }); wingG.grid([A, Bb], Object.assign(o('#ffffff'), { out: [0, 1, 0] }, lod ? { col: C.wing } : { uv: (i, j) => wu(i ? x1 : x0, [t.tf - .015, (t.tf + tfix) / 2, tfix][j], 1) }));
          if (hi) { wingG.grid([A2, B2], Object.assign(o('#a4aaa6'), { out: [0, -1, 0] })); wingG.grid([[A[2], A2[2]], [Bb[2], B2[2]]], Object.assign(o('#8c9295'), { out: [0, 0, 1] })); wingG.grid([A, A2], Object.assign(o('#8c9295'), { out: [-sg, 0, 0] })); wingG.grid([Bb, B2], Object.assign(o('#8c9295'), { out: [sg, 0, 0] })); } } };
        spo(t.spIn || [], 'spIn'); spo(t.spOut || [], 'spOut');
        // flap track fairings
        for (const [x, inb] of t.canoe) { const q = W.at(x), n = hi ? 9 : 4, m = hi ? 10 : 5, len = q.c * t.canoeL + (inb ? -.05 : .35) * q.c * .2, zA = q.z + q.c * (inb ? .56 : .5), wd = .043 * Math.sqrt(q.c) * (ac.span > 50 ? 1.45 : 1.5), rows = []; for (let i = 0; i <= n; i++) { const k = i / n, e = Math.pow(Math.sin(PI * Math.pow(clamp(k, .001, .999), .72)), .62), z = zA + len * k, u = (z - q.z) / q.c, yb = secP(q, u, foilL(Math.min(u, 1), q.tc), 1)[1] - (u > 1 ? .0 : 0), r = []; for (let j = 0; j <= m; j++) { const a = j / m * TAU; r.push([sg * x + Math.sin(a) * wd * e, yb + .06 - (u > .9 ? .02 : 0) - wd * 1.1 * e + Math.cos(a) * wd * 1.75 * e, z]); } rows.push(r); } pr.grid(rows, { bone: hi ? B[(inb ? 'canIn' : 'canOut') + S1] : 0, flex: sg * x, col: '#c3c9ce', r: .42 }); }
        // static wicks and aileron horns are too small to matter; draw wicks close up only
        if (hi) for (let i = 0; i < 4; i++) { const q = W.at(lerp(t.ail[0], W.end, .2 + i * .23)), a = secP(q, 1, foilU(1, q.tc), sg); pr.cyl(a, add(a, [0, -.02, .16]), .006, .003, 4, { bone: i < 3 ? B['ail' + S1] : 0, flex: 'x', col: C.dark }); }
      }
      // ------------------------------------------------ engines and pylons
      if (t.prop) turboprop(sg); else engsOf(type).forEach((EP, kE) => {
      const E = Object.assign({}, t.eng, EP), sf = kE ? '2' : '', slB = EP.rev === 0 ? 0 : B['slv' + sf + S1], ex = sg * E.x, rear = t.eng.mount === 'rear', fl = rear ? 0 : sg * E.x, sn = hi ? 40 : low ? 6 : 16, wq = W.at(E.x), ring = (z, r, flat = 0, cy = 0, chv = 0) => { const a = []; for (let j = 0; j <= sn; j++) { const g = j / sn * TAU, s = Math.sin(g), c = Math.cos(g), fb = s < 0 ? 1 - flat * Math.pow(-s, 2.2) : 1, bw = 1 + flat * .42 * Math.exp(-Math.pow((s + .55) / .45, 2)); a.push([ex + c * r * bw, E.y + cy + s * r * fb, E.z0 + z - (chv && j % 2 ? chv : 0)]); } return a; };
      const eo = o => Object.assign({ flex: fl }, o), cutZ = E.L * .56;
      { const f = E.flat, P = [[E.fz, E.rf, 0], [E.fz * .55, E.rt * 1.0, f * .6], [.28, E.rt * 1.01, f], [.1, lerp(E.rt, E.rl, .45), f], [.02, lerp(E.rt, E.rl, .75), f], [0, E.rl, f], [.03, lerp(E.rl, E.rm, .2), f], [.12, lerp(E.rl, E.rm, .4), f], [.3, lerp(E.rl, E.rm, .62), f], [.6, lerp(E.rl, E.rm, .84), f], [E.zm, E.rm, f], [cutZ, lerp(E.rm, E.re, .1), f * .9]];
        const Q = low ? P.filter((q, i) => [2, 5, 9, 11].includes(i)) : hi ? P : P.filter((q, i) => ![1, 4, 7].includes(i)), droop = z => -.035 * E.rm * (1 - clamp(z / E.zm, 0, 1)) * (f ? .3 : 1);
        pr.grid(Q.map(q => ring(q[0], q[1], q[2], droop(q[0]))), eo({ r: (i) => { const k = P.indexOf(Q[i]); return k >= 3 && k <= 8 ? .2 : .3; }, m: i => { const k = P.indexOf(Q[i]); return k >= 3 && k <= 8 ? 1 : 0; }, col: i => { const k = P.indexOf(Q[i]); return k < 3 ? '#8f969b' : k <= 8 ? C.chrome : 'ENG'; }, nor: null }));
        if (!low) { // coral ring behind the bare-metal lip, then the cowl colour
          const z1 = .34, z2 = .34 + E.rm * .11, rr = z => { for (let i = 5; i < P.length - 1; i++) if (z <= P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], (z - P[i][0]) / (P[i + 1][0] - P[i][0])); return E.rm; }; pr.grid([ring(z1, rr(z1) + .012, f, droop(z1)), ring(z2, rr(z2) + .012, f, droop(z2))], eo({ col: 'RING', r: .3 })); }
        // translating sleeve (thrust reverser) with inner wall
        const SL = [[cutZ - .02, lerp(E.rm, E.re, .1), f * .9], [E.L * .72, lerp(E.rm, E.re, .32), f * .7], [E.L * .87, lerp(E.rm, E.re, .68), f * .4], [E.L * .94, lerp(E.rm, E.re, .87), f * .15], [E.L * .942, lerp(E.rm, E.re, .875), f * .15], [E.L, E.re, 0], [E.L - .02, E.re - .035, 0], [E.L * .8, E.re * .99, 0], [cutZ + .1, E.re * .97, 0]].filter((q, i) => !low || [0, 1, 2, 5].includes(i));
        pr.grid(SL.map((q, i) => ring(q[0], q[1], q[2], 0, hi && t.eng.chev && i > 2 && i < 7 ? E.L * .038 : 0)), eo({ bone: hi ? slB : 0, col: i => i < (low ? 9 : 4) ? 'ENG' : i < 6 ? '#aeb4b9' : '#5d6266', r: .32, m: i => i >= 4 && !low ? .6 : 0, crease: .6 }));
        if (hi) { pr.grid([ring(cutZ - .03, lerp(E.rm, E.re, .1) - .05), ring(E.L * .8, E.re * .985)], eo({ uv: (i, j) => auv('grille')(j / sn * 8 % 1 === 0 && j ? 1 : (j / sn * 8) % 1, i), col: '#8a9094', r: .5, m: .5 })); }
        // duct, core cowl, primary nozzle, plug
        const [r1, r2, zc] = E.core; pr.grid([ring(cutZ + .12, E.re * .98), ring(cutZ + .14, r1 * .6)], eo({ out: [0, 0, 1], col: '#101113', r: .9 }));
        if (!low) { pr.grid([ring(cutZ + .1, r1 * .82), ring(E.L * .85, r1), ring(E.L + .1, r1 * .99), ring(lerp(E.L, zc, .5), lerp(r1, r2, .42)), ring(zc, r2), ring(zc - .01, r2 - .03), ring(zc - .45, r2 * .85)], eo({ col: i => i < 3 ? '#a4a9ab' : i < 5 ? '#8c8278' : '#1b1917', r: .34, m: .85, crease: .6 }));
          pr.grid([ring(zc - .4, r2 * .84), ring(zc - .38, r2 * .3)], eo({ out: [0, 0, 1], col: '#0a0909' })); pr.grid([ring(zc - .4, r2 * .66), ring(zc, r2 * .56), ring(lerp(zc, E.plug, .6), r2 * .26), ring(E.plug, .015)], eo({ col: '#776d64', r: .42, m: .85 })); }
        // fan: backing disc, blades, spinner
        pr.grid([ring(E.fz + (hi ? .28 : .1), E.rf * .995), ring(E.fz + (hi ? .3 : .1), .01)], eo({ out: [0, 0, -1], col: '#141619', r: .8 }));
        if (hi) { const hr = E.rf * .3, fb = B['fan' + sf + S1]; for (let k = 0; k < E.blades; k++) { const a0 = k / E.blades * TAU, rows = [], nr = 4; for (let i = 0; i <= nr; i++) { const q = i / nr, r = lerp(hr * .9, E.rf * .985, q), ch = TAU * r / E.blades * lerp(1.25, .98, q) * .5 + .02, st = lerp(.35, 1.08, Math.pow(q, .8)), sw = E.rf * .10 * Math.sin(q * PI) - E.rf * .05 * q, row = []; for (const e of [-1, -.35, .35, 1]) { const c = ch * e, a = a0 + (c * Math.sin(st) + sw * .4) / r; row.push([ex + Math.cos(a) * r, E.y + Math.sin(a) * r, E.z0 + E.fz + .02 + c * Math.cos(st) * 1.0 + .10 * E.rf + (1 - e * e) * -.012 + sw * .3]); } rows.push(row); } const ti = !t.eng.flat; pr.grid(rows, eo({ bone: fb, out: [0, 0, -1], col: (i, j) => j === 0 && ti ? '#cdd2d6' : ti ? '#5f6870' : '#9aa1a7', r: .34, m: .75 })); }
          const sp = [[-E.rf * .5, 0], [-E.rf * .47, hr * .16], [-E.rf * .36, hr * .42], [-E.rf * .2, hr * .72], [0, hr * .95], [.12, hr]]; pr.grid(sp.map(q => { const a = []; for (let j = 0; j <= 20; j++) { const g = j / 20 * TAU; a.push([ex + Math.cos(g) * q[1], E.y + Math.sin(g) * q[1], E.z0 + E.fz + q[0]]); } return a; }), eo({ bone: fb, out: [0, 0, -1], r: .4, uv: (i, j) => { const r = sp[i][1] / hr * .49, g = j / 20 * TAU; return auv('spin')(.5 + Math.cos(g) * r, .5 + Math.sin(g) * r); } }));
          G.disc.grid([ring(E.fz - .03, E.rf * .985), ring(E.fz - .05, hr * .9)].map((r, i) => r), eo({ bone: fb, out: [0, 0, -1], r: .5, uv: (i, j) => { const r = i ? .15 : .495, g = j / sn * TAU; return auv('disc')(.5 + Math.cos(g) * r, .5 + Math.sin(g) * r); } })); }
        else if (!low) pr.grid([ring(E.fz + .05, E.rf * .3), ring(E.fz - E.rf * .45, .01)], eo({ out: [0, 0, -1], col: '#3b4046' }));
        if (hi) { // emblem on both sides of the cowl
          const z0 = E.zm * .82, z1 = z0 + E.rm * .78, n = 5; for (const o of [1, -1]) { const g = []; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), rr = (z < E.zm ? lerp(lerp(E.rl, E.rm, .84), E.rm, clamp((z - .6) / (E.zm - .6), 0, 1)) : lerp(E.rm, E.re, .1 * (z - E.zm) / (cutZ - E.zm))) + .02, r = []; for (let j = 0; j <= n; j++) { const a = lerp(.46, -.32, j / n), bw = 1 + E.flat * .42 * Math.exp(-Math.pow((Math.sin(a) + .55) / .45, 2)); r.push([ex + o * Math.cos(a) * rr * bw, E.y + Math.sin(a) * rr, E.z0 + z]); } g.push(r); } G.dec.grid(g, eo({ out: [o, 0, 0], r: .25, uv: (i, j) => auv('cowl')(o < 0 ? i / n : 1 - i / n, j / n) })); }
        }
        // nacelle strake
        if (hi) { const a = E.flat ? .75 : .8, s = -sg, r = E.rm * 1.0, p = (z, h) => [ex + s * Math.cos(a) * (r + h), E.y + Math.sin(a) * (r + h), E.z0 + z]; for (const d of [1, -1]) pr.grid([[p(E.zm * .75, -.02), p(E.zm * .75, 0)], [p(E.zm * 1.35, -.03), p(E.zm * 1.35, .2 * E.rm)], [p(E.zm * 1.7, -.05), p(E.zm * 1.7, .2 * E.rm)]], eo({ out: [s * d * Math.sin(a), -d * Math.cos(a) + .01, 0], col: 'ENG' })); }
      }
      if (rear) { // short stub from the rear fuselage
        const zs0 = E.z0 + E.L * .28, zs1 = E.z0 + E.L * 1.02, n = low ? 2 : 6, rows = []; for (let i = 0; i <= n; i++) { const k = i / n, z = lerp(zs0, zs1, k), w = E.rm * .2 * Math.pow(Math.sin(PI * clamp(k * .84 + .08, 0, 1)), .6), xi = sg * (F.hx(F.at(z - t.nose), E.y - t.yF) - .06), xo = sg * (E.x - E.re * .8); rows.push([[xi, E.y, z], [xi, E.y + w, z], [xo, E.y + w, z], [xo, E.y, z], [xo, E.y - w, z], [xi, E.y - w, z], [xi, E.y, z]]); } pr.grid(rows, { col: 'ENG', r: .35, crease: .6 });
      } else { // pylon
        const zs0 = E.z0 + E.zm * (E.flat ? 1.0 : 1.1), zs1 = wq.z + wq.c * .62, n = hi ? 14 : low ? 3 : 6, pw = E.rm * .17, rows = []; for (let i = 0; i <= n; i++) { const k = i / n, z = lerp(zs0, zs1, k), rz = z - E.z0, nac = rz < E.L ? E.y + lerp(E.rm, E.re, sstep(E.zm, E.L, rz)) : E.y + lerp(E.re, E.core[1], sstep(E.L, E.core[2], rz)), u = (z - wq.z) / wq.c, wl = u < 0 ? 0 : secP(wq, u, foilL(u, wq.tc), 1)[1], wuY = wq.y + foilU(.02, wq.tc) * wq.c + .04;
          let top = u < .02 ? lerp(E.y + E.rm - .02, wuY, Math.pow(clamp((z - zs0) / (wq.z - zs0), 0, 1), .62)) : u < .12 ? lerp(wuY, wl + .1, sstep(.02, .12, u)) : wl + .1, bot = rz < E.L ? nac - .12 : lerp(E.y + E.core[0] * .9, wl - .02, Math.pow(clamp((rz - E.L) / (zs1 - E.z0 - E.L), 0, 1), .8)); if (top < bot + .02) top = bot + .02; const w = pw * Math.pow(Math.sin(PI * clamp(k * .86 + .07, 0, 1)), .55), m = (top + bot) / 2; rows.push([[ex, top, z], [ex + w * .7, top - .02, z], [ex + w, m, z], [ex + w * .8, bot, z], [ex - w * .8, bot, z], [ex - w, m, z], [ex - w * .7, top - .02, z], [ex, top, z]]); }
        pr.grid(rows, eo({ col: (i, j, q) => q[2] < wq.z - .1 ? 'ENG' : '#b4bbc1', r: .38, crease: .7 }));
      }
      });
      // ------------------------------------------------ tailplane + elevator
      { const st = t.stab, H = k => ({ x: lerp(st.x0, st.x1, k), z: lerp(st.z0, st.z1, k) + t.nose, c: lerp(st.c0, st.c1, k), y: lerp(st.y0, st.y1, k) + t.yF, tw: 0, tc: lerp(.10, .085, k), ph: Math.atan2(st.y1 - st.y0, st.x1 - st.x0) }), su = auv('stab'), n = hi ? 8 : low ? 1 : 3, m = hi ? 9 : low ? 2 : 5, sf = t => thick(t);
        const loop = (q, a, b, nose) => { const r = [], U = []; for (let i = m; i >= 0; i--) { const k = i / m, u = a + (b - a) * k * k, g = nose ? Math.sqrt(1 - Math.pow(1 - Math.min(1, (u - a) / .05), 2)) : 1; r.push(secP(q, u, sf(u) * q.tc * g, sg)); U.push(u); } for (let i = 1; i <= m; i++) { const k = i / m, u = a + (b - a) * k * k, g = nose ? Math.sqrt(1 - Math.pow(1 - Math.min(1, (u - a) / .05), 2)) : 1; r.push(secP(q, u, -sf(u) * q.tc * g, sg)); U.push(u); } r.U = U; return r; };
        const K = []; for (let i = 0; i <= n; i++) K.push(i / n); const R1 = K.map(k => loop(H(k), 0, low ? 1 : st.el, false)), uvf = R => (i, j) => su(K[Math.min(i, n)], clamp(R[0].U[j], 0, 1));
        pr.grid(R1, { bone: B.stab, r: .4, uv: uvf(R1) }); if (!low) { pr.grid(R1.map(r => [r[0], r[r.length - 1]]), { bone: B.stab, out: [0, 0, 1], col: '#3d4347', r: .9 }); const e = H(1), rr = R1[n], c = [sg * (e.x + .09), e.y, e.z + e.c * .4]; pr.grid([rr, rr.map(q => add(mix3(q, c, .3), [sg * .05, 0, 0])), rr.map(() => c)], { bone: B.stab, col: C.wing, out: [sg, 0, 0], r: .4 });
          const K2 = [.06, ...K.slice(1, -1).filter(k => k > .1), .97], R2 = K2.map(k => loop(H(k), st.el - .012, 1, true)); pr.grid(R2, { bone: B['el' + S1], r: .4, uv: (i, j) => su(K2[i], R2[0].U[j]) }); }
      }
    }
    // ------------------------------------------------ fin + rudder, painted from the atlas by side projection
    { const f = t.fin, H = k => ({ y: lerp(f.y0, f.y1, k) + t.yF, z: lerp(f.z0, f.z1, k) + t.nose, c: lerp(f.c0, f.c1, k), tc: lerp(.105, .09, k) }), fu = auv('fin'), { z: zr, y: yr } = finBox(t);
      const uv = (i, j, q) => fu((q[2] - zr[0]) / (zr[1] - zr[0]), 1 - (q[1] - yr[0]) / (yr[1] - yr[0])), n = hi ? 10 : low ? 1 : 4, m = hi ? 9 : low ? 2 : 5;
      const loop = (q, a, b, nose) => { const r = []; for (let s = 1; s >= -1; s -= 2) for (let i = s > 0 ? m : 1; s > 0 ? i >= 0 : i <= m; i -= s) { const k = i / m, u = a + (b - a) * k * k, g = nose ? Math.sqrt(1 - Math.pow(1 - Math.min(1, (u - a) / .05), 2)) : 1; r.push([s * thick(u) * q.tc * q.c * g, q.y, q.z + u * q.c]); } return r; };
      const K = []; for (let i = 0; i <= n; i++) K.push(i / n); const R1 = K.map(k => loop(H(k), 0, low ? 1 : f.rud, false)); pr.grid(R1, { r: .3, uv, em: 9 }); if (!low) pr.grid(R1.map(r => [r[0], r[r.length - 1]]), { out: [0, 0, 1], col: '#15202c', r: .9 });
      if (!low) { const rr = R1[n], c = [0, rr[0][1] + .1, H(1).z + H(1).c * .42]; pr.grid([rr, rr.map(q => add(mix3(q, c, .3), [0, .05, 0])), rr.map(() => c)], { out: [0, 1, 0], uv, r: .3 }); const K2 = K.slice(); K2[0] = -.03; pr.grid(K2.map(k => loop(H(k), f.rud - .012, 1, true)), { bone: B.rud, uv, r: .3, em: 9 }); pr.poly(loop(H(1), f.rud - .012, 1, true), [0, 1, 0], { bone: B.rud, uv, r: .3 });
        // dorsal fillet: thin blade from the crown up into the leading edge
        const [a, b, h] = f.fil, k1 = (h - f.y0) / (f.y1 - f.y0), le = lerp(f.z0, f.z1, k1), nn = hi ? 10 : 5, rows = []; for (let i = 0; i <= nn; i++) { const k = i / nn, z = lerp(a, le + .3, k), sh = t.filK ? Math.pow(k, t.filK) : type === 'b738' ? Math.pow(k, 1.12) : Math.pow(k, 1.7), yb = F.at(z).t - .25, yt = Math.max(yb + .02, lerp(F.at(a).t - .03, h, sh)), w = .02 + .16 * k * (ac.span > 50 ? 1.6 : 1); rows.push([[-w * 1.25, yb + t.yF, z + t.nose], [-w * .55, lerp(yb, yt, .6) + t.yF, z + t.nose], [-.018, yt - .02 + t.yF, z + t.nose], [.018, yt - .02 + t.yF, z + t.nose], [w * .55, lerp(yb, yt, .6) + t.yF, z + t.nose], [w * 1.25, yb + t.yF, z + t.nose]]); } pr.grid(rows, { uv, out: [0, 1, 0], r: .3 }); }
    }
    // ------------------------------------------------ landing gear
    const g = t.gear, zM = ac.zM, zN = ac.zN, trk = ac.trk / 2, tr = hi ? 22 : low ? 6 : 10;
    rig.gear = { pivM: [g.pivX, g.pivY, zM], axM: [trk, -yG + g.rm, zM], pivN: [0, t.yF + F.at(zN - t.nose).b + .55, zN + .25], axN: [0, -yG + g.rn, zN] };
    rig.legs = [{ pf: 'm', g, z: g.z !== undefined ? g.z : zM, x: g.x || trk }]; if (g.b) rig.legs.push({ pf: 'b', g: Object.assign({}, g, g.b), z: g.b.z, x: g.b.x }); for (const l of rig.legs) { l.piv = [l.g.pivX, l.g.pivY, l.z]; l.ax = [l.x, -yG + l.g.rm, l.z]; } rig.gear.pivM = rig.legs[0].piv; rig.gear.axM = rig.legs[0].ax;
    const wheel = (c, r, w, bone, sd) => { // tyre, rim, hub; sd = side the hub cap faces
      const o = { bone, out: 1 }, h = w / 2, rr = r * .56; if (low) return pr.cyl([c[0] - h, c[1], c[2]], [c[0] + h, c[1], c[2]], r, r, 6, { bone, col: C.tyre, r: .9 });
      pr.rev([c[0] - h, c[1], c[2]], [c[0] + h, c[1], c[2]], hi ? [[w * .1, rr], [0, rr * 1.12], [w * .02, r * .82], [w * .14, r * .955], [w * .3, r], [w * .7, r], [w * .86, r * .955], [w * .98, r * .82], [w, rr * 1.12], [w * .9, rr]] : [[0, rr], [w * .1, r], [w * .9, r], [w, rr]], tr, Object.assign({ col: hi ? i => i < 2 || i > 7 ? '#2a2c2f' : i === 2 || i === 7 ? '#1f2124' : i === 4 || i === 5 ? '#121315' : '#1b1c1f' : C.tyre, r: .9 }, o));
      for (const s of [1, -1]) { const X = q => [c[0] + s * q, c[1], c[2]]; pr.rev(X(h * .82), X(h), hi ? [[0, rr], [-w * .12, rr * .82], [-w * .10, rr * .5], [w * .02, rr * .34], [w * .03, 0]] : [[0, rr], [0, 0]], hi ? 12 : tr, Object.assign({ bone, out: [s, 0, 0], col: hi ? '#ffffff' : C.rim, r: .38, m: hi ? .45 : .7, crease: .8 }, hi ? { uv: (i, j) => { const e = [.49, .40, .245, .165, 0][i], a = j / 12 * TAU; return auv('rim')(.5 + Math.cos(a) * e, .5 + Math.sin(a) * e); } } : {})); }
    };
    const go = (b, x) => Object.assign({ bone: B[b], col: C.gear, r: .42, m: .1 }, x);
    { // nose gear
      const a = rig.gear.axN, p = rig.gear.pivN, my = lerp(p[1], a[1], .52), seg = hi ? 12 : 6; rig.gear.steerY = my;
      if (!low) { pr.cyl(p, [0, my, zN + .1], g.rn * .2, g.rn * .2, seg, go('nLeg')); pr.cyl([0, my, zN + .1], a, g.rn * .14, g.rn * .14, seg, go('nSteer', { col: C.chrome, m: .95, r: .15 }));
        pr.cyl([0, my - .02, zN + .1], [0, my + .2, zN + .1], g.rn * .3, g.rn * .3, seg, go('nSteer')); pr.cyl([0, my + .1, zN + .05], [0, p[1] + .1, zN - 1.1 * g.rn / .35], g.rn * .1, g.rn * .1, 8, go('nLeg'));
        if (hi) { pr.box([0, my - .1, zN + .1 + g.rn * .32], .08, .05, g.rn * .5, go('nSteer')); pr.cyl([0, my - .1, zN + .1 + g.rn * .5], [0, a[1] + .1, zN + g.rn * .45], .03, .03, 6, go('nSteer')); for (const s of [1, -1]) pr.cyl([s * g.rn * .42, my + .26, zN - .02], [s * g.rn * .42, my + .26, zN - .12], .1, .1, 12, go('nSteer', { col: '#eef3f6', m: .6, r: .1 })); pr.box([0, my + .26, zN], g.rn * 1.1, .04, .04, go('nSteer')); } }
      pr.cyl([-g.sn, a[1], zN], [g.sn, a[1], zN], g.rn * .13, g.rn * .13, 8, go(low ? 'nLeg' : 'nSteer')); if (low) wheel([0, a[1], zN], g.rn, g.sn * 2 + g.wn, B.nWheel, 1); else for (const s of [1, -1]) wheel([s * g.sn, a[1], zN], g.rn, g.wn, B.nWheel, s);
      if (!low) for (const s of [1, -1]) { // two doors that hang open beside the leg
        const s0 = zN - t.nose - g.rn * 5.2, s1 = zN - t.nose + g.rn * 1.4, n = 5, m = 3, dth = Math.min(.36, (g.sn + g.wn * .8) / F.at((s0 + s1) / 2).w), pt = o => { const R = []; for (let i = 0; i <= n; i++) { const r = []; for (let j = 0; j <= m; j++) r.push(F.P(lerp(s0, s1, i / n), PI - dth * j / m, s, o)); R.push(r); } return R; }; pr.grid(pt(.012), { bone: B['nDoor' + LR(s)], out: [0, -1, 0], col: 'BASE' }); pr.grid(pt(-.03), { bone: B['nDoor' + LR(s)], out: [0, 1, 0], col: '#8e9894', r: .7 });
        if (s > 0) { rig.nDoor = { p: F.P((s0 + s1) / 2, PI - dth, 1) }; G.dec.grid((() => { const R = []; for (let i = 0; i <= n; i++) { const r = []; for (let j = -m; j <= m; j++) r.push(F.P(lerp(s0, s1, i / n), PI - dth * Math.abs(j) / m, j < 0 ? -1 : 1, .008)); R.push(r); } return R; })(), { bone: B.wellN, out: [0, -1, 0], r: .9, uv: (i, j) => auv('well')(j / (2 * m), i / n) }); } }
    }
    for (const lg of rig.legs) for (const sg of [1, -1]) { // main gear
      const S1 = LR(sg), pf = lg.pf, a = lg.ax, p = lg.piv, zM = lg.z, g = lg.g, pod = g.wells === 'pod', X = q => [q[0] * sg, q[1], q[2]], my = lerp(p[1], a[1], .55), seg = hi ? 14 : 6, R = g.rm, ln = q => lerp(p[0], a[0], q); lg.lowY = my;
      if (!low) {
        pr.cyl(X(add(p, [0, .15, 0])), X([ln(.55), my, zM]), R * .32, R * .3, seg, go(pf + 'Leg' + S1)); pr.cyl(X([ln(.5), my + .1, zM]), X(a), R * .21, R * .21, seg, go(pf + 'Low' + S1, { col: C.chrome, m: .95, r: .15 })); pr.cyl(X([ln(.9), a[1] + R * .42, zM]), X([ln(1), a[1] - .02, zM]), R * .27, R * .27, seg, go(pf + 'Low' + S1));
        const br = [p[0] - (p[1] - my) * 1.15, p[1] + .1, zM - R * .3]; pr.cyl(X([ln(.38), lerp(p[1], a[1], .38), zM]), X(br), R * .12, R * .1, 8, go(pf + 'Leg' + S1)); pr.cyl(X([ln(.3), lerp(p[1], a[1], .3), zM + .05]), X([p[0], p[1] + .15, zM + R * 1.8]), R * .1, R * .1, 8, go(pf + 'Leg' + S1));
        if (hi) { pr.box(X([ln(.55), my - .02, zM + R * .42]), .1, .07, R * .55, go(pf + 'Low' + S1)); pr.cyl(X([ln(.6), my, zM + R * .66]), X([ln(.8), lerp(my, a[1], .5), zM + R * .8]), .035, .035, 6, go(pf + 'Low' + S1)); pr.cyl(X([ln(.8), lerp(my, a[1], .5), zM + R * .8]), X([ln(1), a[1] + R * .2, zM + R * .25]), .035, .035, 6, go(pf + 'Low' + S1)); if (!pod) pr.cyl(X([ln(.2) + R * .3, p[1], zM - R * .25]), X([ln(1), a[1] + R * .3, zM - R * .3]), .018, .018, 5, go(pf + 'Leg' + S1, { col: C.dark })); }
      }
      if (g.ax.length > 1 && !low) { pr.cyl(X([a[0], a[1], zM + g.ax[0] - .1]), X([a[0], a[1], zM + g.ax[g.ax.length - 1] + .1]), R * .22, R * .22, seg, go(pf + 'Low' + S1)); }
      g.ax.forEach((dz, k) => { if (!low) pr.cyl(X([a[0] - g.sm, a[1], zM + dz]), X([a[0] + g.sm, a[1], zM + dz]), R * .15, R * .15, 8, go(pf + 'Low' + S1)); for (const s of [1, -1]) { wheel(X([a[0] + (low ? 0 : s * g.sm), a[1], zM + dz]), R, low ? g.sm * 2 + g.wm : g.wm, low ? B[pf + 'Leg' + S1] : B[pf + 'Wh' + k + S1], s); if (low) break; if (hi) pr.cyl(X([a[0] + s * g.sm * .35, a[1], zM + dz]), X([a[0] + s * (g.sm - g.wm * .3), a[1], zM + dz]), R * .42, R * .42, 12, go(pf + 'Low' + S1, { col: '#5b5f63', m: .5 })); } });
      if (!low && !pod) {
        // panel fixed to the leg
        const dq = [[p[0] + R * .5, p[1] + .05], [a[0] + R * .55, lerp(p[1], a[1], .62)]], wz = R * (g.ax.length > 1 ? 1.15 : g.wells === 'open' ? .5 : .85); for (const d of [1, -1]) pr.grid([[X([dq[0][0], dq[0][1], zM - wz]), X([dq[0][0], dq[0][1], zM + wz])], [X([dq[1][0], dq[1][1], zM - wz * .85]), X([dq[1][0], dq[1][1], zM + wz * .8])]], go(pf + 'Leg' + S1, { out: [d * sg, 0, 0], col: d > 0 ? '#c3c9ce' : '#8e9894' }));
        // wells and belly doors, laid on the wing–body fairing
        const z0 = g.dz ? zM + g.dz[0] : zM - (g.ax.length > 1 ? 2.35 : R * 1.15), z1 = g.dz ? zM + g.dz[1] : zM + (g.ax.length > 1 ? 2.15 : R * 1.15), n = 6, m = 4, sheet = (o, d) => { const Rr = []; for (let i = 0; i <= n; i++) { const r = []; for (let j = 0; j <= m; j++) { const q = fairing(lerp(z0, z1, i / n), PI - (g.da ? g.da[0] : .06) - j / m * (g.da ? g.da[1] : g.wells === 'open' ? .5 : .78), sg); q[1] -= o; r.push(q); } Rr.push(r); } return Rr; };
        if (pod) ; else if (g.wells === 'open') { // 737: round open wells; the wheels themselves close them
          const cz = zM, cx = rig.wheelIn = (() => p[0] - Math.hypot(p[1] - a[1], 0))(), n2 = 24, rr = R * 1.08, skin = (x, z) => { let a = PI / 2, b = PI; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (fairing(z, m, 1)[0] > x) a = m; else b = m; } return fairing(z, b, 1)[1]; }, row = (k, dy) => { const q = []; for (let j = 0; j <= n2; j++) { const e = j / n2 * TAU, xx = cx + Math.cos(e) * rr * k; const zz = cz + Math.sin(e) * rr * k; q.push([sg * xx, skin(Math.max(.03, xx), zz) - .012 + dy, zz]); } return q; }; G.dec.grid([row(1, 0), row(.78, 0), row(.55, 0), row(.28, 0), row(0, 0)], { out: [0, -1, 0], r: .9, uv: (i, j) => { const e = j / n2 * TAU, k = [.49, .38, .27, .14, 0][i]; return auv('well')(.5 + Math.cos(e) * k, .5 + Math.sin(e) * k); } }); }
        else { G.dec.grid(sheet(.012), { bone: B.wellM, out: [0, -1, 0], r: .9, uv: (i, j) => auv('well')(i / n, j / m) }); pr.grid(sheet(.03), { bone: B[pf + 'Door' + S1], out: [0, -1, 0], col: 'BELLY', r: .42 }); pr.grid(sheet(-.02), { bone: B[pf + 'Door' + S1], out: [0, 1, 0], col: '#8e9894', r: .7 }); if (sg > 0) lg.door = { p: fairing((z0 + z1) / 2, PI - (g.da ? g.da[0] : .06), 1) }; }
      }
    }
    // ------------------------------------------------ antennas, probes, tail bumper
    if (hi) {
      const blade = (s, th, h, c) => { const q = F.P(s, th, 1), n = F.nor(s, th, 1), d = .02, A = [], r = (k, zz, w) => { const e = add(q, n, k * h - .03); return [[e[0] - w, e[1], e[2] + zz], [e[0], e[1], e[2] + zz - .04], [e[0] + w, e[1], e[2] + zz], [e[0] + w * .4, e[1], e[2] + zz + c * (1 - .45 * k)], [e[0] - w, e[1], e[2] + zz]]; }; pr.grid([r(0, 0, d), r(1, c * .4, d * .6), r(1, c * .4, d * .6).map(() => add(add(q, n, h - .03), [0, 0, c * .7]))], { col: '#e8ebee' }); };
      const L = t.L, k = ac.span > 50 ? 1.35 : 1; blade(L * .2, 0, .34 * k, .4 * k); blade(L * .47, 0, .3 * k, .36 * k); blade(L * .3, PI, .32 * k, .38 * k); blade(L * .66, PI, .3 * k, .36 * k); blade(L * .12, PI, .2, .3);
      // satcom dome on the crown
      if (!t.noSat) { const s0 = L * .56, len = 2.6 * k, rows = []; for (let i = 0; i <= 10; i++) { const z = lerp(s0, s0 + len, i / 10), e = Math.pow(Math.sin(PI * i / 10), .6), r = []; for (let j = 0; j <= 8; j++) { const a = (j / 8 - .5) * PI; r.push([Math.sin(a) * .55 * k * e, F.at(z).t + t.yF - .04 + Math.cos(a) * .27 * k * e, z + t.nose]); } rows.push(r); } pr.grid(rows, { out: [0, 1, 0], col: 'BASE', r: .4 }); }
      for (const sg of [1, -1]) for (const [s, y] of t.pitot || [[type === 'b738' ? 1.45 : 2.1, -.25], [type === 'b738' ? 1.6 : 2.35, -.5]]) { const q = F.P(s, F.th(s, y), sg), n = F.nor(s, F.th(s, y), sg), e = add(q, n, .11); pr.cyl(q, e, .02, .015, 6, { col: C.metal, m: .8 }); pr.cyl(add(e, [0, 0, .04]), add(e, [0, 0, -.18]), .014, .008, 6, { col: C.metal, m: .9, r: .25 }); }
      { const p0 = t.panes[0], x1 = p0[1][1], yb = p0[0][2], yt = p0[3][2], on = (x, y, o) => { const s = F.sx(x, y), th = F.th(s, y); return [s, th, o]; }; // windscreen wipers, parked along the lower frame
        for (const sg of [1, -1]) { const A = on(x1 * .22, lerp(yb, yt, -.03), 0), M = on(x1 * .55, lerp(yb, yt, .16), 0), E = on(x1 * .86, lerp(yb, yt, .10), 0), N = on(x1 * .30, lerp(yb, yt, .13), 0), q = (c, o) => F.P(c[0], c[1], sg, o); pr.cyl(q(A, .01), q(M, .045), .014, .011, 5, { col: C.dark, r: .6 }); pr.cyl(q(N, .034), q(E, .034), .012, .012, 5, { col: '#0c0d0e', r: .7 }); } }
    }
    // ------------------------------------------------ decals on the skin (lod 0): crisp at any distance
    if (hi) decals(type, G.dec, liv);
    // passenger door L1: a slab that swings out, with a dark opening behind it
    if (hi) { const [s, w, h] = t.doors[0], y0 = t.sill, n = 6, uvD = auv('door1'), sl = (o, inv) => { const R = []; for (let i = 0; i <= 2; i++) { const r = [], ss = lerp(s - w / 2, s + w / 2, i / 2); for (let j = 0; j <= n; j++) r.push(F.P(ss, F.th(ss, lerp(y0 + h, y0, j / n)), -1, o)); R.push(r); } return R; }; rig.door = { p: F.P(s - w / 2, F.th(s, y0 + h / 2), -1), w }; pr.grid(sl(.014), { bone: B.door, out: [-1, 0, 0], uv: (i, j) => uvD(.09 + i / 2 * .82, .05 + j / n * .9), r: .3 }); pr.grid(sl(-.12), { bone: B.door, out: [1, 0, 0], col: '#c9cdd0', r: .7 }); const R = sl(.01); G.dec.grid(R, { bone: B.hole, out: [-1, 0, 0], col: (i, j) => ['#6b5a45', '#57493a', '#40372d', '#2e2822', '#221e1a', '#191613', '#14110f'][j], uv: () => WHITE }); }
    // ------------------------------------------------ rig data (right side; the left is mirrored in the pose code)
    const line = (rg, tt, h) => { const a = lineAt(rg[0], tt, h), b = lineAt(rg[1], tt, h); return { a, d: norm(sub(b, a)), c: (W.at(rg[0]).c + W.at(rg[1]).c) / 2, dc: [W.at(rg[0]).c, W.at(rg[1]).c] }; };
    const midH = (tt, x) => { const q = W.at(x); return (foilU(tt, q.tc) + foilL(tt, q.tc)) / 2; };
    rig.ln = { flapIn: t.flapIn && line(t.flapIn, t.tf + .03, midH(t.tf, t.flapIn[1])), flapOut: t.flapOut && line(t.flapOut, t.tf + .03, midH(t.tf, t.flapOut[0])), aftIn: t.flapIn && line(t.flapIn, t.tf + (1 - t.tf) * .63, .0), aftOut: t.flapOut && line(t.flapOut, t.tf + (1 - t.tf) * .63, .0), ail: line(t.ail, .765, midH(.765, t.ail[0])), flp: t.flaperon && line(t.flaperon, .765, midH(.765, t.flaperon[0])), slatIn: t.slatIn && line(t.slatIn, t.krueger ? .02 : .1, t.krueger ? -.03 : 0), slatOut: t.slatOut && line(t.slatOut, .1, 0), spIn: t.spIn && line([t.spIn[0][0], t.spIn[0][1]], t.tf - .015, foilU(t.tf, .115)), spOut: t.spOut && line([t.spOut[0][0], t.spOut[0][1]], t.tf - .015, foilU(t.tf, .108)), canIn: t.flapIn && line(t.flapIn, t.tf - .06, -.05), canOut: t.flapOut && line(t.flapOut, t.tf - .06, -.05) };
    { const s = t.stab, a = [s.x0, s.y0 + t.yF, s.z0 + t.nose + s.c0 * s.el], b = [s.x1, s.y1 + t.yF, s.z1 + t.nose + s.c1 * s.el]; rig.el = { a, d: norm(sub(b, a)) }; rig.stab = [0, s.y0 + t.yF, s.z0 + t.nose + s.c0 * .62]; const f = t.fin, c = [0, f.y0 + t.yF, f.z0 + t.nose + f.c0 * f.rud], e = [0, f.y1 + t.yF, f.z1 + t.nose + f.c1 * f.rud]; rig.rud = { a: c, d: norm(sub(e, c)) }; }
    rig.eng = t.prop ? { sl: 0 } : { sl: t.eng.L * .16 };
    { const e = engsOf(type), n = e.length; rig.engs = [...e.map((q, k) => [-1, n - 1 - k]), ...e.map((q, k) => [1, k])].map(([sg, k]) => ({ sg, x: sg * e[k].x, y: e[k].y, z: e[k].z0 + (t.prop ? 0 : t.eng.fz), ze: e[k].z0 + (t.prop ? t.eng.ex : t.eng.core[2]), fan: 'fan' + (k ? '2' : '') + LR(sg), slv: e[k].rev === 0 ? null : 'slv' + (k ? '2' : '') + LR(sg), fx: t.eng.mount === 'rear' ? 0 : 1 })); } rig.flexK = [W.root, W.half - W.root, t.wing.flex]; rig.tip = (e => [e.x, e.y, e.z + e.c * .7])(W.tips[W.tips.length - 1]); rig.finTop = [0, t.fin.y1 + t.yF, t.fin.z1 + t.nose];
    rig.W = W; rig.F = F; return { G, rig };
  }

  /** windows, doors, titles, cockpit glass, cheat line — drawn as thin patches that follow the fuselage */
  function decals(type, d, liv) {
    const t = T[type], F = fus(type), R = radOf(type), cv = curves(type), off = .012;
    const patch = (s0, s1, ya, yb, sg, n, m, uv, o = {}) => { const g = []; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), r = []; for (let j = 0; j <= m; j++) r.push(F.P(s, F.th(s, lerp(ya, yb, j / m)), sg, off)); g.push(r); } d.grid(g, Object.assign({ out: [sg, .01, 0], r: .3, uv: (i, j) => uv(sg < 0 ? i / n : 1 - i / n, j / m), nor: (i, j) => { const s = lerp(s0, s1, i / n); return F.nor(s, F.th(s, lerp(ya, yb, j / m)), sg); } }, o)); };
    for (const sg of [-1, 1]) {
      // coral line with a fine companion line, sweeping up in front of the fin
      const rib = (f, a, b, w0, w1, col, n) => { const g = []; for (let i = 0; i <= n; i++) { const k = i / n, s = lerp(a, b, k), y = f(s), w = lerp(w0, w1, sstep(.5, 1, k)) * Math.min(1, k * 9 + .05), sl = (f(s + .05) - f(s - .05)) / .1, l = Math.hypot(1, sl), th = q => F.th(s, y) + q, r = []; const h = F.at(s).h, e = w / 2 * l / Math.max(.35, Math.sqrt(Math.max(.04, 1 - Math.pow((y - F.at(s).m) / h, 2)))) / h; r.push(F.P(s, clamp(th(-e), 0, PI), sg, off), F.P(s, clamp(th(e), 0, PI), sg, off)); g.push(r); } d.grid(g, { out: [sg, .3, 0], col, r: .3 }); };
      if (!LIV[liv].stil) rib(cv.line, cv.s0, cv.s1, .1 * R / 2 + .03, .17 * R / 2 + .05, 'LINE', 90);
      // cabin windows
      const wn = t.win; for (const [a, b, wy] of [...wn.rows.map(q => [q[0], q[1], wn.y]), ...(t.win2 ? t.win2.rows.map(q => [q[0], q[1], t.win2.y]) : [])]) { const cnt = Math.floor((b - a) / wn.p), w16 = 16; for (let k = 0; k < cnt; k += w16) { const m = Math.min(w16, cnt - k), s0 = a + k * wn.p, s1 = s0 + m * wn.p; patch(s0, s1, wy + .32, wy - .32, sg, Math.max(2, m >> 2), 4, (u, q) => auv('win')((sg < 0 ? u : 1 - u) * m / 16, q), { em: emOff('win') }); } }
      // doors, exits, cargo doors
      t.doors.forEach(([s, w, h], i) => { patch(s - w / 2 - w * .11, s + w / 2 + w * .11, t.sill + h * 1.055, t.sill - h * .055, sg, 2, 6, auv('door'), { em: emOff('door') }); });
      for (const [s, w, h, y] of t.doorsU || []) patch(s - w / 2 - w * .11, s + w / 2 + w * .11, y + h * 1.055, y - h * .055, sg, 2, 6, auv('door'), { em: emOff('door') });
      if (t.side && sg < 0) { const [s, w, h, y] = t.side; patch(s - w / 2, s + w / 2, y + h, y, sg, 4, 8, auv('cargo')); }
      for (const [s, w, h] of t.exits) patch(s - w / 2, s + w / 2, t.win.y + h * .52, t.win.y - h * .48, sg, 1, 3, auv('exit'));
      if (sg > 0) for (const [s, w, h] of t.cargo) { const y = t.cargoY !== undefined ? t.cargoY : -.28 * R - h * .1 - (t.R > 4 ? .55 : 0); patch(s - w / 2, s + w / 2, y, y - h, sg, 2, 4, auv('cargo')); }
      // titles and registration
      const [ts, tl, th, ty] = t.title; patch(ts, ts + tl, ty + th * .5, ty - th * .5 + .02, sg, 24, 4, auv('title')); const [rs, rl, ry] = t.reg; patch(rs, rs + rl, ry + rl * .09, ry - rl * .09, sg, 8, 2, auv('reg'));
      { const [s, w, h] = t.doors[0], lw = t.L > 50 ? 1.7 : 1.15; const y = t.logoY !== undefined ? t.logoY : -.08 * R + .05; if (t.prop) patch(5.0, 6.15, -.02, -.35, sg, 3, 1, auv('logo')); else patch(s + w * .5 + .32, s + w * .5 + .32 + lw, y, y - lw * .29, sg, 3, 1, auv('logo')); }
      // cockpit
      const quad = (c, n, m, uv, o) => { const q = c.map(F.corner), g = []; for (let i = 0; i <= n; i++) { const r = [], a = i / n; for (let j = 0; j <= m; j++) { const b = j / m, lo = [lerp(q[0][0], q[1][0], a), lerp(q[0][1], q[1][1], a)], hi = [lerp(q[3][0], q[2][0], a), lerp(q[3][1], q[2][1], a)]; r.push([lerp(hi[0], lo[0], b), lerp(hi[1], lo[1], b)]); } g.push(r); } d.grid(g.map(r => r.map(e => F.P(e[0], e[1], sg, off + .003))), Object.assign({ out: [sg * .6, .4, -.6], r: .06, m: .0, uv: (i, j) => uv(i / n, j / m), nor: (i, j) => F.nor(g[i][j][0], g[i][j][1], sg) }, o)); };
      if (t.mask) { const n = 28, m = 6, L0 = t.mask.map(q => F.corner(q[0])), L1 = t.mask.map(q => F.corner(q[1])), X = t.mask.map((q, i) => i), sp = (A, k) => pchip(X, A.map(q => q[k])), f = [sp(L0, 0), sp(L0, 1), sp(L1, 0), sp(L1, 1)], g = []; for (let i = 0; i <= n; i++) { const x = i / n * (X.length - 1), r = []; for (let j = 0; j <= m; j++) r.push([lerp(f[2](x), f[0](x), j / m), lerp(f[3](x), f[1](x), j / m)]); g.push(r); } d.grid(g.map(r => r.map(e => F.P(e[0], e[1], sg, off))), { out: [sg * .6, .4, -.6], col: '#0c0d0f', r: .16, nor: (i, j) => F.nor(g[i][j][0], Math.max(.001, g[i][j][1]), sg) }); }
      t.panes.forEach((p, i) => quad(p, 5, 4, auv(t.paneCut && i === 2 ? 'cut' : 'pane'), { em: emOff(t.paneCut && i === 2 ? 'cut' : 'pane') }));
    }
  }

  // ================================================================ painting
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rrect = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const FONT = '"Saira", "Segoe UI", "Helvetica Neue", Arial, "Liberation Sans", sans-serif';
  function emblem(x, k, cx, cy, r, L) {
    x.save(); x.translate(cx, cy); x.fillStyle = L.acc;
    if (k === 'moon') { const g = x.createRadialGradient(-r * .5, -r * .2, r * .1, 0, 0, r * 1.05); g.addColorStop(0, '#fff6d6'); g.addColorStop(1, L.acc); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, .62, TAU - .95, false); const a1 = TAU - .95, a0 = .62, p1 = [Math.cos(a1) * r, Math.sin(a1) * r], p0 = [Math.cos(a0) * r, Math.sin(a0) * r]; const c2 = [r * .36, -r * .115], r2 = Math.hypot(p1[0] - c2[0], p1[1] - c2[1]); x.arc(c2[0], c2[1], r2, Math.atan2(p1[1] - c2[1], p1[0] - c2[0]), Math.atan2(p0[1] - c2[1], p0[0] - c2[0]), true); x.closePath(); x.fill(); }
    else if (k === 'star') { x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - PI / 2, q = i % 2 ? r * .2 : i % 4 ? r * .55 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); }
    else if (k === 'wave') { x.lineWidth = r * .2; x.lineCap = 'round'; x.strokeStyle = L.acc; for (let i = -1; i < 2; i++) { x.beginPath(); for (let j = 0; j <= 30; j++) { const u = j / 30 * 2 - 1; x.lineTo(u * r, i * r * .48 + Math.sin(u * 5) * r * .16); } x.stroke(); } }
    else if (k === 'wind') { for (let i = 0; i < 3; i++) { x.save(); x.rotate(i / 3 * TAU - .3); x.beginPath(); x.moveTo(r * .10, -r * .04); x.bezierCurveTo(r * .25, -r * .75, r * .75, -r * .95, r * 1.0, -r * .42); x.bezierCurveTo(r * .74, -r * .62, r * .48, -r * .42, r * .10, -r * .04); x.fill(); x.restore(); } x.beginPath(); x.arc(0, 0, r * .13, 0, TAU); x.fill(); }
    else if (k === 'peak') { x.beginPath(); x.moveTo(-r, r * .6); x.lineTo(-r * .3, -r * .75); x.lineTo(r * .02, -r * .12); x.lineTo(r * .3, -r * .5); x.lineTo(r, r * .6); x.closePath(); x.fill(); x.fillStyle = L.tail; x.beginPath(); x.moveTo(-r * .46, -r * .2); x.lineTo(-r * .3, 0); x.lineTo(-r * .2, -r * .15); x.lineTo(-r * .02, r * .08); x.lineTo(-r * .08, -r * .02); x.lineTo(-r * .3, -r * .45); x.closePath(); x.fill(); }
    else if (k === 'rings') { x.strokeStyle = L.acc; for (const [q, w] of [[.92, .1], [.66, .14], [.36, .18]]) { x.lineWidth = r * w; x.beginPath(); x.arc(0, 0, r * q, 0, TAU); x.stroke(); } }
    else if (k === 'dia') { x.strokeStyle = L.acc; x.lineWidth = r * .09; for (let i = 0; i < 2; i++) { x.save(); x.rotate(PI / 4 * i); x.strokeRect(-r * .66, -r * .66, r * 1.32, r * 1.32); x.restore(); } x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = i % 2 ? r * .24 : r * .46; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); }
    else if (k === 'leaf') { x.rotate(-.5); x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(-r * .1, -r * .95, r, 0); x.quadraticCurveTo(-r * .1, r * .95, -r, 0); x.fill(); x.strokeStyle = L.tail; x.lineWidth = r * .08; x.beginPath(); x.moveTo(-r, 0); x.lineTo(r * .7, 0); for (const q of [-.35, .05, .4]) { x.moveTo(q * r, 0); x.lineTo((q + .3) * r, -r * .3); x.moveTo(q * r, 0); x.lineTo((q + .3) * r, r * .3); } x.stroke(); }
    else if (k === 'arrow') { for (const q of [-.55, .15]) { x.beginPath(); x.moveTo(r * (q + .1), -r * .8); x.lineTo(r * (q + .45), -r * .8); x.lineTo(r * (q + .85), 0); x.lineTo(r * (q + .45), r * .8); x.lineTo(r * (q + .1), r * .8); x.lineTo(r * (q + .5), 0); x.closePath(); x.fill(); } }
    else if (k === 'box') { x.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + PI / 6; x.lineTo(Math.cos(a) * r * .92, Math.sin(a) * r * .92); } x.closePath(); x.fill(); x.strokeStyle = L.tail; x.lineWidth = r * .1; x.beginPath(); for (const a of [PI / 2, -PI / 6, -PI * 5 / 6]) { x.moveTo(0, 0); x.lineTo(Math.cos(a) * r * .92, Math.sin(a) * r * .92); } x.stroke(); }
    else { x.beginPath(); x.arc(0, r * .2, r * .5, 0, TAU); x.fill(); x.lineWidth = r * .09; x.strokeStyle = L.acc; for (let i = 0; i < 13; i++) { const a = PI + i / 12 * PI; x.beginPath(); x.moveTo(Math.cos(a) * r * .65, r * .2 + Math.sin(a) * r * .65); x.lineTo(Math.cos(a) * r, r * .2 + Math.sin(a) * r); x.stroke(); } }
    x.restore();
  }
  /** fuselage paint. Canvas x = nose→tail, y = around the body: keel, left side, crown, right side, keel. far = also paint windows, doors, titles */
  function paintFus(type, L, W, H, far) {
    const t = T[type], F = fus(type), c = canvas(W, H), x = c.getContext('2d'), R = radOf(type), cv = curves(type), X = s => s / t.L * W, Y = (sg, s, y) => { const th = F.th(s, y); return (sg < 0 ? (PI - th) : (PI + th)) / TAU * H; };
    x.fillStyle = L.base; x.fillRect(0, 0, W, H);
    // pale grey belly with a soft edge
    for (const sg of [-1, 1]) { x.fillStyle = L.belly; x.beginPath(); x.moveTo(0, sg < 0 ? 0 : H); for (let i = 0; i <= 80; i++) { const s = i / 80 * t.L, q = F.at(s); x.lineTo(X(s), Y(sg, s, Math.min(q.m - q.h * .12, -.72 * R))); } x.lineTo(W, sg < 0 ? 0 : H); x.closePath(); x.fill(); }
    // dark tail swoosh: between the line and its lower companion, then everything behind
    if (!L.stil) for (const sg of [-1, 1]) { x.fillStyle = L.tail; x.beginPath(); for (let i = 0; i <= 60; i++) { const s = lerp(cv.l0, cv.s1, i / 60); x.lineTo(X(s), Y(sg, s, cv.line(s))); } x.lineTo(X(cv.s1), H / 2); x.lineTo(W, H / 2); x.lineTo(W, sg < 0 ? 0 : H); x.lineTo(X(cv.l1), sg < 0 ? 0 : H); for (let i = 60; i >= 0; i--) { const s = lerp(cv.l0, cv.l1, i / 60); x.lineTo(X(s), Y(sg, s, cv.low(s))); } x.closePath(); x.fill(); }
    // area below a curve y(s) from station s0 to the tail, on both sides
    const under = (f, s0, col) => { for (const sg of [-1, 1]) { x.fillStyle = col; x.beginPath(); x.moveTo(X(s0), sg < 0 ? 0 : H); for (let i = 0; i <= 90; i++) { const s = lerp(s0, t.L, i / 90); x.lineTo(X(s), Y(sg, s, f(s))); } x.lineTo(W, sg < 0 ? 0 : H); x.closePath(); x.fill(); } }, band = (f, w, s0, s1, col) => { for (const sg of [-1, 1]) { x.fillStyle = col; x.beginPath(); for (let i = 0; i <= 80; i++) { const s = lerp(s0, s1, i / 80); x.lineTo(X(s), Y(sg, s, f(s) + w / 2)); } for (let i = 80; i >= 0; i--) { const s = lerp(s0, s1, i / 80); x.lineTo(X(s), Y(sg, s, f(s) - w / 2)); } x.closePath(); x.fill(); } };
    if (L.stil === 'alt') { const f = pchip([0, .05, .2, .5, .68, .8, .9, 1].map(q => q * t.L), [-.62, -.60, -.52, -.42, .02, .62, 1.3, 1.4].map(q => q * R)); under(s => f(s) + .11 * R, 0, L.line); under(f, 0, L.tail); }
    if (L.stil === 'serit') { const y0 = t.win.y, f = s => y0 - .22 * R - sstep(.03 * t.L, 0, s) * .4 * R; band(s => f(s) + .0, .17 * R, .4, t.L * .97, L.tail); band(s => f(s) - .20 * R, .13 * R, .8, t.L * .97, L.line2 || L.line); band(s => f(s) - .35 * R, .09 * R, 1.2, t.L * .97, L.line); }
    if (L.stil === 'capraz') { const f = (s, d) => (s - (d + .70) * t.L) / (.09 * t.L) * 2 * R - R; for (const [d, c] of [[-.045, L.line], [-.028, L.base], [-.012, L.tail]]) under(s => clamp(f(s, d), -1.3 * R, 1.6 * R), t.L * .6, c); if (L.cargo) band(() => -.55 * R, .06 * R, 1, t.L * .68, L.line); }
    // skin joints and rivet shading, very faint
    if (!far) { x.strokeStyle = 'rgba(20,30,45,.13)'; x.lineWidth = 1; for (let s = 2.6; s < t.L * .97; s += t.L / 21) { x.beginPath(); x.moveTo(X(s) + .5, 0); x.lineTo(X(s) + .5, H); x.stroke(); } for (const k of [.13, .235, .335, .43, .57, .665, .765, .87]) { x.beginPath(); x.moveTo(X(t.L * .07), k * H); x.lineTo(X(t.L * .9), k * H); x.stroke(); }
      const r = rng(7); for (let i = 0; i < 260; i++) { const a = r() * W, b = (r() < .5 ? r() * .14 : 1 - r() * .14) * H, l = 20 + r() * 90; x.strokeStyle = 'rgba(60,55,45,' + (.015 + r() * .035) + ')'; x.lineWidth = .7 + r() * 2; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b + (r() - .5) * 2); x.stroke(); }
      // radome joint
      x.strokeStyle = 'rgba(20,30,45,.3)'; x.lineWidth = 1.4; const rs = type === 'b738' || type === 'a20n' ? 1.15 : 1.9; x.beginPath(); x.moveTo(X(rs), 0); x.lineTo(X(rs), H); x.stroke(); }
    if (far) for (const sg of [-1, 1]) {
      if (!L.stil) { x.strokeStyle = L.line; x.lineWidth = Math.max(1.4, .1 * R / t.L * W); x.beginPath(); for (let i = 0; i <= 90; i++) { const s = lerp(cv.s0, cv.s1, i / 90); x.lineTo(X(s), Y(sg, s, cv.line(s))); } x.stroke(); }
      const box = (s0, s1, ya, yb, fn) => { const a = X(s0), b = X(s1), m = (s0 + s1) / 2, p = Y(sg, m, ya), q = Y(sg, m, yb); x.save(); if (sg < 0) x.transform((b - a), 0, 0, q - p, a, p); else x.transform(-(b - a), 0, 0, q - p, b, p); fn(); x.restore(); };  // unit square, u reading direction, v down
      x.fillStyle = 'rgba(42,51,61,.8)'; for (const w of [t.win, t.win2]) if (w) for (const [a, b] of w.rows) for (let s = a + t.win.p / 2; s < b; s += t.win.p) box(s - .15, s + .15, w.y + .2, w.y - .2, () => { x.clearRect(0, 0, 1, 1); x.fillRect(0, 0, 1, 1); });
      for (const [s, w, h, y = t.sill] of [...t.doors, ...(t.doorsU || []), ...(t.side && sg < 0 ? [t.side] : [])]) box(s - w / 2, s + w / 2, y + h, y, () => { x.strokeStyle = 'rgba(40,50,60,.6)'; x.lineWidth = .09; x.strokeRect(0, 0, 1, 1); });
      const [ts, tl, th, ty] = t.title; box(ts, ts + tl, ty + th * .5, ty - th * .5, () => { x.scale(1 / 2048, 1 / 256); title(x, L, 2048, 256); }); const [rs, rl, ry] = t.reg;
      box(rs, rs + rl, ry + rl * .13, ry - rl * .13, () => { x.scale(1 / 512, 1 / 128); x.fillStyle = L.txt; x.font = '600 100px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L.reg, 256, 66, 500); });
      const pane = (c, col, g) => { x.fillStyle = col; x.strokeStyle = col; x.lineWidth = g; x.beginPath(); for (const e of c) { const q = F.corner(e); x.lineTo(X(q[0]), (sg < 0 ? PI - q[1] : PI + q[1]) / TAU * H); } x.closePath(); x.fill(); x.stroke(); };
      if (t.mask) pane(t.mask.map(q => q[0]).concat(t.mask.map(q => q[1]).reverse()), '#0c0d0f', 1); for (const p of t.panes) pane(p, '#1c242c', .5);
    }
    return c;
  }
  function title(x, L, W, H) { x.textAlign = 'left'; x.textBaseline = 'alphabetic'; let n = 210; x.font = L.font + ' ' + n + 'px ' + FONT; const w = x.measureText(L.name).width, k = Math.min((W - 40) / w, 1.6); x.save(); x.translate(16, H * .76); x.scale(k, Math.min(k, 1)); x.fillStyle = L.txt; x.fillText(L.name, 0, 0); x.restore(); }
  function paintAtlas(type, L, size, rig, far) {
    const t = T[type], c = canvas(size, size), x = c.getContext('2d'), k = size / 2048, at = (n, f) => { const [a, b, w, h] = AT[n]; x.save(); x.scale(k, k); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); f(w, h); x.restore(); }, wash = (w, h, col) => { x.globalAlpha = .012; x.fillStyle = col; x.fillRect(0, 0, w, h); x.globalAlpha = 1; };
    x.clearRect(0, 0, size, size);
    at('fin', (w, h) => {
      const finR = finBox(t), zr = finR.z, yr = finR.y, Z = z => (z - zr[0]) / (zr[1] - zr[0]) * w, Yy = y => (1 - (y - yr[0]) / (yr[1] - yr[0])) * h, f = t.fin, le = k => Z(lerp(f.z0, f.z1, k) + t.nose), te = k => Z(lerp(f.z0 + f.c0, f.z1 + f.c1, k) + t.nose), Yk = k => Yy(lerp(f.y0, f.y1, k) + t.yF);
      const g = x.createLinearGradient(0, 0, w * .2, h); g.addColorStop(0, L.tail); g.addColorStop(1, L.tail); x.fillStyle = g; x.fillRect(0, 0, w, h);
      if (L.emblem === 'moon') { x.fillStyle = 'rgba(255,233,168,.85)'; const r = rng(5); for (const [a, b, s] of [[.30, .80, 7], [.62, .84, 5], [.80, .72, 6], [.74, .93, 4]]) { const px = lerp(le(b), te(b), a), py = Yk(b); x.save(); x.translate(px, py); x.scale(h / w * .9 * (w / h) * (zr[1] - zr[0] > 0 ? (yr[1] - yr[0]) / (zr[1] - zr[0]) : 1), 1); x.beginPath(); for (let i = 0; i < 8; i++) { const e = i / 8 * TAU, q = i % 2 ? s * .55 : s * 2.4; x.lineTo(Math.cos(e) * q, Math.sin(e) * q); } x.fill(); x.restore(); } }
      const mk = .43, mx = lerp(le(mk), te(mk), .54), my = Yk(mk), mm = h / (yr[1] - yr[0]), asp = (w / (zr[1] - zr[0])) / mm, rr = (f.y1 - f.y0) * .245 * mm; x.save(); x.translate(mx, my); x.scale(asp, 1); if (L.emblem === 'moon') x.rotate(-.3); emblem(x, L.emblem, 0, 0, rr, L); x.restore();
      // coral sweep along the foot of the fin
      if (L.stil === 'capraz') { x.fillStyle = L.line; x.beginPath(); x.moveTo(le(.72), Yk(.72)); x.lineTo(te(.86) + 9, Yk(.86)); x.lineTo(te(.92) + 9, Yk(.92)); x.lineTo(le(.78), Yk(.78)); x.fill(); } if (L.stil === 'serit') for (const [q, c] of [[.03, L.line2], [.09, L.line]]) { x.fillStyle = c; x.fillRect(0, Yk(q + .045), w, Yk(q) - Yk(q + .045)); }
      if (!L.stil) { x.strokeStyle = L.line; x.lineWidth = h * .022; x.beginPath(); x.moveTo(le(.0) - w * .1, Yk(.02)); x.bezierCurveTo(lerp(le(.05), te(.05), .4), Yk(.05), lerp(le(.12), te(.12), .7), Yk(.10), te(.2) + w * .05, Yk(.22)); x.stroke(); }
      if (!far) { x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 3; x.beginPath(); x.moveTo(lerp(le(0), te(0), f.rud), Yk(0)); x.lineTo(lerp(le(1), te(1), f.rud), Yk(1)); x.stroke(); for (const q of [.36, .68]) { x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.moveTo(le(q), Yk(q)); x.lineTo(te(q), Yk(q)); x.stroke(); }
        x.lineWidth = w * .013; x.strokeStyle = '#c3c9ce'; x.beginPath(); x.moveTo(le(.2), Yk(.2)); x.lineTo(le(1), Yk(1)); x.stroke(); }
    });
    at('white', (w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); });
    at('stab', (w, h) => { x.fillStyle = C.wing; x.fillRect(0, 0, w, h); x.fillStyle = '#d5d9dd'; x.fillRect(0, 0, w, h * .045); x.strokeStyle = 'rgba(30,40,50,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, h * .7); x.lineTo(w, h * .7); x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(30,40,50,.18)'; for (const q of [.12, .4]) { x.beginPath(); x.moveTo(0, h * q); x.lineTo(w, h * q); x.stroke(); } for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(i / 9 * w, 0); x.lineTo(i / 9 * w, h * .7); x.stroke(); } });
    if (t.prop) at('disc', (w, h) => { // propeller at speed: almost clear, six soft ghosts of the blades, a pale ring where the white tips run
      x.translate(w / 2, h / 2); const R = w / 2, g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(52,56,62,.5)'); g.addColorStop(.25, 'rgba(52,56,62,.34)'); g.addColorStop(.6, 'rgba(58,62,68,.22)'); g.addColorStop(.91, 'rgba(60,64,70,.13)'); g.addColorStop(.93, 'rgba(226,222,206,.30)'); g.addColorStop(.985, 'rgba(226,222,206,.26)'); g.addColorStop(1, 'rgba(226,222,206,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
      for (let b = 0; b < 6; b++) for (let i = 0; i < 26; i++) { const a = b / 6 * TAU + i * .018, k = Math.sin(PI * i / 25) * .035; x.fillStyle = 'rgba(40,44,50,' + k.toFixed(3) + ')'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R * .92, a, a + .09); x.fill(); } });
    if (far) return c;
    at('title', (w, h) => { wash(w, h, L.txt); title(x, L, w, h); });
    at('reg', (w, h) => { wash(w, h, L.txt); x.fillStyle = L.txt; x.font = '600 88px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L.reg, w / 2, h / 2 + 4, w - 60); });
    at('logo', (w, h) => { wash(w, h, L.txt); x.fillStyle = L.txt; x.beginPath(); x.arc(52, 56, 46, 0, TAU); x.fill(); emblem(x, L.emblem, 52, 56, 32, L); x.fillStyle = L.txt; x.font = '700 46px ' + FONT; x.textBaseline = 'middle'; x.fillText(L.reg.replace('TC-', '').slice(0, 5), 112, 40); x.font = '500 28px ' + FONT; x.fillText(AX(type).kisa, 113, 80); });
    at('rim', (w, h) => { x.fillStyle = '#d9dde0'; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2); const c = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); }; c(54, '#c3c8cc'); c(49, '#eef0f2'); c(46, '#a9afb4'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; x.save(); x.rotate(a); x.fillStyle = '#23272a'; x.beginPath(); x.ellipse(0, -35, 6.2, 7.4, 0, 0, TAU); x.fill(); x.fillStyle = '#6f767b'; x.beginPath(); x.arc(13, -26, 2.2, 0, TAU); x.fill(); x.restore(); } c(20, '#8b9297'); c(17, '#dfe3e5'); c(8, '#5d6469'); });
    at('cowl', (w, h) => { const c = L.engine === L.base || !/^#[0-6]/.test(L.engine) ? L.tail : L.acc; wash(w, h, c); emblem(x, L.emblem, w / 2, h / 2, w * .42, Object.assign({}, L, { acc: c, tail: L.engine })); });
    // cabin windows: 16 to a strip; shades drawn at random. The row below is the same strip lit from inside.
    const r = rng(11), sh = Array.from({ length: 16 }, () => r() < .22 ? .35 + r() * .55 : 0), lit = Array.from({ length: 16 }, () => r() < .2 ? .25 : .6 + r() * .4), pw = 128 / t.win.p;
    at('win', (w, h) => { wash(w, h, '#8f969c'); for (let i = 0; i < 16; i++) { const cx = 64 + i * 128, ww = t.win.w * pw, hh = t.win.h / .64 * h, y0 = (h - hh) / 2; x.fillStyle = 'rgba(120,130,140,.55)'; rrect(x, cx - ww / 2 - 7, y0 - 5, ww + 14, hh + 10, ww * .5); x.fill(); x.fillStyle = '#e7eaec'; rrect(x, cx - ww / 2 - 4, y0 - 3, ww + 8, hh + 6, ww * .48); x.fill(); x.save(); rrect(x, cx - ww / 2, y0, ww, hh, ww * .42); x.clip(); const g = x.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#0d1318'); g.addColorStop(1, '#2b3742'); x.fillStyle = g; x.fillRect(cx - ww, y0, ww * 2, hh); x.fillStyle = '#c9cdd0'; x.fillRect(cx - ww, y0, ww * 2, hh * sh[i]); x.restore(); } });
    at('winE', (w, h) => { for (let i = 0; i < 16; i++) { const cx = 64 + i * 128, ww = t.win.w * pw, hh = t.win.h / .64 * h, y0 = (h - hh) / 2; x.save(); rrect(x, cx - ww / 2, y0, ww, hh, ww * .42); x.clip(); const g = x.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#ffe9c0'); g.addColorStop(1, '#ffc77d'); x.globalAlpha = lit[i]; x.fillStyle = g; x.fillRect(cx - ww, y0, ww * 2, hh); x.globalAlpha = 1; x.fillStyle = '#3a2a18'; x.fillRect(cx - ww, y0, ww * 2, hh * sh[i]); x.restore(); } });
    // passenger door (used on the skin and on the swinging slab)
    for (const dn of ['door', 'door1']) at(dn, (w, h) => { x.fillStyle = t.prop && !L.cargo && !L.stil ? L.tail : L.base; const a = w * .09, b = h * .05, dw = w * .82, dh = h * .9; if (dn === 'door1') x.fillRect(0, 0, w, h); else { wash(w, h, '#8a9197'); x.strokeStyle = 'rgba(160,168,175,.55)'; x.lineWidth = 9; rrect(x, a, b, dw, dh, 40); x.stroke(); } x.strokeStyle = 'rgba(25,32,40,.85)'; x.lineWidth = 3.5; rrect(x, a + 2, b + 2, dw - 4, dh - 4, 38); x.stroke();
      const wy = (t.sill + t.doors[0][2] * 1.055 - t.win.y) / (t.doors[0][2] * 1.11) * h; x.fillStyle = '#d8dcdf'; x.beginPath(); x.ellipse(w / 2, wy, 27, 36, 0, 0, TAU); x.fill(); x.fillStyle = '#141b21'; x.beginPath(); x.ellipse(w / 2, wy, 20, 29, 0, 0, TAU); x.fill(); x.fillStyle = '#9aa1a7'; rrect(x, w * .36, wy + 66, w * .3, 20, 8); x.fill(); x.fillStyle = '#4a5157'; rrect(x, w * .39, wy + 71, w * .24, 9, 4); x.fill(); x.fillStyle = L.line; x.fillRect(w * .2, h * .945 - 16, w * .6, 4); });
    at('doorE', (w, h) => { const wy = (t.sill + t.doors[0][2] * 1.055 - t.win.y) / (t.doors[0][2] * 1.11) * h; x.fillStyle = '#c99a5c'; x.beginPath(); x.ellipse(w / 2, wy, 19, 28, 0, 0, TAU); x.fill(); });
    at('exit', (w, h) => { x.strokeStyle = 'rgba(25,32,40,.7)'; x.lineWidth = 5; rrect(x, 8, 8, w - 16, h - 16, 46); x.stroke(); x.fillStyle = 'rgba(180,50,40,.85)'; x.fillRect(w * .36, 24, w * .28, 9); });
    at('cargo', (w, h) => { x.strokeStyle = 'rgba(25,32,40,.75)'; x.lineWidth = 5; rrect(x, 8, 8, w - 16, h - 16, 26); x.stroke(); x.lineWidth = 2; x.beginPath(); x.moveTo(12, 30); x.lineTo(w - 12, 30); x.stroke(); x.fillStyle = 'rgba(90,98,105,.9)'; rrect(x, w * .46, h * .78, w * .08, h * .07, 5); x.fill(); });
    const glass = (n, cut) => { at(n, (w, h) => { const sh = d => { x.beginPath(); const q = w * .1; x.moveTo(d + q, d); x.lineTo(w - d - q, d); x.quadraticCurveTo(w - d, d, w - d, d + q); if (cut) { x.lineTo(w - d, h * .3); x.lineTo(w * .82 - d, h - d); } else { x.lineTo(w - d, h - d - q); x.quadraticCurveTo(w - d, h - d, w - d - q, h - d); } x.lineTo(d + q, h - d); x.quadraticCurveTo(d, h - d, d, h - d - q); x.lineTo(d, d + q); x.quadraticCurveTo(d, d, d + q, d); x.closePath(); }; wash(w, h, '#3b4148'); x.fillStyle = '#555c63'; sh(0); x.fill(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a0e12'); g.addColorStop(.6, '#16202a'); g.addColorStop(1, '#222d37'); x.fillStyle = g; sh(w * .055); x.fill(); }); at(n + 'E', (w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1418'); g.addColorStop(1, '#5a4c33'); x.fillStyle = g; x.fillRect(w * .07, h * .07, w * (cut ? .7 : .86), h * .86); }); };
    glass('pane'); glass('cut', true);
    at('well', (w, h) => { x.fillStyle = '#1b1f1e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#39413c'; x.lineWidth = 7; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * w / 6, 0); x.lineTo(i * w / 6, h); x.stroke(); } x.lineWidth = 4; x.strokeStyle = '#565f57'; for (const q of [.2, .28, .7, .77]) { x.beginPath(); x.moveTo(0, q * h); x.lineTo(w, q * h); x.stroke(); } const g = x.createRadialGradient(w / 2, h / 2, w * .1, w / 2, h / 2, w * .7); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    at('spin', (w, h) => { x.fillStyle = type === 'b738' ? '#2a2e33' : '#24282d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2f4f5'; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60, a = q * 4.4, rr = 8 + q * w * .37; x.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } x.lineWidth = 17; x.stroke(); });
    at('grille', (w, h) => { x.fillStyle = '#23272a'; x.fillRect(0, 0, w, h); x.fillStyle = '#878e93'; for (let i = 0; i < 8; i++) x.fillRect(i * w / 8, 0, 5, h); for (let j = 0; j < 8; j++) x.fillRect(0, j * h / 8, w, 3); });
    if (!t.prop) at('disc', (w, h) => { x.translate(w / 2, h / 2); for (let i = 0; i < 220; i++) { const a = i / 220 * TAU, q = .32 + .22 * Math.sin(i * 1.7) * Math.sin(i * .37); x.strokeStyle = 'rgba(' + [70, 78, 86].map(e => Math.round(e + 50 * q)) + ',' + (.55 + .3 * q) + ')'; x.lineWidth = 9; x.beginPath(); x.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); x.lineTo(Math.cos(a + .25) * w / 2, Math.sin(a + .25) * w / 2); x.stroke(); } });
    // silhouette for the soft ground shadow
    at('shadow', (w, h) => { const Wg = wingOf(type), sc = w * .84 / Math.max(AX(type).span, t.L), F = fus(type), px = X => w / 2 + X * sc, pz = z => h / 2 + (z - (t.nose + t.L / 2)) * sc; x.filter = 'blur(5px)'; x.fillStyle = 'rgba(8,10,14,.9)'; x.beginPath(); for (const sg of [-1, 1]) for (let i = 0; i <= 40; i++) { const s = (sg < 0 ? i : 40 - i) / 40 * t.L; x.lineTo(px(sg * F.at(s).w), pz(s + t.nose)); } x.fill();
      for (const sg of [-1, 1]) { const pts = [...t.wing.st, ...t.wing.tip]; x.beginPath(); pts.forEach(q => x.lineTo(px(sg * q[0]), pz(q[1]))); pts.slice().reverse().forEach(q => x.lineTo(px(sg * q[0]), pz(q[1] + q[2]))); x.fill(); const s = t.stab; x.beginPath(); x.lineTo(px(sg * s.x0), pz(s.z0 + t.nose)); x.lineTo(px(sg * s.x1), pz(s.z1 + t.nose)); x.lineTo(px(sg * s.x1), pz(s.z1 + s.c1 + t.nose)); x.lineTo(px(sg * s.x0), pz(s.z0 + s.c0 + t.nose)); x.fill(); const E = t.eng, r = t.prop ? .5 : E.rm, l = t.prop ? 6 : E.core[2]; for (const q of engsOf(type)) x.fillRect(px(sg * q.x) - r * sc, pz(q.z0), 2 * r * sc, l * sc); } });
    at('glow', (w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,250,235,.9)'); g.addColorStop(.4, 'rgba(255,245,220,.35)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    return c;
  }
  /** wing paint, one half span: top half = upper surface, bottom half = lower surface; x = span, y = chord */
  function paintWing(type, L, W, H) {
    const t = T[type], c = canvas(W, H), x = c.getContext('2d'), Wg = wingOf(type), X = q => q / Wg.half * W, up = q => q * .498 * H, dn = q => H * .5 + q * .498 * H, r = rng(3);
    x.fillStyle = C.wing; x.fillRect(0, 0, W, H / 2); x.fillStyle = '#bdc4ca'; x.fillRect(0, H / 2, W, H / 2);
    const ln = (y, a, b, ca, w = 1) => { x.strokeStyle = 'rgba(25,35,45,' + ca + ')'; x.lineWidth = w; x.beginPath(); x.moveTo(X(a), y); x.lineTo(X(b), y); x.stroke(); }, vl = (a, y0, y1, ca, w = 1) => { x.strokeStyle = 'rgba(25,35,45,' + ca + ')'; x.lineWidth = w; x.beginPath(); x.moveTo(X(a), y0); x.lineTo(X(a), y1); x.stroke(); };
    // wing box panel in a slightly different grey, darker flap and spoiler bays
    x.fillStyle = 'rgba(140,150,158,.30)'; x.fillRect(X(Wg.root), up(.16), X(Wg.end) - X(Wg.root), up(t.tf - .16) - 0);
    // skin panels: every sheet a slightly different grey, seams with a light edge and rows of fasteners
    const m = W / Wg.half, xe = X(Wg.end), ys = [.15, .30, .47, t.tf - .02], dots = (x0, x1, y, a) => { x.fillStyle = 'rgba(25,35,45,' + a + ')'; for (let q = x0; q < x1; q += Math.max(4, m * .11)) x.fillRect(q, y, 1.6, 1.6); };
    for (let k = 0; k < 3; k++) for (let s = Wg.root + (k & 1); s < Wg.end; s += Wg.half / 9) { const x1 = Math.min(xe, X(s + Wg.half / 9)); x.fillStyle = 'rgba(' + (r() < .5 ? '90,102,112' : '236,240,244') + ',' + (.05 + r() * .13) + ')'; x.fillRect(X(s), up(ys[k]), x1 - X(s), up(ys[k + 1] - ys[k])); x.fillStyle = 'rgba(25,35,45,.34)'; x.fillRect(X(s), up(ys[k]), 2, up(ys[k + 1] - ys[k])); x.fillStyle = 'rgba(255,255,255,.30)'; x.fillRect(X(s) + 2, up(ys[k]), 1.4, up(ys[k + 1] - ys[k])); }
    for (const q of [.15, .30, .47]) { ln(up(q), Wg.root, Wg.end, .36, 2); dots(X(Wg.root), xe, up(q) - 5, .28); dots(X(Wg.root), xe, up(q) + 4, .28); }
    // flaps, spoilers and ailerons stand out from the skin
    const bay = (a, b, y0, y1, f) => { x.fillStyle = f; x.fillRect(X(a), up(y0), X(b) - X(a), up(y1 - y0)); }; for (const [a, b] of [...(t.spIn || []), ...(t.spOut || [])]) { bay(a, b, t.tf - .015, .82, 'rgba(120,130,139,.42)'); dots(X(a), X(b), up(t.tf + .008), .5); } for (const rg of [t.flapIn, t.flapOut]) if (rg) { bay(rg[0], rg[1], .822, 1, 'rgba(236,240,243,.35)'); ln(up(.905), rg[0], rg[1], .22, 2); } for (const rg of [t.ail, t.flaperon]) if (rg) { bay(rg[0], rg[1], .765, 1, 'rgba(150,159,167,.30)'); dots(X(rg[0]), X(rg[1]), up(.785), .5); }
    { // warnings beside the spoilers and on the flaps, readable from the cabin
      const st = t.wing.st, txt = (s, q, w, h) => { let c = 6; for (let i = 1; i < st.length; i++) if (s <= st[i][0]) { c = lerp(st[i - 1][2], st[i][2], clamp((s - st[i - 1][0]) / (st[i][0] - st[i - 1][0]), 0, 1)); break; } x.save(); x.translate(X(s), up(q)); const k = Math.max(9, Math.min(h, .30 / c) * .498 * H); x.font = '700 ' + k + 'px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(28,32,36,.8)'; x.scale(Math.min(3, X(w) / x.measureText('BASMA').width), 1); x.fillText('BASMA', 0, 0); x.restore(); }; for (const [a, b, n] of [...(t.spIn || []), ...(t.spOut || [])]) for (let k = 0; k < n; k += 2) txt(lerp(a, b, (k + .5) / n), .795, Math.min(1.1, (b - a) / n * .5), .028); for (const rg of [t.flapIn, t.flapOut]) if (rg) for (let s = rg[0] + 1.4; s < rg[1] - 1; s += 5) txt(s, .865, 1.1, .032);
    }
    for (const [a, b, n] of [...(t.spIn || []), ...(t.spOut || [])]) { for (let k = 0; k <= n; k++) vl(lerp(a, b, k / n), up(t.tf - .015), up(.82), .7, 3); ln(up(t.tf - .015), a, b, .45, 2); ln(up(.82), a, b, .6, 3); }
    for (const rg of [t.flapIn, t.flapOut]) if (rg) { ln(up(.822), rg[0], rg[1], .55, 3); for (const e of rg) vl(e, up(.82), up(1), .6, 3); ln(dn(t.tf), rg[0], rg[1], .6, 4); for (const e of rg) vl(e, dn(t.tf), dn(1), .6, 3); }
    for (const rg of [t.ail, t.flaperon]) if (rg) { ln(up(.765), rg[0], rg[1], .55, 3); ln(dn(.76), rg[0], rg[1], .55, 3); for (const e of rg) { vl(e, up(.765), up(1), .6, 3); vl(e, dn(.76), dn(1), .6, 3); } }
    for (const q of [.15, .30, .47]) ln(dn(q), Wg.root, Wg.end, .16); for (let s = Wg.root + 1; s < Wg.end; s += Wg.half / 19) { vl(s, up(.13), up(t.tf - .02), .12); vl(s, dn(.1), dn(t.tf - .02), .13); }
    // fuel tank access panels underneath
    for (let s = Wg.root + 1.4; s < Wg.end - 1; s += Wg.half / 24) { x.strokeStyle = 'rgba(25,35,45,.28)'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(X(s), dn(.38), W * .008, H * .016, 0, 0, TAU); x.stroke(); }
    // walkway lines and texts
    x.strokeStyle = 'rgba(24,28,32,.75)'; x.lineWidth = 5; x.setLineDash([26, 10]); x.beginPath(); x.moveTo(X(Wg.root), up(.20)); x.lineTo(X(Wg.root + Wg.half * .24), up(.20)); x.lineTo(X(Wg.root + Wg.half * .24), up(.62)); x.stroke(); x.setLineDash([]);
    // wear: streaks along the airflow
    for (let i = 0; i < 700; i++) { const a = r() * W, b = r() * H; x.strokeStyle = 'rgba(' + (r() < .5 ? '40,40,38' : '235,238,240') + ',' + (.02 + r() * .06) + ')'; x.lineWidth = .6 + r() * 2.2; const h = 10 + r() * 70; if ((b < H / 2) === (b + h < H / 2)) { x.beginPath(); x.moveTo(a, b); x.lineTo(a, b + h); x.stroke(); } }
    // plain strip used by slats
    x.fillStyle = '#ffffff'; x.fillRect(W * .47, 0, W * .06, 5);
    return c;
  }

  // ================================================================ materials
  // shared by every aircraft: colours of the surroundings reflected by paint and metal
  const U = { uSky: { value: new THREE.Color(.42, .60, .92) }, uHor: { value: new THREE.Color(.86, .90, .95) }, uGnd: { value: new THREE.Color(.26, .27, .24) } };
  const VDEC = 'attribute vec2 aBF;\nattribute vec2 aMR;\nattribute float aEm;\nvarying vec3 vMR;\nuniform vec4 uB[' + NB * 3 + '];\nuniform vec4 uFx;\nuniform float uFr;\n';
  const VPOS = '#include <begin_vertex>\n#ifdef RIG\n{ int k = int(aBF.x + .5) * 3; vec4 h = vec4(position, 1.); transformed = vec3(dot(uB[k], h), dot(uB[k + 1], h), dot(uB[k + 2], h)); float f = max(0., abs(aBF.y) - uFx.x) / uFx.y; transformed.y += (aBF.y > 0. ? uFx.w : uFx.z) * f * f; }\n#endif\n';
  /** the moving parts need about 220 vertex uniforms (WebGL 2 promises 256); old devices that offer 128 get a standing aircraft with the gear down */
  const rigOk = () => { const r = typeof V !== 'undefined' && V.renderer; return !r || r.capabilities.maxVertexUniforms >= 240; };
  function hook(sh) { // `this` is not available in r128's onBeforeCompile caller, so uniforms travel on the function's owner
    const u = this.userData.u; Object.assign(sh.uniforms, { uWin: { value: 0 } }, u, U);
    sh.vertexShader = VDEC + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal);\nvMR = vec3(aMR, aEm);\n#ifdef RIG\n{ int k = int(aBF.x + .5) * 3; objectNormal = vec3(dot(uB[k].xyz, normal), dot(uB[k + 1].xyz, normal), dot(uB[k + 2].xyz, normal)); }\n#endif\n').replace('#include <begin_vertex>', VPOS);
    sh.fragmentShader = 'varying vec3 vMR;\nuniform vec3 uSky; uniform vec3 uHor; uniform vec3 uGnd; uniform vec3 uLit; uniform float uLogo; uniform float uWin;\nvec3 planeEnv(vec3 d, float r) { float w = .02 + r * .55; vec3 up = mix(uHor, uSky, smoothstep(0., .75, d.y)); return mix(uGnd, up, smoothstep(-w, w, d.y + .01)); }\n' + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMR.x, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMR.y;')
      .replace('#include <emissivemap_fragment>', '#ifdef USE_MAP\nif (vMR.z > 8.) totalEmissiveRadiance += diffuseColor.rgb * uLogo * (1.15 - vUv.y * .3);\nelse if (vMR.z > 5.) { float q = (vUv.x - .20) / .17; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .95, .85) * uLogo * .42 * exp(-q * q) * step(.5, vUv.y) * (.45 + .55 * smoothstep(.6, 1., vUv.y)); }\nelse if (abs(vMR.z) > .001) totalEmissiveRadiance += pow(texture2D(map, vUv + vec2(0., vMR.z)).rgb, vec3(1.6)) * uLit;\nelse if (uWin > .5) { totalEmissiveRadiance += vec3(1., .72, .4) * (1. - texture2D(map, vUv).a) * 3.4 * uLit; diffuseColor.a = opacity; }\n#endif')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ vec3 rw = inverseTransformDirection(reflect(-geometry.viewDir, geometry.normal), viewMatrix); reflectedLight.indirectSpecular += planeEnv(rw, material.specularRoughness) * BRDF_Specular_GGX_Environment(geometry.viewDir, geometry.normal, material.specularColor, material.specularRoughness); }');
  }
  function mat(map, u, o = {}) { const m = new THREE.MeshStandardMaterial(Object.assign({ map, vertexColors: true, roughness: 1, metalness: 0 }, o)); m.defines = Object.assign({}, m.defines, rigOk() ? { RIG: '' } : {}); m.userData.u = u; m.onBeforeCompile = hook.bind(m); m.customProgramCacheKey = () => 'ilayplane'; return m; }
  function depthMat(u) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.defines = rigOk() ? { RIG: '' } : {}; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = VDEC.replace('varying vec3 vMR;\n', '') + sh.vertexShader.replace('#include <begin_vertex>', VPOS); }; m.customProgramCacheKey = () => 'ilayplaneD'; return m; }
  const tex = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.wrapT = THREE.ClampToEdgeWrapping; return t; };

  // ================================================================ caches (geometry per type+lod+livery colours, textures per livery+registration)
  const cache = { geo: {}, tx: {} };
  function geoFor(type, lod, liv) {
    const k = type + lod + liv; let g = cache.geo[k]; if (g) { g.n++; return g; }
    const L = LIV[liv], names = { TIP: L.tip, ENG: L.engine, RING: L.ring, BASE: L.base, BELLY: L.belly, LINE: L.line, SPN: L.spin || '#e4e8eb' }; for (const n in names) hexC[n] = lin(names[n]).slice();
    const { G, rig } = buildGeo(type, lod, liv); g = cache.geo[k] = { k, n: 1, rig, g: {}, tris: 0 }; for (const n in G) if (G[n].i.length) { g.g[n] = G[n].build(); g.tris += G[n].tris; } for (const n in names) delete hexC[n]; return g;
  }
  function texFor(type, lod, liv, reg, rig) {
    if (lod === 2) reg = 'TC-' + LIV[liv].kod; const k = type + (lod ? 1 : 0) + liv + reg; let q = cache.tx[k]; if (q) { q.n++; return q; }
    const L = Object.assign({ reg }, LIV[liv]); q = cache.tx[k] = { k, n: 1, fus: tex(paintFus(type, L, lod ? 1024 : 2048, lod ? 512 : 1024, lod > 0)), atlas: tex(paintAtlas(type, L, lod ? 512 : 2048, rig, lod > 0)) }; if (!lod) q.wing = tex(paintWing(type, L, 2048, 1024)); return q;
  }
  const relTex = q => { if (--q.n <= 0) { q.fus.dispose(); q.atlas.dispose(); if (q.wing) q.wing.dispose(); delete cache.tx[q.k]; } }, relGeo = g => { if (--g.n <= 0) { for (const n in g.g) g.g[n].dispose(); delete cache.geo[g.k]; } };

  // ================================================================ light points, beams, ground effects
  const LV = 'attribute vec4 aCol; attribute vec4 aDir; uniform float uPx; varying vec4 vC;\n#include <fog_pars_vertex>\nvoid main(){ vec4 mvPosition = modelViewMatrix * vec4(position,1.); vec3 d = normalize((modelViewMatrix * vec4(aDir.xyz, 0.)).xyz); float c = dot(d, normalize(-mvPosition.xyz)); float k = aDir.w < -.5 ? 1. : smoothstep(aDir.w - .12, aDir.w + .12, c); float D = length(mvPosition.xyz); float s = aCol.a * k; gl_Position = projectionMatrix * mvPosition; gl_PointSize = s < .004 ? 0. : clamp(uPx * (.35 + 1.1 * sqrt(s)) / D, min(9., 2.5 + 6. * s), 220.); vC = vec4(aCol.rgb, min(1., s)); gl_Position.z -= .002 * gl_Position.w / (1. + D * .02);\n#ifdef USE_FOG\nfogDepth = -mvPosition.z;\n#endif\n}';
  const LF = 'varying vec4 vC;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ vec2 p = gl_PointCoord * 2. - 1.; float r = dot(p,p); if (r > 1.) discard; float a = exp(-r * 5.) * .55 + exp(-r * 60.) * 1.6; vec3 c = mix(vC.rgb, vec3(1.), exp(-r * 40.) * .7) * a * vC.a; float f = 1.;\n#ifdef USE_FOG\n#ifdef FOG_EXP2\nf = exp(-fogDensity * fogDepth * .55);                     // strong lamps are seen further than the ground around them\n#else\nf = 1. - smoothstep(fogNear, fogFar, fogDepth);\n#endif\n#endif\ngl_FragColor = vec4(c * f, 1.); }';
  let lightProto = null;
  const lightMat = () => { const m = new THREE.ShaderMaterial({ vertexShader: LV, fragmentShader: LF, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uPx: { value: 500 } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }); return m; };

  // ================================================================ posing
  const m1 = new M4(), m2 = new M4(), m3 = new M4(), v1 = new V3(), v2 = new V3(), q1 = new THREE.Quaternion();
  /** out = T(p + shift) · R(axis, a) · T(−p) */
  const rot = (out, p, ax, a, sx = 0, sy = 0, sz = 0) => { out.makeRotationAxis(v1.set(ax[0], ax[1], ax[2]), a); const e = out.elements; const x = p[0], y = p[1], z = p[2]; e[12] = x + sx - (e[0] * x + e[4] * y + e[8] * z); e[13] = y + sy - (e[1] * x + e[5] * y + e[9] * z); e[14] = z + sz - (e[2] * x + e[6] * y + e[10] * z); return out; };
  const NONE = [], NOE = {}, PB = ['pb0', 'pb1', 'pb2', 'pb3', 'pb4', 'pb5'], ps = [0, 0, 0], axl = [0, 0, 0], wp = [0, 0, 0], rx = [1, 0, 0];
  const XA = [1, 0, 0], YA = [0, 1, 0], ZA = [0, 0, 1], HIDE = new M4().makeScale(0, 0, 0);
  /** flap setting as 0..1 of full travel and real degrees, whatever unit the state uses */
  function flapDeg(ac, s) {
    if (s.flapDeg !== undefined) return s.flapDeg; const f = +s.flapPos || 0, n = ac.flaps.length - 1; if (PLANES.flapUnit === 'deg') return f; if (PLANES.flapUnit === 'frac') return f * ac.flaps[n];
    const i = clamp(Math.floor(f), 0, n - 1); return lerp(ac.flaps[i], ac.flaps[i + 1], clamp(f - i, 0, 1));  // 'index': position along AC.flaps
  }

  /** lamps of a type: {p: position, c: colour, d: direction, cs: cosine of the half angle (−1 = all round), k: kind, fx: signed x for the wing flex} */
  function lampsOf(type, rig, hi) {
    const t = T[type], ac = AX(type), P = [], F = rig.F, tp = rig.tip, wT = W => rig.W.at(W), LP = (p, c, d, cs, k, fx = 0) => P.push({ p, c, d, cs, k, fx }); const e0 = rig.W.at(rig.W.end), nx = e0.x + .1, nz = e0.z + .15, ny = e0.y;
    LP([-nx, ny, nz], [1, .06, .04], norm([-.7, 0, -1]), .45, 'nav', -nx); LP([nx, ny, nz], [.05, 1, .25], norm([.7, 0, -1]), .45, 'nav', nx); LP([0, F.at(t.L).m + t.yF, t.L + t.nose + .1], [1, 1, 1], ZA, .3, 'nav');
    for (const s of [-1, 1]) LP([s * (nx + .05), ny, nz + e0.c * .8], [1, 1, 1], [s, 0, 0], -1, 'strobe', s * nx); LP([0, F.at(t.L).m + t.yF + .15, t.L + t.nose + .05], [1, 1, 1], ZA, -.1, 'strobe');
    LP([0, F.at(t.L * .42).t + t.yF + .12, t.L * .42 + t.nose], [1, .05, .03], YA, -.35, 'beacon'); LP([0, t.yF + (t.fair ? t.fair[3] : -1.44) - .12, t.fair ? 1.2 : 3.2], [1, .05, .03], [0, -1, 0], -.35, 'beacon');
    const rw = rig.W.at(rig.W.root + .55); for (const s of [-1, 1]) LP([s * rw.x, rw.y + .1, rw.z - .05], [1, .97, .9], norm([s * .06, -.06, -1]), .88, 'land', 0); const lampY = rig.gear.steerY + .26, lampZ = ac.zN - .14; for (const s of [-1, 1]) LP([s * t.gear.rn * .42, lampY, lampZ], [1, .97, .9], norm([s * .04, -.07, -1]), .8, 'taxi');
    if (hi) for (const s of [-1, 1]) LP([s * (ac.engX > 7 ? 4.4 : 3), t.stab.y0 + t.yF + .3, t.stab.z0 + t.nose + 1.4], [1, .95, .85], norm([-s * .5, 1, 0]), .55, 'logo');
    return P;
  }

  const outside = type => typeof CRAFTS !== 'undefined' && CRAFTS.KINDS && CRAFTS.KINDS[type] && !T[type];
  function make(type, o = {}) {
    if (outside(type)) { const g = CRAFTS.make(type, o); if (g) return g; }
    if (!T[type]) type = AC[type] && AC[type].sinif === 'is' ? 'a20n' : 'at76'; const liv = LIV[o.livery] ? o.livery : 'ilay'; if (LIV[liv].cargo) type = cargoOf(type); if (o.lod >= 3) return makeFar(type, liv, o); const lod = clamp(o.lod | 0, 0, 2), reg = o.reg || 'TC-ILA', ac = AX(type), t = T[type];
    const B = bonesOf(type), G = geoFor(type, lod, liv), rig = G.rig, TX = texFor(type, lod, liv, reg, rig), hi = lod === 0, root = new THREE.Group(); root.name = 'plane-' + type;
    const bones = new Float32Array(NB * 12), u = { uB: { value: bones }, uFx: { value: new THREE.Vector4(rig.flexK[0], rig.flexK[1], 0, 0) }, uLit: { value: new THREE.Color(0, 0, 0) }, uLogo: { value: 0 } }; for (let i = 0; i < NB; i++) { bones[i * 12] = bones[i * 12 + 5] = bones[i * 12 + 10] = 1; }
    const M = { fus: mat(TX.fus, lod ? Object.assign({ uWin: { value: 1 } }, u) : u), parts: mat(TX.atlas, u) }; if (hi) { M.wing = mat(TX.wing, u); M.dec = mat(TX.atlas, u, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); } if (hi || t.prop) M.disc = mat(TX.atlas, u, { transparent: true, depthWrite: false, opacity: 0 });
    const depth = depthMat(u), mesh = {}; for (const n in G.g) { const m = mesh[n] = new THREE.Mesh(G.g[n], M[n]); m.name = n; if (n !== 'dec' && n !== 'disc') { m.castShadow = lod < 2; m.receiveShadow = hi; m.customDepthMaterial = depth; } if (n === 'dec') { m.renderOrder = 1; m.receiveShadow = true; } if (n === 'disc') { m.renderOrder = 2; m.visible = false; } root.add(m); }
    const setB = (i, m) => { const e = m.elements, k = i * 12; bones[k] = e[0]; bones[k + 1] = e[4]; bones[k + 2] = e[8]; bones[k + 3] = e[12]; bones[k + 4] = e[1]; bones[k + 5] = e[5]; bones[k + 6] = e[9]; bones[k + 7] = e[13]; bones[k + 8] = e[2]; bones[k + 9] = e[6]; bones[k + 10] = e[10]; bones[k + 11] = e[14]; };
    const P = lampsOf(type, rig, hi), rw = rig.W.at(rig.W.root + .55), lampY = rig.gear.steerY + .26, lampZ = ac.zN - .14;
    const pg = new THREE.BufferGeometry(), pn = P.length, pp = new Float32Array(pn * 3), pc = new Float32Array(pn * 4), pd = new Float32Array(pn * 4); P.forEach((q, i) => { pp.set(q.p, i * 3); pc.set(q.c, i * 4); pd.set(q.d, i * 4); pd[i * 4 + 3] = q.cs; }); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aCol', new THREE.BufferAttribute(pc, 4)); pg.setAttribute('aDir', new THREE.BufferAttribute(pd, 4)); pg.boundingSphere = new THREE.Sphere(new V3(0, 0, 0), t.L);
    const pts = new THREE.Points(pg, lightMat()); pts.renderOrder = 6; root.add(pts);
    // ---------------- landing-light beams, light pool, soft shadow, vapour (lod 0 only)
    let beam = null, pool = null, shade = null, trail = null; const free = [pg, pts.material, depth, M.fus, M.parts, M.wing, M.dec, M.disc].filter(Boolean);
    if (hi) {
      const bg = new Geo(), cone = (a, d, len, r) => { const A = [], n = 18, D = norm(d), q = norm(cross(D, YA)), w = cross(D, q); for (const k of [0, .15, .4, 1]) { const row = []; for (let j = 0; j <= n; j++) { const e = j / n * TAU, rr = .12 + r * k; row.push(add(add(add(a, D, len * k), q, Math.cos(e) * rr), w, Math.sin(e) * rr)); } A.push(row); } bg.grid(A, { col: i => ['#ffffff', '#5a5a5a', '#1e1e1e', '#000000'][i] }); };
      for (const s of [-1, 1]) cone([s * rw.x, rw.y + .1, rw.z - .1], [s * .05, -.07, -1], 70, 7); const g1 = bg.build(); const b2 = new Geo(); { const k = bg; bg.p = []; } const bn = new Geo(); // taxi beam separate so each switch works
      const c2 = (a, d, len, r) => { const D = norm(d), q = norm(cross(D, YA)), w = cross(D, q), A = []; for (const k of [0, .2, 1]) { const row = []; for (let j = 0; j <= 16; j++) { const e = j / 16 * TAU, rr = .1 + r * k; row.push(add(add(add(a, D, len * k), q, Math.cos(e) * rr), w, Math.sin(e) * rr)); } A.push(row); } bn.grid(A, { col: i => ['#dddddd', '#3a3a3a', '#000000'][i] }); }; c2([0, lampY, lampZ], [0, -.09, -1], 28, 4.5); const g2 = bn.build();
      const bm = () => new THREE.ShaderMaterial({ uniforms: { uO: { value: 0 } }, vertexShader: 'attribute vec3 color; varying float vF; varying vec3 vN; varying vec3 vP; void main(){ vF = color.r; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float uO; varying float vF; varying vec3 vN; varying vec3 vP; void main(){ float e = abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(vec3(1., .96, .88) * uO * vF * e * e, 1.); }', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); beam = [new THREE.Mesh(g1, bm()), new THREE.Mesh(g2, bm())]; for (const b of beam) { b.renderOrder = 5; b.visible = false; root.add(b); free.push(b.geometry, b.material); }
      const flat = (n, w, h) => { const g = new THREE.PlaneGeometry(w, h, 1, 1); g.rotateX(-PI / 2); const [a, b, W, H] = AT[n], uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (a + 2 + uv.getX(i) * (W - 4)) / 2048, 1 - (b + 2 + (1 - uv.getY(i)) * (H - 4)) / 2048); return g; }, sz = Math.max(ac.span, t.L) / .84;
      const add2 = (g, m) => { const q = new THREE.Mesh(g, m); q.visible = false; q.matrixAutoUpdate = false; root.add(q); free.push(g, m); return q; }; shade = add2(flat('shadow', sz, sz), new THREE.MeshBasicMaterial({ map: TX.atlas, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); shade.renderOrder = -1;
      pool = add2(flat('glow', 26, 62), new THREE.MeshBasicMaterial({ map: TX.atlas, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); pool.renderOrder = 0;
      trail = makeTrail(rig, ac); root.add(trail.mesh, trail.sheet); free.push(trail.mesh.geometry, trail.mesh.material, trail.sheet.geometry, trail.sheet.material);
    }
    // ---------------- animation memory
    const A = { t: Math.random() * 9, wh: 0, wv: 0, nwh: 0, fan: rig.engs.map((q, i) => i * .4), flex: 0, fv: 0, tilt: 0, door: 0, steer: 0, pose: '', comp: [0, 0, 0] }, isL = i => i === 0;
    const mk = () => new M4(), W1 = { leg: mk(), low: mk(), b: mk(), c: mk() };
    // left-hand lines are mirrored copies
    const ln = {}; for (const n in rig.ln) if (rig.ln[n]) { const q = rig.ln[n]; ln[n + 'R'] = { a: q.a, d: q.d, c: q.c, f: norm([-q.d[2], 0, q.d[0]]) }; const d = [q.d[0], -q.d[1], -q.d[2]]; ln[n + 'L'] = { a: [-q.a[0], q.a[1], q.a[2]], d, c: q.c, f: norm([-d[2], 0, d[0]]) }; }
    const elv = { R: rig.el, L: { a: [-rig.el.a[0], rig.el.a[1], rig.el.a[2]], d: [rig.el.d[0], -rig.el.d[1], -rig.el.d[2]] } };
    const hinge = (bone, l, a, aft = 0, down = 0) => { setB(B[bone], rot(m1, l.a, l.d, a, l.f[0] * aft, -down, l.f[2] * aft)); };

    /** s = S (or any object with the same fields, all optional), dt seconds, env = {inside, view, night, hum, shadow, px} */
    function update(s, dt = 0, env = {}) {
      s = s || {}; dt = Math.min(dt || 0, .25); A.t += dt; const ctl = s.ctl || {}, su = s.surf || {}, lt = s.lt || {}, vw = typeof V !== 'undefined' ? V : null, night = env.night !== undefined ? env.night : typeof WX !== 'undefined' ? WX.night : 0;
      // ---- wing surfaces
      const fd = flapDeg(ac, s), fm = ac.flaps[ac.flaps.length - 1], fk = clamp(fd / fm, 0, 1), sl = s.slatPos !== undefined ? clamp(s.slatPos, 0, 1) : sstep(0, 1, fd), sp = clamp(s.spoil || 0, 0, 1), aL = clamp(su.ailL !== undefined ? su.ailL : -(ctl.ail || 0), -1, 1), aR = clamp(su.ailR !== undefined ? su.ailR : ctl.ail || 0, -1, 1), run = 1 - Math.pow(1 - fk, 1.7);
      if (lod < 2) for (let i = 0; i < 2; i++) {
        const S1 = i ? 'R' : 'L', da = fk * fm * D2R * (t.dbl ? .72 : 1);
        const flap = (nm, kd) => { const l = ln['flap' + nm + S1]; if (!l) return; const c = l.c * (1 - t.tf), go = (.812 - t.tf) * c / (1 - t.tf) * run; hinge('flap' + nm + S1, l, da, go, c * kd * run); m2.copy(m1); if (t.dbl) { const q = ln['aft' + nm + S1]; rot(m1, q.a, q.d, da * .62, 0, -.02 * fk, c * .06 * run); setB(B['aft' + nm + S1], m2.multiply(m1)); }
          hinge('can' + nm + S1, ln['can' + nm + S1], da * (t.dbl ? 1.15 : 1), .15 * c * run, c * (kd + .02) * run); };   // the fairings follow the flap, so they stay under it
        flap('In', t.flapDn || .17); flap('Out', t.flapDn || .15);
        // surf.ailL / ailR: + = that aileron's trailing edge up
        const a = i ? aR : aL, dr = t.flaperon ? fk * 10 * D2R : 0, droop = ac.fbw ? fk * 8 * D2R : 0; hinge('ail' + S1, ln['ail' + S1], -a * (t.ailMax || 22) * D2R + droop); if (t.flaperon) hinge('flp' + S1, ln['flp' + S1], -a * 14 * D2R + dr + fk * (type === 'b77w' ? 18 : 0) * D2R);
        const rs = clamp(a - .12, 0, 1) * .55; if (ln['spIn' + S1]) hinge('spIn' + S1, ln['spIn' + S1], -sp * 50 * D2R); if (ln['spOut' + S1]) hinge('spOut' + S1, ln['spOut' + S1], -clamp(sp + rs * (s.gnd ? .6 : 1), 0, 1) * 52 * D2R);
        if (t.slatOut) { const cS = ln['slatOut' + S1].c; hinge('slatOut' + S1, ln['slatOut' + S1], -sl * 22 * D2R, -sl * cS * .055, sl * cS * .03); }
        if (!t.slatIn) continue; if (t.krueger) { if (sl < .01) setB(B['slatIn' + S1], HIDE); else hinge('slatIn' + S1, ln['slatIn' + S1], sl * 128 * D2R, -sl * .03, 0); } else { const cI = ln['slatIn' + S1].c; hinge('slatIn' + S1, ln['slatIn' + S1], -sl * 22 * D2R, -sl * cI * .035, sl * cI * .022); }
      }
      // ---- tail: ele + = nose up = trailing edge up; stab: + = nose-up trim
      const stb = clamp(su.stab || 0, -1, 1) * 5 * D2R, ele = clamp(su.ele !== undefined ? su.ele : ctl.ele || 0, -1, 1), rd = clamp(su.rud !== undefined ? su.rud : ctl.rud || 0, -1, 1); rot(m2, rig.stab, XA, -stb); setB(B.stab, m2);
      for (const S1 of ['L', 'R']) { rot(m1, elv[S1].a, elv[S1].d, -ele * 24 * D2R); m3.copy(m2).multiply(m1); setB(B['el' + S1], m3); } rot(m1, rig.rud.a, rig.rud.d, rd * 26 * D2R); setB(B.rud, m1);
      // ---- landing gear
      const gp = clamp(s.gearPos !== undefined ? s.gearPos : ctl.gear !== undefined ? ctl.gear : 1, 0, 1), gnd = s.gnd !== undefined ? !!s.gnd : gp === 1 && !(s.ias > 60), leg = 1 - sstep(.16, .84, gp), gs = Math.abs(s.gs || 0) * KT, mg = t.gear, gg = rig.gear;
      A.wv = gnd ? gs : A.wv * Math.exp(-dt * (gp < 1 ? 2 : .25)); A.wh = (A.wh - A.wv * dt / mg.rm) % TAU; A.nwh = (A.nwh - A.wv * dt / mg.rn) % TAU;
      const cp = s.comp || [0, 0, 0], set = cp[0] || cp[1] || cp[2], kg = typeof FDM !== 'undefined' && FDM.K && FDM.K[type] && FDM.K[type].gear, fc = kg ? s.fcs : null, dc = ac.span > 50 ? .36 : .28;
      for (let i = 0; i < 3; i++) { // metres the wheel sits above (+) or below (−) its static place; the flight model's own strut travel in metres when it is there
        const j = i === 0 ? PLANES.noseIdx : PLANES.mainIdx[i - 1], c0 = kg && kg[j] ? kg[j].c0 : dc * (i ? 1 : .8), q = gnd && !set ? 0 : clamp(fc && fc.cp && cp[j] ? fc.cp[j] - c0 : (2 * clamp(+cp[j] || 0, 0, 1) - 1) * c0, -c0, c0 * 1.2); A.comp[i] += (q - A.comp[i]) * Math.min(1, dt * 14 || 1); }
      const sm = Math.min(72, Math.atan((ac.zM - ac.zN) * 2 / Math.max(1, gs * gs)) * R2D), st = clamp(clamp(ctl.steer || 0, -1, 1) * 72 + clamp(ctl.rud || 0, -1, 1) * 7, -sm, sm); A.steer += (st * (gnd ? 1 : 0) - A.steer) * Math.min(1, dt * 5);
      { const hide = gp <= .02; if (hide) for (const b of ['nLeg', 'nSteer', 'nWheel']) setB(B[b], HIDE); else { rot(m2, gg.pivN, XA, leg * 98 * D2R, 0, leg * .1, 0); setB(B.nLeg, m2); rot(m1, [0, 0, ac.zN + .08], YA, -A.steer * D2R, 0, A.comp[0], 0); m2.multiply(m1); setB(B.nSteer, m2); rot(m1, gg.axN, XA, A.nwh); m2.multiply(m1); setB(B.nWheel, m2); }
        const dO = sstep(0, .2, gp); if (lod < 2) { const dp = rig.nDoor.p; rot(m1, dp, ZA, dO * 88 * D2R); setB(B.nDoorR, m1); rot(m1, [-dp[0], dp[1], dp[2]], ZA, -dO * 88 * D2R); setB(B.nDoorL, m1); setB(B.wellN, dO > .02 ? m1.identity() : HIDE); } }
      const open = mg.wells === 'open', pod = mg.wells === 'pod', mO = open || pod ? 0 : sstep(0, .16, gp) * (1 - sstep(.86, 1, gp)), tl = mg.tilt || 0; A.tilt += ((gnd ? 0 : tl * sstep(.7, 1, gp)) - A.tilt) * Math.min(1, dt * 5);
      for (const lg of rig.legs) for (let i = 0; i < 2; i++) { const S1 = i ? 'R' : 'L', sg = i ? 1 : -1, pf = lg.pf, g = lg.g; ps[0] = lg.piv[0] * sg; ps[1] = lg.piv[1]; ps[2] = lg.piv[2]; axl[0] = lg.ax[0] * sg; axl[1] = lg.ax[1]; axl[2] = lg.ax[2];
        if (gp <= .02 && !open) { setB(B[pf + 'Leg' + S1], HIDE); setB(B[pf + 'Low' + S1], HIDE); for (let k = 0; k < g.ax.length; k++) setB(B[pf + 'Wh' + k + S1], HIDE); }
        else { if (g.fwd) rot(m2, ps, XA, leg * g.fwd * D2R, 0, leg * .1, 0); else { const lean = Math.atan2(lg.ax[0] - lg.piv[0], lg.piv[1] - lg.ax[1]), a = (PI / 2 + (open ? 0 : lean)) * leg, dy = open ? leg * (t.yF + t.fair[3] - .06 + mg.wm / 2 + mg.sm + lg.ax[0] - lg.piv[0] - lg.piv[1]) : -leg * (pod ? -.05 : .1); rot(m2, ps, ZA, -sg * a, 0, dy, 0); }
          setB(B[pf + 'Leg' + S1], m2); rot(m1, axl, XA, A.tilt, 0, A.comp[1 + i] * (1 - leg), 0); m2.multiply(m1); setB(B[pf + 'Low' + S1], m2); for (let k = 0; k < g.ax.length; k++) { wp[0] = axl[0]; wp[1] = axl[1]; wp[2] = axl[2] + g.ax[k]; rot(m1, wp, XA, A.wh + k); m3.copy(m2).multiply(m1); setB(B[pf + 'Wh' + k + S1], m3); } }
        if (!open && !pod && lod < 2) { const p = lg.door.p; wp[0] = p[0] * sg; wp[1] = p[1]; wp[2] = p[2]; rot(m1, wp, ZA, -sg * mO * 82 * D2R); setB(B[pf + 'Door' + S1], m1); } }
      setB(B.wellM, mO > .02 || (gp > .02 && gp < 1) ? m1.identity() : HIDE);
      // ---- engines
      const en = s.eng || NONE, E = rig.eng, ne = rig.engs.length; let nm = 0, dv = 0;
      for (let i = 0; i < ne; i++) { const q = rig.engs[i], e = en[i] || (ne > 2 && en.length === 2 ? en[i < ne / 2 ? 0 : 1] : null) || NOE, n1 = e.n1 || 0; nm = Math.max(nm, n1); wp[0] = q.x; wp[1] = q.y; wp[2] = q.z;
        if (t.prop) { const pr = e.prop !== undefined ? e.prop : e.n1 !== undefined ? n1 : gnd ? 0 : 100, fe = clamp(e.feath !== undefined ? e.feath : pr < 8 ? 1 : 0, 0, 1), k = clamp((pr - 18) / 40, 0, 1); dv = Math.max(dv, k); wp[2] -= t.eng.pz;
          // slow: six blades that really turn; fast: they give way to the disc, whose faint shadows of blades drift round
          A.fan[i] = (A.fan[i] - (k < .75 ? Math.min(pr * .19, 9) : 2.6) * dt) % TAU; rot(m2, wp, ZA, A.fan[i]); setB(B[q.fan], m2); const beta = lerp(lerp(14, 40, clamp((s.tas || s.ias || 0) / 260, 0, 1)), 84, fe) * D2R, sd = q.sg > 0 ? 'R' : 'L';
          for (let b = 0; b < 6; b++) { if (k > .75) { setB(B[PB[b] + sd], HIDE); continue; } const a = b / 6 * TAU; rx[0] = Math.cos(a); rx[1] = Math.sin(a); rot(m1, wp, rx, -beta); m3.copy(m2).multiply(m1); setB(B[PB[b] + sd], m3); } continue; }
        const rv = e.rev !== undefined ? e.rev : ctl.rev || 0; A.fan[i] = (A.fan[i] + Math.min(n1 * .42, 17) * dt) % TAU; if (hi) { rot(m1, wp, ZA, A.fan[i]); setB(B[q.fan], m1); if (q.slv) { m1.makeTranslation(0, 0, clamp(rv, 0, 1) * E.sl * 1.9); setB(B[q.slv], m1); } } }
      if (mesh.disc) { if (t.prop) { mesh.disc.visible = dv > .02; M.disc.opacity = dv * (1 - .45 * night); } else { const f = clamp((nm - 12) / 45, 0, 1); mesh.disc.visible = f > .01; M.disc.opacity = f * .8; } }
      // ---- wing bending: a damped spring that follows the lift
      const ias = s.ias || 0, lf = gnd ? clamp(ias / 140, 0, 1) * .45 : clamp(s.nz === undefined ? 1 : s.nz, -.8, 2.6), tg = lf * rig.flexK[2] * .5 - (gnd ? .05 * rig.flexK[2] * (s.fuel ? clamp(s.fuel / ac.fuelMax, 0, 1) : .5) : 0); if (dt > 0) { const w = ac.span > 50 ? 7.5 : 12; for (let k = 0, h = dt / 3; k < 3; k++) { A.fv += ((tg - A.flex) * w * w - A.fv * w * .5) * h; A.flex += A.fv * h; } if (!isFinite(A.flex)) A.flex = A.fv = 0; A.flex = clamp(A.flex, -rig.flexK[2], rig.flexK[2] * 2); } else A.flex = tg;
      u.uFx.value.z = A.flex * (1 - aL * .04); u.uFx.value.w = A.flex * (1 - aR * .04);
      // ---- passenger door: out, then forward along the skin
      if (hi) { const d = clamp(s.door || 0, 0, 1); A.door = dt ? approach(A.door, d, dt * .45) : d; const k = A.door, o1 = sstep(0, .4, k), o2 = sstep(.3, 1, k), dw = rig.door.w; if (mg.wells === 'open') rot(m1, rig.door.p, YA, -k * 165 * D2R, -o1 * .16, 0, -o1 * .02); else rot(m1, rig.door.p, YA, 0, -o1 * .42, 0, -o2 * (dw + .18)); setB(B.door, k > .004 ? m1 : HIDE); setB(B.hole, k > .02 ? m1.identity() : HIDE); }
      // ---- lights
      const ph = A.t % 1.2, fl2 = x => x > 0 && x < .055 ? 1 : 0, strobe = (ac.uretici === 'Airbus' ? Math.max(fl2(ph), fl2(ph - .14)) : fl2(ph)), beacon = Math.pow(Math.max(0, Math.sin(A.t * TAU / 1.15)), 10), dim = .22 + .78 * night;
      for (let i = 0; i < pn; i++) { const q = P[i], f = Math.max(0, Math.abs(q.fx) - rig.flexK[0]) / rig.flexK[1]; pp[i * 3 + 1] = q.p[1] + A.flex * f * f; let a = 0; switch (q.k) { case 'nav': a = lt.nav ? .55 * dim : 0; break; case 'strobe': a = lt.strobe ? strobe * (1.2 + night * 1.6) : 0; break; case 'beacon': a = lt.beacon ? beacon * (.6 + night * .7) : 0; break; case 'land': a = lt.land ? 2.2 + 3 * night : 0; break; case 'taxi': a = (lt.taxi || lt.land) && gp > .9 ? 1.1 + 1.4 * night : 0; break; case 'logo': a = lt.logo ? .12 * night : 0; } pc[i * 4 + 3] = a; }
      pg.attributes.aCol.needsUpdate = true; pg.attributes.position.needsUpdate = true; const px = env.px || (vw && vw.renderer && vw.cam ? vw.renderer.domElement.height / (2 * Math.tan(vw.cam.fov * D2R / 2)) : 500); pts.material.uniforms.uPx.value = px;
      const cab = (lt.cabin === undefined ? 1 : lt.cabin) * (s.elec === undefined ? 1 : s.elec ? 1 : 0) * sstep(.12, .75, night); u.uLogo.value = lt.logo ? .34 * night : 0; u.uLit.value.setRGB(1.35 * cab, 1.2 * cab, 1.0 * cab);
      if (!hi) return;
      const hz = env.hum !== undefined ? env.hum : typeof WX !== 'undefined' ? clamp((9000 - WX.vis) / 9000, 0, 1) + WX.rain * .3 : 0, bk = night * (.10 + .16 * Math.min(1, hz)) + hz * .03, inC = env.view === 'kokpit'; beam[0].visible = !!lt.land && bk > .004 && !inC; beam[0].material.uniforms.uO.value = bk * 1.3; beam[1].visible = !!lt.taxi && gp > .9 && bk > .004 && !inC; beam[1].material.uniforms.uO.value = bk;
      // ---- ground shadow / light pool: matrices undo the aircraft attitude so the patches stay level
      const ra = gnd ? 0 : s.ra !== undefined ? s.ra * FT : 999, sq = s.q, on = env.shadow === undefined ? true : env.shadow, hasMap = vw && vw.renderer && vw.renderer.shadowMap.enabled && vw.sunLight && vw.sunLight.castShadow; if (sq) q1.set(-sq.x, -sq.y, -sq.z, sq.w); else q1.set(0, 0, 0, 1);
      const day = 1 - night * .75, fade = clamp(1 - ra / 90, 0, 1); shade.visible = !!(on && fade > .01 && s.q); if (shade.visible) { const h = ac.yG + ra, sd = vw && vw.sunDir, k = sd && sd.y > .12 && !gnd ? Math.min(3, ra / sd.y) : 0; v2.set(sd && k ? -sd.x * k : 0, -h + .05, sd && k ? -sd.z * k : 0); q1.set(sq.x, sq.y, sq.z, sq.w); v1.set(0, 0, -1).applyQuaternion(q1); m1.makeRotationY(Math.atan2(-v1.x, -v1.z)); m1.setPosition(v2); q1.set(-sq.x, -sq.y, -sq.z, sq.w); if (gnd) m2.identity().setPosition(0, -ac.yG + .05, 0); else m2.makeRotationFromQuaternion(q1).multiply(m1); shade.matrix.copy(m2); shade.material.opacity = (hasMap ? .35 : .62) * day * fade * fade; }
      const pl = !!(lt.land || lt.taxi) && night > .15 && ra < 45 && s.q && on; pool.visible = pl; if (pl) { q1.set(sq.x, sq.y, sq.z, sq.w); v1.set(0, 0, -1).applyQuaternion(q1); m1.makeRotationY(Math.atan2(-v1.x, -v1.z)); v2.set(v1.x, 0, v1.z).normalize().multiplyScalar(-ac.zN + 34 + ra * 1.4); v2.y = -ac.yG - ra + .07; m1.setPosition(v2); q1.set(-sq.x, -sq.y, -sq.z, sq.w); pool.matrix.makeRotationFromQuaternion(q1).multiply(m1); pool.material.opacity = night * .55 * (1 - ra / 50) * (lt.land ? 1 : .6); }
      trail.step(s, dt, env, A.flex, night);
      const ins = !!env.inside; mesh.fus.visible = !ins; mesh.dec.visible = !ins; if (ins) shade.visible = shade.visible && !ins ? true : shade.visible;
      ambient(vw, night);
    }
    root.userData.update = update; root.userData.type = baseOf(type); root.userData.lod = lod; root.userData.rig = rig; root.userData.tris = G.tris; root.userData.reg = reg; root.userData.livery = liv;
    root.userData.setReg = null; root.userData.lampZ = lampZ;
    let dead = false; root.userData.dispose = () => { if (dead) return; dead = true; if (root.parent) root.parent.remove(root); for (const f of free) f.dispose(); relGeo(G); relTex(TX); live.delete(root); };
    root.userData.refresh = () => { }; live.add(root); update({ gearPos: 1, gnd: true, lt: {} }, 0, { shadow: false }); return root;
  }
  const live = new Set();

  // ================================================================ lod 3: aircraft far away in the sky. One mesh each; geometry, picture and material belong to the type + livery
  const FAR = {}, FW = 512, FH = 256, FF = .72, uSpin = { value: 0 }; let farNight = -1;
  /** gear: wheels down; spin: propellers turning */
  function farGeo(type, liv, gear, spin) {
    const t = T[type], ac = AX(type), F = fus(type), W = wingOf(type), L = LIV[liv], g = new Geo([(FW * .78) / FW, (FH * .06) / FH]), wing = C.wing, sp = [], up = o => Object.assign({ crease: .5 }, o);
    { const S0 = t.hump ? [0, .5, 2.1, 5.5, 11, 30, 37, 51, 62, t.L] : [0, t.L * .008, t.L * .035, t.L * .075, t.L * .16, t.L * .62, t.L * .76, t.L * .9, t.L], n = 10; g.grid(S0.map(s => { const r = []; for (let j = 0; j <= n; j++) { const a = j / n * TAU; r.push(F.P(s, a < PI ? PI - a : a - PI, a < PI ? -1 : 1)); } return r; }), { uv: (i, j) => [S0[i] / t.L, 1 - j / n * FF], nor: (i, j) => { const a = j / n * TAU; return i === 0 ? [0, 0, -1] : F.nor(Math.max(S0[i], .02), clamp(a < PI ? PI - a : a - PI, .001, PI - .001), a < PI ? -1 : 1); } }); }
    if (t.fair) { const [z0, z1, w, y0, y1] = t.fair; g.grid([[z0, .3], [lerp(z0, z1, .25), 1], [lerp(z0, z1, .75), 1], [z1, .3]].map(([z, k]) => [[-w * .98, t.yF + y1, z], [-w * .6 * k, t.yF + lerp(F.at(z - t.nose).b * .9, y0, k), z], [w * .6 * k, t.yF + lerp(F.at(z - t.nose).b * .9, y0, k), z], [w * .98, t.yF + y1, z]]), { out: [0, -1, 0], col: 'BELLY' }); }
    for (const b of t.bodies || []) if (!b.parts) for (const sg of b.mid ? [0] : [1, -1]) g.loft(b.st.filter((q, i, l) => i === 1 || i === 3 || i === 5 || i === l.length - 1).map(q => [q[0], sg * q[1], ...q.slice(2)]), 5, { col: b.mid ? 'BASE' : 'BELLY' });
    const sec = (q, sg, c) => [[0, 0], [.35, .55], [1, 0], [.35, -.45], [0, 0]].map(([u, h]) => secP(q, u, h * q.tc + (c ? camb(u) : 0), sg)), P = engsOf(type), st = t.stab, f = t.fin;
    for (const sg of [1, -1]) {
      const X = t.wing.st.filter((q, i, l) => i === 1 || i === l.length - 1 || (l.length > 4 ? i === l.length - 2 || i === l.length - 3 : i > 0)).map(q => W.at(q[0])), tp = W.tips.filter((q, i, l) => i === l.length - 1 || (l.length > 4 && i === 3)); g.grid([...X, ...tp].map(q => sec(q, sg, true)), { col: (i, j) => i >= X.length && tp[0].ph + tp[tp.length - 1].ph > 1.2 ? 'TIP' : wing });
      if (t.fence) { const [h1, h2, c0] = t.fence, e = W.tips[W.tips.length - 1]; for (const o of [1, -1]) g.grid([[[sg * e.x, e.y + h1, e.z + c0 * .6], [sg * e.x, e.y + h1, e.z + c0]], [[sg * e.x, e.y, e.z], [sg * e.x, e.y, e.z + c0]], [[sg * e.x, e.y - h2, e.z + c0 * .6], [sg * e.x, e.y - h2, e.z + c0]]], { out: [o, 0, 0], col: 'TIP' }); }
      g.grid([0, 1].map(k => sec({ x: lerp(st.x0, st.x1, k), z: lerp(st.z0, st.z1, k) + t.nose, c: lerp(st.c0, st.c1, k), y: lerp(st.y0, st.y1, k) + t.yF, tw: 0, tc: .1, ph: 0 }, sg)), { col: wing });
      for (const e of P) { const E = t.eng, ex = sg * e.x, n = P.length > 1 ? 6 : 8, rg = (z, r, ry = r, dy = 0) => { const a = []; for (let j = 0; j <= n; j++) { const q = j / n * TAU; a.push([ex + Math.cos(q) * r, e.y + dy + Math.sin(q) * ry, z]); } return a; };
        if (t.prop) { const N = E.nac, z = e.z0; g.grid([rg(z - E.pz - E.sl, .01), rg(z - .05, E.rs, E.rs)], { col: 'SPN' }); g.grid([0, 3, 6, 9].map(i => rg(z + N[i][0], N[i][2], (N[i][3] + N[i][4]) / 2, N[i][1] - (N[i][4] - N[i][3]) / 2)), { col: 'ENG' });
          const zp = z - E.pz; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, c = Math.cos(a), s = Math.sin(a), w = E.R * .075, b0 = g.p.length / 3; for (const o of [1, -1]) g.grid([[[ex + c * E.rs - s * w * .6, e.y + s * E.rs + c * w * .6, zp - .06], [ex + c * E.rs + s * w * .6, e.y + s * E.rs - c * w * .6, zp + .06]], [[ex + c * E.R - s * w, e.y + s * E.R + c * w, zp - .02], [ex + c * E.R + s * w, e.y + s * E.R - c * w, zp + .02]]], { out: [0, 0, o], col: '#3a3f45' }); if (spin) sp.push([b0, g.p.length / 3, ex, e.y]); } continue; }
        const z = e.z0; g.grid([rg(z + E.L * .5, E.rf * .5), rg(z + E.fz * .6, E.rf), rg(z, E.rl)], { out: [0, 0, -1], col: i => i < 2 ? '#1c2024' : C.metal, crease: .9 }); g.grid([rg(z, E.rl), rg(z + E.zm * .7, E.rm), rg(z + E.L, E.re)], { col: i => i ? 'ENG' : C.chrome }); g.grid([rg(z + E.L, E.re), rg(z + E.L, E.core[0]), rg(z + E.plug, .05)], { out: [0, 0, 1], col: i => i ? '#8c8278' : '#1b1c1e', crease: .8 });
        { const q = W.at(e.x), a = [ex, e.y + E.rm * .9, z + E.zm * 1.1], b = [ex, q.y + .1, q.z + q.c * .1], c = [ex, secP(q, .6, foilL(.6, q.tc), 1)[1], q.z + q.c * .6], d = [ex, e.y + E.re * .8, z + E.L]; for (const o of [1, -1]) g.grid([[a, d], [b, c]], { out: [o, 0, 0], col: 'ENG' }); } }
      if (gear) { const ga = t.gear, lg = [{ x: ga.x || ac.trk / 2, z: ga.z !== undefined ? ga.z : ac.zM, g: ga }]; if (ga.b) lg.push({ x: ga.b.x, z: ga.b.z, g: Object.assign({}, ga, ga.b) }); for (const l of lg) { const r = l.g.rm, a = l.g.ax, len = a[a.length - 1] - a[0] + 2 * r, w = l.g.sm * 2 + l.g.wm, y = -ac.yG; g.grid([[[sg * (l.x - w / 2), y + r, l.z - len / 2], [sg * (l.x - w / 2), y + r * 2, l.z], [sg * (l.x - w / 2), y + r, l.z + len / 2], [sg * (l.x - w / 2), y, l.z], [sg * (l.x - w / 2), y + r, l.z - len / 2]], [[sg * (l.x + w / 2), y + r, l.z - len / 2], [sg * (l.x + w / 2), y + r * 2, l.z], [sg * (l.x + w / 2), y + r, l.z + len / 2], [sg * (l.x + w / 2), y, l.z], [sg * (l.x + w / 2), y + r, l.z - len / 2]]], { col: C.tyre }); for (const o of [1, -1]) g.grid([[[sg * l.x + o * w / 2, y + r, l.z - len / 2], [sg * l.x + o * w / 2, y, l.z]], [[sg * l.x + o * w / 2, y + 2 * r, l.z], [sg * l.x + o * w / 2, y + r, l.z + len / 2]]], { out: [o, 0, 0], col: '#4a4d50' }); for (const o of [1, -1]) g.grid([[[sg * l.x, y + r, l.z - .16], [sg * l.x, y + r, l.z + .16]], [[sg * l.g.pivX, l.g.pivY + .4, l.z - .2], [sg * l.g.pivX, l.g.pivY + .4, l.z + .2]]], { out: [o, 0, 0], col: C.gear }); } }
    }
    { const fu = (y, z) => { const b = finBox(t); return [(1 + (z - b.z[0]) / (b.z[1] - b.z[0]) * 254) / FW, 1 - (FF + .012) - (1 - (y - b.y[0]) / (b.y[1] - b.y[0])) * (1 - FF - .024)]; }, H = k => [lerp(f.y0, f.y1, k) + t.yF, lerp(f.z0, f.z1, k) + t.nose, lerp(f.c0, f.c1, k)], a = f.fil[0] + t.nose, rows = [0, 1].map(k => { const [y, z, c] = H(k); return [[0, y, z], [c * .05, y, z + c * .35], [0, y, z + c], [-c * .05, y, z + c * .35], [0, y, z]]; }); g.grid(rows, { uv: (i, j, q) => fu(q[1], q[2]) }); const le = H(clamp((f.fil[2] - f.y0) / (f.y1 - f.y0), 0, 1)); for (const o of [1, -1]) g.grid([[[0, F.at(f.fil[0]).t + t.yF - .05, a], [0, le[0], le[1] + .2]], [[0, H(0)[0] - .2, a + 1], [0, H(0)[0] - .2, H(0)[1] + 2]]], { out: [o, 0, 0], uv: (i, j, q) => fu(q[1], q[2]) }); }
    if (gear) { const ga = t.gear, y = -ac.yG, r = ga.rn, w = ga.sn + ga.wn / 2, z = ac.zN; g.grid([-w, w].map(x => [[x, y + r, z - r], [x, y + 2 * r, z], [x, y + r, z + r], [x, y, z], [x, y + r, z - r]]), { col: C.tyre }); for (const o of [1, -1]) g.grid([[[o * w, y + r, z - r], [o * w, y, z]], [[o * w, y + 2 * r, z], [o * w, y + r, z + r]]], { out: [o, 0, 0], col: '#4a4d50' }); for (const o of [1, -1]) g.grid([[[0, y + r, z - .1], [0, y + r, z + .1]], [[0, t.yF + F.at(z - t.nose).b + .3, z - .1], [0, t.yF + F.at(z - t.nose).b + .3, z + .1]]], { out: [o, 0, 0], col: C.gear }); }
    const G = new THREE.BufferGeometry(), at = (n, a, k) => G.setAttribute(n, new THREE.BufferAttribute(a, k)); at('position', new Float32Array(g.p), 3); at('normal', new Float32Array(g.n), 3); at('uv', new Float32Array(g.uv), 2); G.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(g.c, q => Math.round(clamp(q, 0, 1) * 255)), 3, true));
    const S3 = new Float32Array(g.p.length); for (const [a, b, x, y] of sp) for (let i = a; i < b; i++) { S3[i * 3] = x; S3[i * 3 + 1] = y; S3[i * 3 + 2] = 1; } at('aSpin', S3, 3); G.setIndex(g.i); G.computeBoundingSphere(); G.userData = { tris: g.tris }; return G;
  }
  function farFor(type, liv) {
    const k = type + liv; if (FAR[k]) { FAR[k].n++; return FAR[k]; } const t = T[type], L = Object.assign({ reg: '' }, LIV[liv]), c = canvas(FW, FH), x = c.getContext('2d'), y1 = FH * FF; x.fillStyle = '#fff'; x.fillRect(0, 0, FW, FH); x.imageSmoothingQuality = 'high'; x.drawImage(paintFus(type, L, 1024, 512, true), 0, 0, FW, y1); const at = paintAtlas(type, L, 512, null, true); x.drawImage(at, 0, 0, 256, 256, 0, y1 + 2, 256, FH - y1 - 4);
    // the same picture lit at night: cabin windows and the floodlit fin
    const e = canvas(FW / 2, FH / 2), z = e.getContext('2d'); z.scale(.5, .5); z.fillStyle = '#000'; z.fillRect(0, 0, FW, FH); const F = fus(type); z.fillStyle = '#8f7646'; for (const w of [t.win, t.win2]) if (w) for (const [a, b] of w.rows) for (const sg of [-1, 1]) { const s = (a + b) / 2, th = F.th(s, w.y), y = (sg < 0 ? PI - th : PI + th) / TAU * y1; for (let q = a; q < b; q += t.L / 90) z.fillRect(q / t.L * FW, y - 1.1, t.L > 50 ? 3 : 2.6, 2.2); } z.globalAlpha = .3; z.drawImage(at, 0, 0, 256, 256, 0, y1 + 2, 256, FH - y1 - 4);
    const m = new THREE.MeshLambertMaterial({ map: tex(c), emissiveMap: tex(e), emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true }); m.customProgramCacheKey = () => 'ilayfar'; m.onBeforeCompile = s => { s.uniforms.uSpin = uSpin; s.vertexShader = 'attribute vec3 aSpin; uniform float uSpin;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nif (aSpin.z > .5) { vec2 q = transformed.xy - aSpin.xy; float a = uSpin, c = cos(a), n = sin(a); transformed.xy = aSpin.xy + vec2(q.x * c - q.y * n, q.x * n + q.y * c); }'); };
    return FAR[k] = { k, n: 1, m, g: {}, type, liv };
  }
  const farPart = (f, gear, spin) => { const k = (gear ? 1 : 0) + (spin && T[f.type].prop ? 2 : 0); if (f.g[k]) return f.g[k]; const L = LIV[f.liv], names = { TIP: L.tip, ENG: L.engine, BASE: L.base, BELLY: L.belly, SPN: L.spin || '#e4e8eb' }; for (const n in names) hexC[n] = lin(names[n]).slice(); const g = f.g[k] = farGeo(f.type, f.liv, k & 1, k & 2); for (const n in names) delete hexC[n]; return g; };
  function makeFar(type, liv, o) {
    const f = farFor(type, liv), root = new THREE.Group(), u = root.userData; let gear = false, spin = true, dead = false; const mesh = new THREE.Mesh(farPart(f, false, true), f.m); mesh.name = 'far'; root.name = 'plane-' + type; root.add(mesh); f.used = 1; f.m.emissiveIntensity = Math.max(0, farNight);
    u.type = baseOf(type); u.lod = 3; u.livery = liv; u.reg = o.reg || ''; u.tris = mesh.geometry.userData.tris;
    u.update = (s, dt = 0, env = {}) => { s = s || {}; const gp = s.gearPos !== undefined ? s.gearPos : s.ctl && s.ctl.gear !== undefined ? s.ctl.gear : 0, e = s.eng && s.eng[0], sp = !e || (e.prop !== undefined ? e.prop : e.n1) > 15, gd = gp > .5; if (gd !== gear || sp !== spin) { gear = gd; spin = sp; mesh.geometry = farPart(f, gear, spin); }
      const n = env.night !== undefined ? env.night : typeof WX !== 'undefined' ? WX.night : 0; if (Math.abs(n - farNight) > .004) { farNight = n; for (const k in FAR) FAR[k].m.emissiveIntensity = n * n; } uSpin.value = (Date.now() % 60000) * .0131; };
    u.dispose = () => { if (dead) return; dead = true; if (root.parent) root.parent.remove(root); live.delete(root); if (--f.n <= 0 && !PLANES.keepFar) dropFar(f); }; live.add(root); return root;
  }
  function dropFar(f) { for (const k in f.g) f.g[k].dispose(); f.m.map.dispose(); f.m.emissiveMap.dispose(); f.m.dispose(); delete FAR[f.k]; }
  /** reflection colours follow the world's lights */
  function ambient(vw, night) {
    const H = vw && vw.hemi, f = vw && vw.scene && vw.scene.fog; if (H && f && f.color) { const k = H.intensity; U.uSky.value.copy(H.color).multiplyScalar(k * 1.15); U.uHor.value.copy(f.color).multiplyScalar(1.1); U.uGnd.value.copy(H.groundColor).multiplyScalar(k * .8); return; }
    const d = 1 - night, gl = typeof WX !== 'undefined' ? clamp((14000 - WX.vis) / 12000, 0, .85) : 0, el = typeof WX !== 'undefined' ? WX.sun.el : 50, gold = clamp(1 - Math.abs(el - 2) / 9, 0, 1) * (1 - gl);
    U.uSky.value.setRGB(lerp(.30, .62, gl), lerp(.48, .66, gl), lerp(.85, .72, gl)).multiplyScalar(.012 + .75 * d); U.uHor.value.setRGB(.82 + gold * .25, .86 - gold * .22, .92 - gold * .5).multiplyScalar(.02 + .85 * d); U.uGnd.value.setRGB(.20, .21, .18).multiplyScalar(.03 + .9 * d);
  }

  // ---------------------------------------------------------------- vapour: contrails behind the engines, vortices from the wing tips
  function makeTrail(rig, ac) {
    const X = rig.engs.map(q => [q.x, q.y, q.ze + 1]), NE = X.length, R = NE + 4, N = 48, pos = new Float32Array(N * R * 2 * 3), oth = new Float32Array(N * R * 2 * 3), al = new Float32Array(N * R * 2 * 2), idx = []; for (let r = 0; r < R; r++) for (let i = 0; i < N; i++) for (let s = 0; s < 2; s++) al[((r * N + i) * 2 + s) * 2 + 1] = s * 2 - 1; for (let r = 0; r < R; r++) for (let i = 0; i < N - 1; i++) { const a = (r * N + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aDir', new THREE.BufferAttribute(oth, 3)); g.setAttribute('aA', new THREE.BufferAttribute(al, 2)); const wd = new Float32Array(N * R * 2); g.setAttribute('aW', new THREE.BufferAttribute(wd, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(1, 1, 1) } }, vertexShader: 'attribute vec3 aDir; attribute vec2 aA; attribute float aW; varying vec2 vA; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vec3 d = (modelViewMatrix * vec4(aDir,0.)).xyz; vec3 n = normalize(cross(d, p.xyz) + vec3(1e-6)); p.xyz += n * aA.y * aW; vA = aA; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; varying vec2 vA; void main(){ float e = 1. - vA.y * vA.y; gl_FragColor = vec4(uC, vA.x * e * e);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 4; mesh.matrixAutoUpdate = false;
    // world-space history: x,y,z and strength of each source at each sample
    const H = Array.from({ length: R }, () => new Float64Array(N * 4)); let n = 0, acc = 0, was = 0; const p = new V3(), q = new THREE.Quaternion(), A2 = { k: 0, t: 0 }, src = [...X, [-rig.tip[0], rig.tip[1], rig.tip[2]], [rig.tip[0], rig.tip[1], rig.tip[2]], ...[-1, 1].map(k => { const t = T[rig.type], x = t.flapOut[1], q = rig.W.at(x); return [k * x, q.y - q.c * .06, q.z + q.c * 1.05]; })];
    // cloud that flashes over the wing under load in humid air: one soft sheet per wing
    const SG = new Geo(), W = rig.W, wx = [], half = W.half; for (const k of [-1, 1]) for (const lay of [.35, 1]) SG.grid(Array.from({ length: 11 }, (z, i) => { const x = lerp(W.root + .4, W.end * .9, i / 10), q = W.at(x); return Array.from({ length: 7 }, (y, j) => { const u = lerp(.06, 1.12, j / 6), h = foilU(Math.min(u, 1), q.tc) + .012 + .085 * lay * Math.pow(Math.sin(PI * j / 6), .7) * (1 - .4 * i / 10); wx.push(Math.sin(PI * Math.pow(j / 6, .75)) * Math.sin(PI * Math.pow(clamp(i / 10, .001, .999), .6)), i / 10 * k, j / 6); return secP(q, u, h, k); }); }), { out: [0, 1, 0], flex: 'x' });
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SG.p), 3)); sg.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(wx), 3)); sg.setIndex(SG.i); const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: m.uniforms.uC, uK: { value: 0 }, uT: { value: 0 }, uF: { value: new THREE.Vector3(rig.flexK[0], rig.flexK[1], 0) } }, vertexShader: 'attribute vec3 aS; uniform vec3 uF; varying vec3 vS; void main(){ vS = aS; vec3 p = position; float f = max(0., abs(p.x) - uF.x) / uF.y; p.y += uF.z * f * f; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform vec3 uC; uniform float uK; uniform float uT; varying vec3 vS; float n(vec2 p){ return .5 + .25 * sin(p.x * 3.1 + sin(p.y * 2.3 + uT * 9.)) + .25 * sin(p.y * 5.7 - uT * 23. + sin(p.x * 7.)); } void main(){ float q = n(vec2(vS.y * 9., vS.z * 2.)) * .6 + n(vec2(vS.y * 31., vS.z * 3. + 4.)) * .4; gl_FragColor = vec4(uC, clamp(vS.x * uK * (.35 + 1.1 * q), 0., .8));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' }); const sheet = new THREE.Mesh(sg, sm); sheet.visible = false; sheet.renderOrder = 4;
    const tint = night => { const c = m.uniforms.uC.value, H = typeof V !== 'undefined' && V.hemi, W = typeof WORLD !== 'undefined' && WORLD.U; if (H && W && W.uSunC) { const a = H.color, b = W.uSunC.value; c.setRGB(Math.min(.95, a.r * 1.1 + b.r * .5), Math.min(.95, a.g * 1.1 + b.g * .5), Math.min(.95, a.b * 1.1 + b.b * .5)); } else c.setScalar(lerp(.95, .05, night)); };
    return { mesh, sheet, step(s, dt, env, flex, night) {
      const alt = s.y || 0, ias = s.ias || 0, moist = env.hum !== undefined ? env.hum : typeof WX !== 'undefined' ? clamp((9000 - WX.vis) / 9000, 0, 1) * .7 + WX.rain * .5 + (WX.inCloud ? WX.inCloud(alt) * .4 : 0) + (WX.T > 12 && WX.sun && WX.sun.az < 180 && WX.sun.el < 18 ? .12 : 0) : 0, n1 = s.eng && s.eng[0] ? s.eng[0].n1 : 0;
      const con = s.gnd ? 0 : sstep(7900, 8900, alt) * sstep(30, 55, n1), load = s.gnd ? 0 : clamp((s.aoa || 0) / 9 * (s.nz || 1) - .35, 0, 1) * sstep(90, 125, ias), vor = clamp(load * (moist * 1.3 + .12) - .08, 0, .6), fe = s.gnd ? 0 : clamp(+s.flapPos || 0, 0, 1) * clamp(moist * 1.1 - .22, 0, .6) * sstep(80, 115, ias), any = Math.max(con, vor, fe), sk = s.gnd ? 0 : clamp((clamp((s.aoa || 0) / 10, 0, 1.4) * (s.nz === undefined ? 1 : s.nz) - .55) * (moist * 1.7 + .05) - .10 + Math.max(0, (s.nz || 1) - 1.7) * .4, 0, 1) * sstep(110, 145, ias);
      A2.k += (sk - A2.k) * Math.min(1, dt * 5); A2.t += dt; sheet.visible = A2.k > .02; if (sheet.visible) { sm.uniforms.uK.value = A2.k; sm.uniforms.uT.value = A2.t % 100; sm.uniforms.uF.value.z = flex; tint(night); }
      if (!s.q || (any < .01 && was < .01)) { mesh.visible = false; n = 0; was = 0; return; } was = Math.max(any, was - dt / 9); const v = Math.max(30, (s.tas || ias) * KT), step = con > .01 ? .55 : .06; acc += dt; q.set(s.q.x, s.q.y, s.q.z, s.q.w);
      const put = k => { for (let r = 0; r < R; r++) { p.set(src[r][0], src[r][1] + (r >= NE ? flex : 0), src[r][2]).applyQuaternion(q); const h = H[r]; h[k * 4] = s.x + p.x; h[k * 4 + 1] = s.y + p.y; h[k * 4 + 2] = s.z + p.z; h[k * 4 + 3] = r < NE ? con : r < NE + 2 ? vor : fe; } };
      if (n && Math.hypot(H[0][0] - s.x, H[0][1] - s.y, H[0][2] - s.z) > 900) n = 0;                 // the aircraft was moved: start again
      if (!n || acc >= step) { acc = 0; for (let r = 0; r < R; r++) H[r].copyWithin(4, 0, (N - 1) * 4); n = Math.min(N, n + 1); if (n === 1) { put(1); n = 2; } } put(0);
      for (let r = 0; r < R; r++) { const h = H[r]; for (let i = 0; i < N; i++) { const j = Math.min(i, n - 1), k = j * 4, a = Math.max(0, j - 1) * 4, b = Math.min(n - 1, j + 1) * 4, age = j * step, f = 1 - j / Math.max(2, n - 1), st = h[k + 3], w = r < NE ? .5 + age * .55 * (1 + age * .02) : .05 + age * .12, op = r < NE ? .8 * sstep(.05, .5, age + acc) * Math.pow(f, .8) : .55 * f * f; for (let e = 0; e < 2; e++) { const o = ((r * N + i) * 2 + e), c = o * 3; pos[c] = h[k] - s.x; pos[c + 1] = h[k + 1] - s.y - (r < NE ? age * .5 : 0); pos[c + 2] = h[k + 2] - s.z; oth[c] = h[a] - h[b]; oth[c + 1] = h[a + 1] - h[b + 1]; oth[c + 2] = h[a + 2] - h[b + 2]; al[o * 2] = st * op; wd[o] = w; } } }
      for (const a of ['position', 'aDir', 'aA', 'aW']) g.attributes[a].needsUpdate = true; tint(night); q.set(-s.q.x, -s.q.y, -s.q.z, s.q.w); mesh.matrix.makeRotationFromQuaternion(q); mesh.visible = true;
    } };
  }

  // ================================================================ menu pictures
  const TH = {}, LAMP = {};
  /** canvas with the aircraft on a transparent ground; w,h in pixels; rendered once and cached */
  function thumb(type, w = 480, h = 220, livery = 'ilay') {
    if (outside(type) && CRAFTS.thumb) { const c = CRAFTS.thumb(type, w, h, livery); if (c) return c; }
    if (!T[type]) type = 'at76'; if (LIV[livery] && LIV[livery].cargo) type = cargoOf(type);
    const k = [type, w, h, livery].join(); if (TH[k]) return TH[k]; const out = canvas(w, h), x = out.getContext('2d'); let r = null;
    try {
      r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(w, h, false); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.setClearColor(0, 0); const sc = new THREE.Scene(), pl = make(type, { lod: 0, livery }), cam = new THREE.PerspectiveCamera(12, w / h, 10, 2000), sun = new THREE.DirectionalLight(0xfff4e2, 1.7); sun.position.set(-60, 80, -50); sc.add(sun, new THREE.HemisphereLight(0xcfe2ff, 0x6a6f70, 1.0), pl);
      const keep = [U.uSky.value.clone(), U.uHor.value.clone(), U.uGnd.value.clone()]; pl.userData.update({ gearPos: 1, gnd: true, lt: { nav: 1 }, door: 0 }, 0, { night: 0, shadow: false, hum: 0 }); U.uSky.value.setRGB(.3, .48, .8); U.uHor.value.setRGB(.8, .85, .9); U.uGnd.value.setRGB(.2, .2, .19);
      const L = AX(type).len, D = L * 1.02 / (2 * Math.tan(6 * D2R)) / Math.min(w / h, 2.6) * (w / h > 2.6 ? 1 : 1), dir = new V3(-.86, .16, -.5).normalize(), mid = T[type].nose + T[type].L * .5; cam.position.copy(dir).multiplyScalar(D * Math.max(1, 2.05 / 1)).add(v1.set(0, .5, mid)); cam.lookAt(0, AX(type).hgt * .10, mid); r.render(sc, cam);
      // crop to the picture and centre it
      const c2 = canvas(w, h), y = c2.getContext('2d'); y.drawImage(r.domElement, 0, 0); const d = y.getImageData(0, 0, w, h).data; let a = w, b = 0, e = h, f = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 20) { if (i < a) a = i; if (i > b) b = i; if (j < e) e = j; if (j > f) f = j; }
      if (b > a) { const zoom = Math.min(w * .96 / (b - a), h * .92 / (f - e)); cam.setViewOffset(w, h, (a + b) / 2 - w / 2 / zoom, (e + f) / 2 - h / 2 / zoom, w / zoom, h / zoom); r.render(sc, cam); x.drawImage(r.domElement, 0, 0); }
      pl.userData.dispose(); U.uSky.value.copy(keep[0]); U.uHor.value.copy(keep[1]); U.uGnd.value.copy(keep[2]);
    } catch (e) { side2d(x, type, w, h, LIV[livery] || LIV.ilay); } finally { if (r) { r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); } }
    return TH[k] = out;
  }
  /** plain side view, used only when no second WebGL context can be made */
  function side2d(x, type, w, h, L) { const t = T[type], F = fus(type), sc = Math.min(w * .94 / AX(type).len, h * .9 / AX(type).hgt), X = s => (w - AX(type).len * sc) / 2 + s * sc, Y = y => h * .95 - (y + t.yF + AX(type).yG) * sc; const f = t.fin; x.fillStyle = L.tail; x.beginPath(); x.moveTo(X(f.z0), Y(f.y0)); x.lineTo(X(f.z1), Y(f.y1)); x.lineTo(X(f.z1 + f.c1), Y(f.y1)); x.lineTo(X(f.z0 + f.c0), Y(f.y0)); x.fill(); emblem(x, L.emblem, X((f.z0 + f.z1) / 2 + f.c0 * .4), Y((f.y0 + f.y1) / 2 - .4), (f.y1 - f.y0) * .2 * sc, L); x.fillStyle = L.base; x.beginPath(); for (let i = 0; i <= 80; i++) { const s = t.L * i / 80; x.lineTo(X(s), Y(F.at(s).t)); } for (let i = 80; i >= 0; i--) { const s = t.L * i / 80; x.lineTo(X(s), Y(F.at(s).b)); } x.fill(); const E = t.eng, r = E.rm || .55; x.fillStyle = L.engine; for (const q of engsOf(type)) x.fillRect(X(q.z0 - t.nose), Y(q.y - t.yF + r), (E.L || 5) * sc, 2 * r * sc); }

  return {
    make, thumb, types: Object.keys(T), liveries: LIV, LIV, T, live,
    /** lamps for aircraft drawn by somebody else: [{p:[x,y,z], c:[r,g,b], d:[x,y,z], cs, k:'nav'|'strobe'|'beacon'|'land'|'taxi', fx}] in body coordinates */
    lamps(type) { if (LAMP[type]) return LAMP[type]; if (!T[type]) return []; const t = T[type], W = wingOf(type), e = W.tips[W.tips.length - 1], a = AX(type); return LAMP[type] = lampsOf(type, { W, F: fus(type), tip: [e.x, e.y, e.z + e.c * .7], gear: { steerY: lerp(t.yF + fus(type).at(a.zN - t.nose).b + .55, -a.yG + t.gear.rn, .52) } }, false); },
    /** true: the shared far models stay in memory when the last aircraft of a kind leaves (no hitch when the next one comes); dispose() clears them */
    keepFar: true,
    /** how the state measures things, matched to fdm.js: flapUnit 'frac' (share of full flap) | 'deg' | 'index'; order of S.comp and S.wow = nose, left, right */
    flapUnit: 'frac', noseIdx: 0, mainIdx: [1, 2],
    dispose() { for (const g of [...live]) g.userData.dispose(); for (const k in TH) delete TH[k]; for (const k in FAR) dropFar(FAR[k]); }
  };
})();
