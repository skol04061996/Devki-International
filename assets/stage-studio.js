/* Devki 3D Event Stage Studio + Scroll-Story & Rolling Counters */
const THEMES = {
  cyan: {
    label: 'Plenary Cyan',
    keyHex: 0x38bdf8,
    rimHex: 0xf59e0b,
    ambientHex: 0x16243a,
    screenColor: 0x0e274c,
    screenEmissive: 0x18427a,
    accentPrimary: 0x32b7f2,
    accentSecondary: 0xef9805,
    bannerHex: 0x084143,
    runnerHex: 0x721523,
    workerPrimary: '#38bdf8',
    workerAccent: '#f59e0b',
    stageCssGlow: 'radial-gradient(circle at 50% 35%, rgba(56,189,248,.22), rgba(10,12,18,.96) 66%)'
  },
  gold: {
    label: 'Gala Gold',
    keyHex: 0xffcf6e,
    rimHex: 0xd97706,
    ambientHex: 0x261d12,
    screenColor: 0x24170a,
    screenEmissive: 0x6b4514,
    accentPrimary: 0xf7c948,
    accentSecondary: 0xfb7185,
    bannerHex: 0x451a24,
    runnerHex: 0x881337,
    workerPrimary: '#f5c451',
    workerAccent: '#fb7185',
    stageCssGlow: 'radial-gradient(circle at 50% 35%, rgba(245,196,81,.24), rgba(12,10,10,.96) 66%)'
  },
  cme: {
    label: 'CME Crisp',
    keyHex: 0x7dd3fc,
    rimHex: 0x34d399,
    ambientHex: 0x132629,
    screenColor: 0x0b2a36,
    screenEmissive: 0x125466,
    accentPrimary: 0x2dd4bf,
    accentSecondary: 0xe0f2fe,
    bannerHex: 0x0f3b4c,
    runnerHex: 0x1e3a5f,
    workerPrimary: '#2dd4bf',
    workerAccent: '#7dd3fc',
    stageCssGlow: 'radial-gradient(circle at 50% 35%, rgba(45,212,191,.2), rgba(9,14,18,.96) 66%)'
  },
  wedding: {
    label: 'Wedding Ivory',
    keyHex: 0xfde68a,
    rimHex: 0xf472b6,
    ambientHex: 0x2a1c24,
    screenColor: 0x2d1826,
    screenEmissive: 0x5c2946,
    accentPrimary: 0xf9a8d4,
    accentSecondary: 0xfde047,
    bannerHex: 0x4c1d3d,
    runnerHex: 0x9d174d,
    workerPrimary: '#f9a8d4',
    workerAccent: '#fde68a',
    stageCssGlow: 'radial-gradient(circle at 50% 35%, rgba(249,168,212,.22), rgba(14,10,14,.96) 66%)'
  }
};

const CAMERAS = {
  orbit:     { pos: [11.2, 5.8, 12.6], target: [0, 2.0, -0.6], speed: 0.22 },
  crane:     { pos: [6.4, 8.6, 13.8],  target: [0, 2.2, -1.2], speed: 0.14 },
  turntable: { pos: [0.0, 4.4, 15.6],  target: [0, 2.0, -0.4], speed: 0.34 },
  hero:      { pos: [-9.8, 5.1, 11.4], target: [0, 1.9, -0.8], speed: 0 }
};

function initRollingCounters() {
  const els = document.querySelectorAll('.roll-num[data-target]');
  if (!els.length) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateEl = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    const pad = Number(el.dataset.pad || 0);
    const format = (val) => {
      const s = pad ? String(Math.round(val)).padStart(pad, '0') : String(Math.round(val));
      return s + suffix;
    };
    if (reduceMotion) {
      el.textContent = format(target);
      return;
    }
    const start = performance.now();
    const duration = 900;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(target * eased);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    els.forEach(animateEl);
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateEl(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  els.forEach((el) => io.observe(el));
}

function initScrollStory() {
  const studio = document.getElementById('stage-studio');
  if (!studio) return;
  let rafPending = false;
  const update = () => {
    rafPending = false;
    const rect = studio.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const raw = (vh - rect.top) / (vh + rect.height);
    const clamped = Math.max(0, Math.min(1, raw));
    studio.style.setProperty('--story-progress', clamped.toFixed(4));
  };
  window.addEventListener('scroll', () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

async function initStageStudio() {
  const section = document.getElementById('stage-studio');
  const stageBox = document.getElementById('stageViewport');
  const canvas = document.getElementById('stageStudioCanvas');
  const poster = document.getElementById('stagePoster');
  const statusEl = document.getElementById('stageHudStatus');
  if (!section || !stageBox || !canvas) return;

  const state = {
    theme: 'cyan',
    camera: 'orbit',
    formation: 'rings',
    fx: 'flare',
    auto: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    workerCast: 0,
    booted: false,
    failed: false
  };

  const setActiveButton = (groupAttr, value) => {
    section.querySelectorAll(`[data-${groupAttr}]`).forEach((btn) => {
      const active = btn.dataset[groupAttr] === value;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  };

  const updateThemeVisual = () => {
    const t = THEMES[state.theme];
    if (stageBox) stageBox.style.background = t.stageCssGlow;
    stageBox.dataset.fx = state.fx;
  };

  // Wire "Request This Config" button even if WebGL is still loading or unavailable
  const applyBtn = document.getElementById('applyStageConfigBtn');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const typeSel = document.getElementById('type');
      const notesEl = document.getElementById('notes');
      const summary = `3D Stage Preset requested — Lighting: ${THEMES[state.theme].label}, Camera: ${state.camera}, Backdrop Motion: ${state.formation}, FX: ${state.fx}.`;
      if (typeSel) typeSel.value = 'Corporate Conference / MICE';
      if (notesEl) {
        const cur = notesEl.value.trim();
        notesEl.value = cur ? `${summary}\n${cur}` : summary;
      }
      const inq = document.getElementById('inquiry');
      if (inq) inq.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  let threeRuntime = null;

  const requestWorkerFormation = () => {
    if (!threeRuntime?.worker) return;
    const t = THEMES[state.theme];
    state.workerCast += 1;
    threeRuntime.worker.postMessage({
      cast: state.workerCast,
      formation: state.formation,
      count: 840,
      primaryHex: t.workerPrimary,
      accentHex: t.workerAccent
    });
  };

  const applyThemeToScene = () => {
    updateThemeVisual();
    if (!threeRuntime) return;
    const t = THEMES[state.theme];
    const { keyLight, rimLight, stageGlow, matMap } = threeRuntime;
    keyLight.color.setHex(t.keyHex);
    rimLight.color.setHex(t.rimHex);
    stageGlow.color.setHex(t.keyHex);

    if (matMap.led_screen) {
      matMap.led_screen.color.setHex(t.screenColor);
      matMap.led_screen.emissive.setHex(t.screenEmissive);
    }
    if (matMap.led_cyan) {
      matMap.led_cyan.color.setHex(t.accentPrimary);
      matMap.led_cyan.emissive.setHex(t.accentPrimary);
    }
    if (matMap.led_amber) {
      matMap.led_amber.color.setHex(t.accentSecondary);
      matMap.led_amber.emissive.setHex(t.accentSecondary);
    }
    if (matMap.banner_teal) matMap.banner_teal.color.setHex(t.bannerHex);
    if (matMap.aisle_crimson) matMap.aisle_crimson.color.setHex(t.runnerHex);
    requestWorkerFormation();
  };

  const applyCameraPreset = () => {
    if (!threeRuntime) return;
    const preset = CAMERAS[state.camera] || CAMERAS.orbit;
    threeRuntime.camTargetPos.set(...preset.pos);
    threeRuntime.camTargetLook.set(...preset.target);
    threeRuntime.camLerp = 1;
    if (threeRuntime.controls) {
      threeRuntime.controls.autoRotate = state.auto && preset.speed > 0;
      threeRuntime.controls.autoRotateSpeed = preset.speed * 4.5;
    }
  };

  section.addEventListener('click', (e) => {
    const camBtn = e.target.closest('[data-cam]');
    if (camBtn) {
      state.camera = camBtn.dataset.cam;
      setActiveButton('cam', state.camera);
      applyCameraPreset();
      boot3D();
      return;
    }
    const themeBtn = e.target.closest('[data-theme]');
    if (themeBtn) {
      state.theme = themeBtn.dataset.theme;
      setActiveButton('theme', state.theme);
      applyThemeToScene();
      boot3D();
      return;
    }
    const formBtn = e.target.closest('[data-formation]');
    if (formBtn) {
      state.formation = formBtn.dataset.formation;
      setActiveButton('formation', state.formation);
      requestWorkerFormation();
      boot3D();
      return;
    }
    const fxBtn = e.target.closest('[data-fx]');
    if (fxBtn) {
      state.fx = fxBtn.dataset.fx;
      setActiveButton('fx', state.fx);
      updateThemeVisual();
      if (threeRuntime?.pointsMat) {
        threeRuntime.pointsMat.size = state.fx === 'flare' ? 0.14 : state.fx === 'prism' ? 0.12 : 0.085;
        threeRuntime.pointsMat.opacity = state.fx === 'off' ? 0.35 : 0.88;
      }
      boot3D();
    }
  });

  const autoBtn = document.getElementById('stageAutoBtn');
  if (autoBtn) {
    autoBtn.textContent = state.auto ? 'Auto Orbit: ON' : 'Auto Orbit: OFF';
    autoBtn.addEventListener('click', () => {
      state.auto = !state.auto;
      autoBtn.textContent = state.auto ? 'Auto Orbit: ON' : 'Auto Orbit: OFF';
      autoBtn.setAttribute('aria-pressed', String(state.auto));
      applyCameraPreset();
    });
  }

  async function boot3D() {
    if (state.booted || state.failed) return;
    state.booted = true;
    updateThemeVisual();
    if (statusEl) statusEl.textContent = 'Loading interactive GLB stage (435 KB)...';

    try {
      const [THREE, { OrbitControls }, { GLTFLoader }] = await Promise.all([
        import('three'),
        import('three/addons/controls/OrbitControls.js'),
        import('three/addons/loaders/GLTFLoader.js')
      ]);

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, stageBox.clientWidth / Math.max(1, stageBox.clientHeight), 0.1, 120);
      camera.position.set(...CAMERAS.orbit.pos);

      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.minDistance = 6.5;
      controls.maxDistance = 26;
      controls.maxPolarAngle = Math.PI * 0.48;
      controls.target.set(...CAMERAS.orbit.target);

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x111318, 1.15);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(THEMES[state.theme].keyHex, 2.2);
      keyLight.position.set(8, 14, 10);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(THEMES[state.theme].rimHex, 1.35);
      rimLight.position.set(-10, 7, -8);
      scene.add(rimLight);

      const stageGlow = new THREE.PointLight(THEMES[state.theme].keyHex, 14, 24, 1.5);
      stageGlow.position.set(0, 3.6, 0.2);
      scene.add(stageGlow);

      // Subtle architectural floor grid
      const grid = new THREE.GridHelper(28, 28, 0x2c3344, 0x181c26);
      grid.position.y = -0.005;
      scene.add(grid);

      // Off-thread particle cloud from stage.worker.js
      const ptsGeom = new THREE.BufferGeometry();
      const pointsMat = new THREE.PointsMaterial({
        size: 0.11,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const pointsMesh = new THREE.Points(ptsGeom, pointsMat);
      scene.add(pointsMesh);

      let worker = null;
      let workerPhases = null;
      let basePositions = null;
      try {
        worker = new Worker(new URL('./stage.worker.js', import.meta.url), { type: 'module' });
        worker.onmessage = (ev) => {
          const { cast, positions, colors, phases } = ev.data || {};
          if (cast !== state.workerCast || !positions) return;
          basePositions = new Float32Array(positions);
          workerPhases = phases;
          ptsGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          ptsGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
          ptsGeom.computeBoundingSphere();
        };
      } catch (_) {
        worker = null;
      }

      const matMap = {};
      threeRuntime = {
        renderer, scene, camera, controls, keyLight, rimLight, stageGlow, matMap, worker, pointsMat,
        camTargetPos: new THREE.Vector3(...CAMERAS.orbit.pos),
        camTargetLook: new THREE.Vector3(...CAMERAS.orbit.target),
        camLerp: 0
      };

      const resize = () => {
        const w = stageBox.clientWidth || 640;
        const h = stageBox.clientHeight || 420;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stageBox);
      else window.addEventListener('resize', resize);

      const loader = new GLTFLoader();
      loader.load(
        'assets/devki-mice-stage.glb',
        (gltf) => {
          const root = gltf.scene;
          root.traverse((obj) => {
            if (obj.isMesh && obj.material && obj.material.name) {
              matMap[obj.material.name] = obj.material;
            }
          });
          scene.add(root);
          applyThemeToScene();
          applyCameraPreset();
          if (poster) poster.classList.add('is-hidden');
          if (statusEl) statusEl.textContent = 'Interactive 3D · 5,124 tris · Drag to orbit';
        },
        undefined,
        () => {
          if (statusEl) statusEl.textContent = '3D Hero Render Preview (WebGL GLB fallback active)';
        }
      );

      requestWorkerFormation();

      let inView = true;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        }, { threshold: 0.05 }).observe(section);
      }

      const clock = new THREE.Clock();
      const tick = () => {
        requestAnimationFrame(tick);
        if (!inView) return;
        const t = clock.getElapsedTime();

        if (threeRuntime.camLerp > 0.01) {
          camera.position.lerp(threeRuntime.camTargetPos, 0.06);
          controls.target.lerp(threeRuntime.camTargetLook, 0.06);
          threeRuntime.camLerp *= 0.94;
        }

        if (state.camera === 'crane' && state.auto) {
          camera.position.y = 6.2 + Math.sin(t * 0.45) * 2.2;
        }

        // Modulate worker particles gently on GPU/CPU without re-allocating
        const posAttr = ptsGeom.getAttribute('position');
        if (posAttr && basePositions && workerPhases && state.fx !== 'off') {
          const arr = posAttr.array;
          const amp = state.fx === 'bend' ? 0.42 : state.fx === 'prism' ? 0.24 : 0.14;
          for (let i = 0; i < workerPhases.length; i++) {
            const p = workerPhases[i];
            arr[i * 3 + 1] = basePositions[i * 3 + 1] + Math.sin(t * 1.15 + p) * amp;
          }
          posAttr.needsUpdate = true;
          pointsMesh.rotation.y = t * (state.fx === 'bend' ? 0.09 : 0.04);
        }

        controls.update();
        renderer.render(scene, camera);
      };
      tick();
    } catch (_) {
      state.failed = true;
      if (statusEl) statusEl.textContent = '3D Hero Render Preview (offline fallback)';
    }
  }

  if ('IntersectionObserver' in window) {
    const bootObserver = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        bootObserver.disconnect();
        boot3D();
      }
    }, { rootMargin: '260px' });
    bootObserver.observe(section);
  } else {
    boot3D();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initRollingCounters();
  initScrollStory();
  initStageStudio();
});
