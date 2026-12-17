/* =========================================================
   Geometry Field Guide — Interactive Flowchart & Shape Lab
   ========================================================= */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------
     Sticky Header Scroll State
     ------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const updateHeaderScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  /* -------------------------------------------------------
     Interactive Shape Studio State (Base triangle: 3 cm x 4 cm)
     ------------------------------------------------------- */
  const state = {
    rotate: 90,   // degrees
    scale: 1,     // uniform scale factor
    stretch: 1,   // horizontal stretch factor
    flip: false   // horizontal reflection
  };

  const PRESETS = {
    congruent: {
      rotate: 90,
      scale: 1,
      stretch: 1,
      flip: false,
      caption: 'Rotated 90°',
      note: 'The triangle has been rotated, but its shape and size have not changed.'
    },
    similar: {
      rotate: 0,
      scale: 2,
      stretch: 1,
      flip: false,
      caption: 'Enlarged by scale factor 2',
      note: 'The triangle has been enlarged by a scale factor of 2. Its proportions remain the same.'
    },
    neither: {
      rotate: 0,
      scale: 1,
      stretch: 1.5,
      flip: false,
      caption: 'Stretched horizontally',
      note: 'The triangle has been stretched horizontally. Its proportions and some of its angles have changed.'
    }
  };

  // DOM Elements
  const ctrlRotate = document.getElementById('ctrl-rotate');
  const ctrlScale = document.getElementById('ctrl-scale');
  const ctrlStretch = document.getElementById('ctrl-stretch');
  const ctrlFlip = document.getElementById('ctrl-flip');
  const outRotate = document.getElementById('out-rotate');
  const outScale = document.getElementById('out-scale');
  const outStretch = document.getElementById('out-stretch');
  const resetBtn = document.getElementById('reset-studio');

  const segments = document.querySelectorAll('.segment[data-preset]');
  const flowButtons = document.querySelectorAll('[data-select-outcome]');
  const exampleLoadButtons = document.querySelectorAll('[data-load-preset]');

  const transPoly = document.getElementById('trans-poly');
  const transRightAngle = document.getElementById('trans-right-angle');
  const transDimA = document.getElementById('trans-dim-a');
  const transDimB = document.getElementById('trans-dim-b');
  const transCaption = document.getElementById('trans-caption');
  const transAngleReadout = document.getElementById('trans-angle-readout');

  const verdictBar = document.getElementById('verdict-bar');
  const verdictTitle = document.getElementById('verdict-title');
  const verdictDesc = document.getElementById('verdict-desc');
  const checkShape = document.getElementById('check-shape');
  const checkSize = document.getElementById('check-size');

  // Flowchart elements
  const flowEls = {
    q1: document.getElementById('node-q1'),
    q2: document.getElementById('node-q2'),
    similar: document.getElementById('node-similar'),
    neither: document.getElementById('node-neither'),
    congruent: document.getElementById('node-congruent'),
    similarOnly: document.getElementById('node-similar-only'),
    lineQ1Stem: document.getElementById('line-q1-stem'),
    lineQ1Yes: document.getElementById('line-q1-yes'),
    lineQ1No: document.getElementById('line-q1-no'),
    lineSimQ2: document.getElementById('line-similar-q2'),
    lineQ2Stem: document.getElementById('line-q2-stem'),
    lineQ2Yes: document.getElementById('line-q2-yes'),
    lineQ2No: document.getElementById('line-q2-no'),
    labelQ1Yes: document.getElementById('label-q1-yes'),
    labelQ1No: document.getElementById('label-q1-no'),
    labelQ2Yes: document.getElementById('label-q2-yes'),
    labelQ2No: document.getElementById('label-q2-no')
  };

  function formatCm(val) {
    const rounded = Math.round(val * 100) / 100;
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} cm`;
  }

  function classifyState() {
    const sameShape = Math.abs(state.stretch - 1) < 0.001;
    const sameSize = sameShape && Math.abs(state.scale - 1) < 0.001;
    if (sameShape && sameSize) return 'congruent';
    if (sameShape && !sameSize) return 'similar';
    return 'neither';
  }

  function buildDynamicDescription(outcome) {
    // Check if matching one of the 3 exact presets
    if (
      state.rotate === 90 &&
      state.scale === 1 &&
      state.stretch === 1 &&
      !state.flip
    ) {
      return PRESETS.congruent.note;
    }
    if (
      state.rotate === 0 &&
      state.scale === 2 &&
      state.stretch === 1 &&
      !state.flip
    ) {
      return PRESETS.similar.note;
    }
    if (
      state.rotate === 0 &&
      state.scale === 1 &&
      state.stretch === 1.5 &&
      !state.flip
    ) {
      return PRESETS.neither.note;
    }

    if (outcome === 'congruent') {
      const actions = [];
      if (state.flip) actions.push('flipped');
      if (state.rotate % 360 !== 0) actions.push(`rotated ${state.rotate}°`);
      if (actions.length === 0) {
        return 'No change applied. Both triangles have identical angles and side lengths.';
      }
      return `The triangle has been ${actions.join(' and ')}, keeping both its shape and size unchanged.`;
    }

    if (outcome === 'similar') {
      const verb = state.scale > 1 ? 'enlarged' : 'shrunk';
      return `The triangle has been ${verb} by a scale factor of ${state.scale}. All angles remain equal.`;
    }

    return 'Stretching in one direction alters the ratio of the legs, changing the acute angles.';
  }

  function buildDynamicCaption() {
    const parts = [];
    if (state.stretch > 1) parts.push(`Stretched ${state.stretch}x`);
    if (state.scale !== 1) parts.push(`Scale ${state.scale}x`);
    if (state.rotate % 360 !== 0) parts.push(`Rotated ${state.rotate}°`);
    if (state.flip) parts.push('Flipped');
    return parts.length > 0 ? parts.join(', ') : 'Unchanged copy';
  }

  function updateFlowchart(outcome) {
    // Clear previous state classes
    Object.values(flowEls).forEach((el) => {
      if (!el) return;
      el.classList.remove(
        'is-active',
        'is-dimmed',
        'is-active-yes',
        'is-active-blue',
        'is-active-no'
      );
    });

    flowEls.q1.classList.add('is-active');

    if (outcome === 'congruent') {
      flowEls.lineQ1Stem.classList.add('is-active-yes');
      flowEls.lineQ1Yes.classList.add('is-active-yes');
      flowEls.labelQ1No.classList.add('is-dimmed');
      flowEls.similar.classList.add('is-active');
      flowEls.neither.classList.add('is-dimmed');

      flowEls.lineSimQ2.classList.add('is-active-yes');
      flowEls.q2.classList.add('is-active');

      flowEls.lineQ2Stem.classList.add('is-active-yes');
      flowEls.lineQ2Yes.classList.add('is-active-yes');
      flowEls.labelQ2No.classList.add('is-dimmed');
      flowEls.congruent.classList.add('is-active');
      flowEls.similarOnly.classList.add('is-dimmed');
    } else if (outcome === 'similar') {
      flowEls.lineQ1Stem.classList.add('is-active-blue');
      flowEls.lineQ1Yes.classList.add('is-active-blue');
      flowEls.labelQ1No.classList.add('is-dimmed');
      flowEls.similar.classList.add('is-active');
      flowEls.neither.classList.add('is-dimmed');

      flowEls.lineSimQ2.classList.add('is-active-blue');
      flowEls.q2.classList.add('is-active');

      flowEls.lineQ2Stem.classList.add('is-active-no');
      flowEls.lineQ2No.classList.add('is-active-no');
      flowEls.labelQ2Yes.classList.add('is-dimmed');
      flowEls.similarOnly.classList.add('is-active');
      flowEls.congruent.classList.add('is-dimmed');
    } else {
      flowEls.lineQ1Stem.classList.add('is-active-no');
      flowEls.lineQ1No.classList.add('is-active-no');
      flowEls.labelQ1Yes.classList.add('is-dimmed');
      flowEls.neither.classList.add('is-active');

      flowEls.similar.classList.add('is-dimmed');
      flowEls.q2.classList.add('is-dimmed');
      flowEls.congruent.classList.add('is-dimmed');
      flowEls.similarOnly.classList.add('is-dimmed');
      flowEls.labelQ2Yes.classList.add('is-dimmed');
      flowEls.labelQ2No.classList.add('is-dimmed');
    }
  }

  function updateSegmentedControl(outcome) {
    segments.forEach((seg) => {
      const match = seg.dataset.preset === outcome;
      seg.classList.toggle('is-selected', match);
      seg.setAttribute('aria-selected', match ? 'true' : 'false');
    });
  }

  function renderStudio() {
    const outcome = classifyState();

    // Update control outputs
    outRotate.textContent = `${state.rotate}°`;
    outScale.textContent = `${state.scale.toFixed(2).replace(/\.00$/, '.0')}x`;
    outStretch.textContent = `${state.stretch.toFixed(2).replace(/\.00$/, '.0')}x`;

    // Base geometry in cm: height = 3, width = 4
    const legVertCm = 3 * state.scale;
    const legHorizCm = 4 * state.scale * state.stretch;

    // Fit nicely inside right half of SVG (x: 230..540, y: 48..236)
    // Scale 1 cm -> px dynamically so 6x8 fits comfortably while remaining visibly larger than 3x4
    const pxPerCm = 20;
    const w = legHorizCm * pxPerCm;
    const h = legVertCm * pxPerCm;

    // Local coordinates centered around bounding box center
    // Right angle at A = (0, 0), B = (w, 0), C = (0, -h)
    const rawPts = [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: 0, y: -h }
    ];

    // Apply flip around vertical midline before rotation
    const flippedPts = rawPts.map((p) => ({
      x: state.flip ? w - p.x : p.x,
      y: p.y
    }));

    // Rotate around triangle centroid for balanced visual placement
    const cxLocal = (flippedPts[0].x + flippedPts[1].x + flippedPts[2].x) / 3;
    const cyLocal = (flippedPts[0].y + flippedPts[1].y + flippedPts[2].y) / 3;
    const rad = (state.rotate * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const rotPts = flippedPts.map((p) => {
      const dx = p.x - cxLocal;
      const dy = p.y - cyLocal;
      return {
        x: dx * cos - dy * sin,
        y: dx * sin + dy * cos
      };
    });

    // Compute bounding box and center into stage target center (388, 146)
    const xs = rotPts.map((p) => p.x);
    const ys = rotPts.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const boxW = maxX - minX;
    const boxH = maxY - minY;

    // Soft containment clamp if very large rotated+stretched triangle approaches edges
    const maxAllowedW = 240;
    const maxAllowedH = 166;
    const fit = Math.min(1, maxAllowedW / Math.max(boxW, 1), maxAllowedH / Math.max(boxH, 1));

    const targetCx = 388;
    const targetCy = 144;
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;

    const pts = rotPts.map((p) => ({
      x: targetCx + (p.x - midX) * fit,
      y: targetCy + (p.y - midY) * fit
    }));

    // Render polygon
    transPoly.setAttribute(
      'points',
      pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    );
    transPoly.classList.remove('state-similar', 'state-neither');
    if (outcome === 'similar') transPoly.classList.add('state-similar');
    if (outcome === 'neither') transPoly.classList.add('state-neither');

    // Right angle marker at pts[0] using unit vectors along edges 0->1 and 0->2
    const u1x = pts[1].x - pts[0].x;
    const u1y = pts[1].y - pts[0].y;
    const l1 = Math.hypot(u1x, u1y) || 1;
    const u2x = pts[2].x - pts[0].x;
    const u2y = pts[2].y - pts[0].y;
    const l2 = Math.hypot(u2x, u2y) || 1;

    const mk = Math.min(12, l1 * 0.22, l2 * 0.22);
    const p1 = { x: pts[0].x + (u1x / l1) * mk, y: pts[0].y + (u1y / l1) * mk };
    const p2 = { x: pts[0].x + (u2x / l2) * mk, y: pts[0].y + (u2y / l2) * mk };
    const pCorner = { x: p1.x + (u2x / l2) * mk, y: p1.y + (u2y / l2) * mk };
    transRightAngle.setAttribute(
      'd',
      `M ${p1.x.toFixed(1)},${p1.y.toFixed(1)} L ${pCorner.x.toFixed(1)},${pCorner.y.toFixed(1)} L ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
    );

    // Position edge dimension labels cleanly outside the triangle
    const centroid = {
      x: (pts[0].x + pts[1].x + pts[2].x) / 3,
      y: (pts[0].y + pts[1].y + pts[2].y) / 3
    };

    function placeEdgeLabel(el, a, b, text) {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const len = Math.hypot(ex, ey) || 1;
      // Normal perpendicular to edge
      let nx = -ey / len;
      let ny = ex / len;
      // Ensure normal points away from centroid
      if ((mx + nx - centroid.x) * nx + (my + ny - centroid.y) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }
      const offset = 21;
      el.setAttribute('x', (mx + nx * offset).toFixed(1));
      el.setAttribute('y', (my + ny * offset + 4).toFixed(1));
      el.textContent = text;
    }

    placeEdgeLabel(transDimA, pts[0], pts[2], formatCm(legVertCm));
    placeEdgeLabel(transDimB, pts[0], pts[1], formatCm(legHorizCm));

    // Acute angle readout (base triangle acute angles are 36.9° and 53.1°)
    const acute1 = (Math.atan(legVertCm / legHorizCm) * 180) / Math.PI;
    const acute2 = 90 - acute1;
    transAngleReadout.textContent = `Angles: 90°, ${acute1.toFixed(1)}°, ${acute2.toFixed(1)}°`;
    transCaption.textContent = buildDynamicCaption();

    // Update verdict strip
    verdictBar.classList.remove('state-similar', 'state-neither');
    if (outcome === 'congruent') {
      verdictTitle.textContent = 'Congruent and similar';
      checkShape.textContent = 'Same shape: Yes';
      checkShape.className = 'check-item is-yes';
      checkSize.textContent = 'Same size: Yes';
      checkSize.className = 'check-item is-yes';
    } else if (outcome === 'similar') {
      verdictBar.classList.add('state-similar');
      verdictTitle.textContent = 'Non-congruent but similar';
      checkShape.textContent = 'Same shape: Yes';
      checkShape.className = 'check-item is-yes';
      checkSize.textContent = 'Same size: No';
      checkSize.className = 'check-item is-no';
    } else {
      verdictBar.classList.add('state-neither');
      verdictTitle.textContent = 'Not similar and non-congruent';
      checkShape.textContent = 'Same shape: No';
      checkShape.className = 'check-item is-no';
      checkSize.textContent = 'Same size: No';
      checkSize.className = 'check-item is-no';
    }
    verdictDesc.textContent = buildDynamicDescription(outcome);

    updateFlowchart(outcome);
    updateSegmentedControl(outcome);
  }

  function applyPreset(presetKey, shouldScroll = false) {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    state.rotate = preset.rotate;
    state.scale = preset.scale;
    state.stretch = preset.stretch;
    state.flip = preset.flip;

    ctrlRotate.value = String(state.rotate);
    ctrlScale.value = String(state.scale);
    ctrlStretch.value = String(state.stretch);
    ctrlFlip.checked = state.flip;

    renderStudio();

    if (shouldScroll) {
      document.getElementById('decision-guide').scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }

  // Event listeners for controls
  ctrlRotate.addEventListener('input', () => {
    state.rotate = Number(ctrlRotate.value);
    renderStudio();
  });

  ctrlScale.addEventListener('input', () => {
    state.scale = Number(ctrlScale.value);
    renderStudio();
  });

  ctrlStretch.addEventListener('input', () => {
    state.stretch = Number(ctrlStretch.value);
    renderStudio();
  });

  ctrlFlip.addEventListener('change', () => {
    state.flip = ctrlFlip.checked;
    renderStudio();
  });

  resetBtn.addEventListener('click', () => {
    applyPreset('congruent');
  });

  segments.forEach((seg) => {
    seg.addEventListener('click', () => {
      applyPreset(seg.dataset.preset);
    });
  });

  flowButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPreset(btn.dataset.selectOutcome);
    });
  });

  exampleLoadButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPreset(btn.dataset.loadPreset, true);
    });
  });

  /* -------------------------------------------------------
     Section 3: Interactive Transformations Matrix & Preview
     ------------------------------------------------------- */
  const TRANSFORMS = {
    slide: {
      title: 'Slide (translation)',
      note: 'Every point shifts the same distance in the same direction. Both shape and size stay identical.',
      category: 'congruent',
      mirror: false,
      startPts: [
        [72, 146],
        [152, 146],
        [72, 86]
      ],
      endPts: [
        [208, 126],
        [288, 126],
        [208, 66]
      ]
    },
    flip: {
      title: 'Flip (reflection)',
      note: 'The triangle reflects across the mirror line. Orientation reverses, while all side lengths and angles stay identical.',
      category: 'congruent',
      mirror: true,
      startPts: [
        [72, 146],
        [152, 146],
        [72, 86]
      ],
      endPts: [
        [308, 146],
        [228, 146],
        [308, 86]
      ]
    },
    turn: {
      title: 'Turn (rotation)',
      note: 'The triangle turns 90° clockwise around its center. Side lengths and angles stay completely unchanged.',
      category: 'congruent',
      mirror: false,
      startPts: [
        [72, 146],
        [152, 146],
        [72, 86]
      ],
      endPts: [
        [226, 62],
        [226, 142],
        [286, 62]
      ]
    },
    dilate: {
      title: 'Enlarge or shrink (dilation)',
      note: 'Every side multiplies by the same scale factor (1.5x). Angles remain equal, so the shapes are similar but not congruent.',
      category: 'similar',
      mirror: false,
      startPts: [
        [72, 146],
        [152, 146],
        [72, 86]
      ],
      endPts: [
        [192, 162],
        [312, 162],
        [192, 72]
      ]
    },
    stretch: {
      title: 'Stretch in one direction',
      note: 'Only the horizontal length increases while height stays fixed. Proportions and angles change, breaking both similarity and congruence.',
      category: 'neither',
      mirror: false,
      startPts: [
        [72, 146],
        [152, 146],
        [72, 86]
      ],
      endPts: [
        [184, 146],
        [324, 146],
        [184, 86]
      ]
    }
  };

  const transformRows = document.querySelectorAll('.transform-row[data-transform]');
  const previewActive = document.getElementById('preview-active');
  const previewMirror = document.getElementById('preview-mirror');
  const previewTitle = document.getElementById('preview-title');
  const previewNote = document.getElementById('preview-note');

  const eulerCongruent = document.getElementById('euler-congruent');
  const eulerSimilar = document.getElementById('euler-similar');
  const eulerNeither = document.getElementById('euler-neither');

  let animFrameId = null;

  function pointsToString(pts) {
    return pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  }

  function highlightEuler(category) {
    eulerCongruent.classList.toggle('is-highlighted', category === 'congruent');
    eulerSimilar.classList.toggle('is-highlighted', category === 'similar');
    eulerNeither.classList.toggle('is-highlighted', category === 'neither');
  }

  function selectTransform(key) {
    const config = TRANSFORMS[key];
    if (!config) return;

    transformRows.forEach((row) => {
      const active = row.dataset.transform === key;
      row.classList.toggle('is-active', active);
      row.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    previewTitle.textContent = config.title;
    previewNote.textContent = config.note;
    previewMirror.setAttribute('opacity', config.mirror ? '1' : '0');

    previewActive.classList.remove(
      'tri-preview-congruent',
      'tri-preview-similar',
      'tri-preview-neither'
    );
    previewActive.classList.add(`tri-preview-${config.category}`);

    highlightEuler(config.category);

    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    if (prefersReducedMotion) {
      previewActive.setAttribute('points', pointsToString(config.endPts));
      return;
    }

    const duration = 360;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      const interpolated = config.startPts.map((pt, i) => [
        pt[0] + (config.endPts[i][0] - pt[0]) * ease,
        pt[1] + (config.endPts[i][1] - pt[1]) * ease
      ]);
      previewActive.setAttribute('points', pointsToString(interpolated));
      if (t < 1) {
        animFrameId = requestAnimationFrame(step);
      } else {
        animFrameId = null;
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  transformRows.forEach((row) => {
    row.addEventListener('click', () => selectTransform(row.dataset.transform));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectTransform(row.dataset.transform);
      }
    });
  });

  // Initial render
  renderStudio();
  selectTransform('slide');
})();
