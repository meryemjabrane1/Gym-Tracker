/* ============================================================
   DRAWN ILLUSTRATIONS
   ------------------------------------------------------------
   Simple two-frame figure drawings (start → finish) for the
   exercises that have no matching photo. Each frame is a list
   of joint coordinates in a 200 × 140 box.
     far: true  → limb on the far side (drawn lighter)
     hl:  true  → the limb that does the work (accent colour)
   ============================================================ */

const ILLUS = {

  birddog: {
    floor: 128,
    frames: [
      {
        head: [137, 72],
        torso: [[124, 80], [76, 82]],
        limbs: [
          { p: [[124, 80], [125, 103], [126, 126]], far: 1 },
          { p: [[76, 82], [76, 126], [46, 126]], far: 1 },
          { p: [[122, 82], [122, 104], [122, 126]] },
          { p: [[74, 84], [74, 126], [44, 126]] }
        ]
      },
      {
        head: [137, 72],
        torso: [[124, 80], [76, 82]],
        limbs: [
          { p: [[124, 80], [148, 76], [172, 72]], far: 1, hl: 1 },
          { p: [[76, 82], [76, 126], [46, 126]], far: 1 },
          { p: [[122, 82], [122, 104], [122, 126]] },
          { p: [[74, 84], [48, 82], [20, 80]], hl: 1 }
        ]
      }
    ]
  },

  hip9090: {
    floor: 128,
    labels: ["Knees left", "Knees right"],
    frames: [
      {
        head: [100, 44],
        torso: [[100, 58], [100, 104]],
        limbs: [
          { p: [[86, 62], [114, 62]], w: 9 },
          { p: [[86, 64], [80, 86], [80, 108]], far: 1 },
          { p: [[114, 64], [120, 86], [120, 108]], far: 1 },
          { p: [[92, 106], [108, 106]], w: 9 },
          { p: [[108, 106], [146, 112], [166, 124]], far: 1 },
          { p: [[92, 106], [54, 116], [90, 126]], hl: 1 }
        ]
      },
      {
        head: [100, 44],
        torso: [[100, 58], [100, 104]],
        limbs: [
          { p: [[86, 62], [114, 62]], w: 9 },
          { p: [[86, 64], [80, 86], [80, 108]], far: 1 },
          { p: [[114, 64], [120, 86], [120, 108]], far: 1 },
          { p: [[92, 106], [108, 106]], w: 9 },
          { p: [[92, 106], [54, 112], [34, 124]], far: 1 },
          { p: [[108, 106], [146, 116], [110, 126]], hl: 1 }
        ]
      }
    ]
  },

  clamshell: {
    floor: 130,
    frames: [
      {
        head: [32, 92],
        torso: [[44, 98], [110, 100]],
        limbs: [
          { p: [[46, 104], [34, 118], [22, 104]], far: 1 },
          { p: [[110, 102], [140, 120], [112, 127]], far: 1 },
          { p: [[48, 96], [76, 92], [102, 96]] },
          { p: [[110, 99], [139, 116], [112, 124]], hl: 1 }
        ],
        over: '<line class="fig-band" x1="139" y1="116" x2="140" y2="121"/>'
      },
      {
        head: [32, 92],
        torso: [[44, 98], [110, 100]],
        limbs: [
          { p: [[46, 104], [34, 118], [22, 104]], far: 1 },
          { p: [[110, 102], [140, 120], [112, 127]], far: 1 },
          { p: [[48, 96], [76, 92], [102, 96]] },
          { p: [[110, 99], [132, 82], [112, 124]], hl: 1 }
        ],
        over: '<line class="fig-band" x1="132" y1="82" x2="140" y2="120"/>'
      }
    ]
  },

  figure4: {
    floor: 126,
    labels: ["Cross", "Pull gently"],
    frames: [
      {
        head: [26, 112],
        torso: [[38, 116], [96, 118]],
        limbs: [
          { p: [[96, 118], [124, 88], [150, 124]], far: 1 },
          { p: [[42, 118], [62, 122], [80, 124]] },
          { p: [[96, 117], [136, 108], [124, 90]], hl: 1 }
        ]
      },
      {
        head: [26, 112],
        torso: [[38, 116], [96, 118]],
        limbs: [
          { p: [[96, 118], [112, 82], [140, 78]], far: 1 },
          { p: [[96, 117], [128, 100], [114, 84]], hl: 1 },
          { p: [[42, 116], [72, 100], [106, 92]] }
        ]
      }
    ]
  },

  breathing: {
    floor: 126,
    labels: ["Breathe out", "Breathe in"],
    frames: [
      {
        head: [28, 112],
        torso: [[40, 116], [104, 118]],
        limbs: [
          { p: [[104, 118], [130, 90], [156, 124]], far: 1 },
          { p: [[44, 114], [52, 100], [60, 106]], far: 1 },
          { p: [[104, 118], [128, 90], [154, 124]] },
          { p: [[46, 116], [70, 106], [84, 108]] }
        ],
        over: '<path class="fig-belly" d="M66 113 Q82 108 98 114"/>'
      },
      {
        head: [28, 112],
        torso: [[40, 116], [104, 118]],
        limbs: [
          { p: [[104, 118], [130, 90], [156, 124]], far: 1 },
          { p: [[44, 114], [52, 100], [60, 106]], far: 1 },
          { p: [[104, 118], [128, 90], [154, 124]] },
          { p: [[46, 116], [70, 98], [84, 99]] }
        ],
        over: '<path class="fig-belly hl" d="M64 113 Q82 92 100 114"/>'
      }
    ]
  },

  quadstretch: {
    floor: 128,
    props: '<line class="fig-prop" x1="146" y1="14" x2="146" y2="128"/>',
    frames: [
      {
        head: [100, 20],
        torso: [[100, 32], [100, 76]],
        limbs: [
          { p: [[100, 36], [122, 48], [144, 52]], far: 1 },
          { p: [[100, 76], [101, 102], [101, 126], [110, 126]], far: 1 },
          { p: [[100, 76], [99, 102], [99, 126], [108, 126]], hl: 1 },
          { p: [[100, 36], [98, 58], [97, 78]] }
        ]
      },
      {
        head: [100, 20],
        torso: [[100, 32], [100, 76]],
        limbs: [
          { p: [[100, 36], [122, 48], [144, 52]], far: 1 },
          { p: [[100, 76], [101, 102], [101, 126], [110, 126]], far: 1 },
          { p: [[100, 76], [100, 104], [82, 84]], hl: 1 },
          { p: [[100, 36], [90, 58], [82, 82]] }
        ]
      }
    ]
  },

  hipir: {
    floor: 128,
    props: '<rect class="fig-machine" x="8" y="8" width="18" height="120" rx="3"/><circle class="fig-machine" cx="28" cy="116" r="4"/>',
    labels: ["Start", "Rotate out"],
    frames: [
      {
        head: [104, 18],
        torso: [[104, 30], [104, 74]],
        under: '<line class="fig-cable" x1="28" y1="116" x2="116" y2="114"/>',
        limbs: [
          { p: [[90, 34], [118, 34]], w: 9 },
          { p: [[96, 76], [112, 76]], w: 9 },
          { p: [[96, 76], [95, 102], [95, 126]], far: 1 },
          { p: [[90, 36], [62, 48], [28, 54]] },
          { p: [[118, 36], [130, 56], [114, 72]] },
          { p: [[112, 76], [116, 88], [116, 116]], hl: 1 }
        ],
        over: '<circle class="fig-joint" cx="116" cy="88" r="5"/>'
      },
      {
        head: [104, 18],
        torso: [[104, 30], [104, 74]],
        under: '<line class="fig-cable" x1="28" y1="116" x2="140" y2="108"/>',
        limbs: [
          { p: [[90, 34], [118, 34]], w: 9 },
          { p: [[96, 76], [112, 76]], w: 9 },
          { p: [[96, 76], [95, 102], [95, 126]], far: 1 },
          { p: [[90, 36], [62, 48], [28, 54]] },
          { p: [[118, 36], [130, 56], [114, 72]] },
          { p: [[112, 76], [116, 88], [140, 110]], hl: 1 }
        ],
        over: '<circle class="fig-joint" cx="116" cy="88" r="5"/>'
      }
    ]
  },

  hipabd: {
    floor: 128,
    props: '<rect class="fig-machine" x="8" y="8" width="18" height="120" rx="3"/><circle class="fig-machine" cx="28" cy="118" r="4"/>',
    frames: [
      {
        head: [104, 18],
        torso: [[104, 30], [104, 74]],
        under: '<line class="fig-cable" x1="28" y1="118" x2="106" y2="122"/>',
        limbs: [
          { p: [[90, 34], [118, 34]], w: 9 },
          { p: [[96, 76], [112, 76]], w: 9 },
          { p: [[96, 76], [95, 102], [95, 126]], far: 1 },
          { p: [[90, 36], [62, 48], [28, 54]] },
          { p: [[118, 36], [130, 56], [114, 72]] },
          { p: [[112, 76], [110, 102], [106, 124]], hl: 1 }
        ]
      },
      {
        head: [104, 18],
        torso: [[104, 30], [104, 74]],
        under: '<line class="fig-cable" x1="28" y1="118" x2="140" y2="120"/>',
        limbs: [
          { p: [[90, 34], [118, 34]], w: 9 },
          { p: [[96, 76], [112, 76]], w: 9 },
          { p: [[96, 76], [95, 102], [95, 126]], far: 1 },
          { p: [[90, 36], [62, 48], [28, 54]] },
          { p: [[118, 36], [130, 56], [114, 72]] },
          { p: [[112, 76], [126, 100], [140, 120]], hl: 1 }
        ]
      }
    ]
  },

  hkrow: {
    floor: 128,
    props: '<rect class="fig-machine" x="178" y="10" width="16" height="118" rx="3"/><circle class="fig-machine" cx="176" cy="58" r="4"/>',
    frames: [
      {
        head: [93, 22],
        torso: [[92, 36], [90, 80]],
        under: '<line class="fig-cable" x1="176" y1="58" x2="142" y2="58"/>',
        limbs: [
          { p: [[92, 40], [96, 60], [98, 78]], far: 1 },
          { p: [[90, 80], [118, 82], [118, 126], [128, 126]], far: 1 },
          { p: [[90, 80], [90, 126], [62, 126]] },
          { p: [[92, 40], [118, 50], [142, 58]], hl: 1 }
        ]
      },
      {
        head: [93, 22],
        torso: [[92, 36], [90, 80]],
        under: '<line class="fig-cable" x1="176" y1="58" x2="96" y2="60"/>',
        limbs: [
          { p: [[92, 40], [96, 60], [98, 78]], far: 1 },
          { p: [[90, 80], [118, 82], [118, 126], [128, 126]], far: 1 },
          { p: [[90, 80], [90, 126], [62, 126]] },
          { p: [[92, 40], [70, 56], [96, 60]], hl: 1 }
        ]
      }
    ]
  },

  sideplank: {
    floor: 128,
    labels: ["Hold", "Lift top leg"],
    frames: [
      {
        head: [30, 82],
        torso: [[44, 92], [100, 106]],
        limbs: [
          { p: [[44, 94], [40, 126], [64, 126]], far: 1 },
          { p: [[100, 106], [136, 115], [170, 124]], far: 1 },
          { p: [[100, 104], [136, 112], [170, 121]], hl: 1 },
          { p: [[46, 90], [66, 80], [90, 98]] }
        ]
      },
      {
        head: [30, 82],
        torso: [[44, 92], [100, 106]],
        limbs: [
          { p: [[44, 94], [40, 126], [64, 126]], far: 1 },
          { p: [[100, 106], [136, 115], [170, 124]], far: 1 },
          { p: [[100, 104], [136, 94], [170, 86]], hl: 1 },
          { p: [[46, 90], [66, 80], [90, 98]] }
        ]
      }
    ]
  }
};

/* Turns one frame into SVG markup */
function illusFrameSVG(frame) {
  const pts = (p) => p.map(([x, y]) => `${x},${y}`).join(" ");
  let s = frame.under || "";
  const far = frame.limbs.filter((l) => l.far);
  const near = frame.limbs.filter((l) => !l.far);
  far.forEach((l) => {
    s += `<polyline class="fig-limb far${l.hl ? " hl" : ""}" stroke-width="${l.w || 7}" points="${pts(l.p)}"/>`;
  });
  s += `<polyline class="fig-limb torso" stroke-width="11" points="${pts(frame.torso)}"/>`;
  s += `<circle class="fig-head" cx="${frame.head[0]}" cy="${frame.head[1]}" r="10"/>`;
  near.forEach((l) => {
    s += `<polyline class="fig-limb${l.hl ? " hl" : ""}" stroke-width="${l.w || 7}" points="${pts(l.p)}"/>`;
  });
  s += frame.over || "";
  return s;
}

/* Full two-frame SVG; frames fade between each other via CSS */
function illusSVG(key, label) {
  const def = ILLUS[key];
  if (!def) return "";
  const floor = `<line class="fig-floor" x1="0" y1="${def.floor + 2}" x2="200" y2="${def.floor + 2}"/>`;
  return `<svg class="illus" viewBox="0 0 200 140" role="img" aria-label="${label || "Exercise illustration"}">
    ${floor}${def.props || ""}
    <g class="m-a">${illusFrameSVG(def.frames[0])}</g>
    <g class="m-b">${illusFrameSVG(def.frames[1])}</g>
  </svg>`;
}
