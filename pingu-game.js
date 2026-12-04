/* Pingu Mode: turns the live page into a platformer. Vanilla ES6+, no dependencies.
 * Drop in with: <link rel="stylesheet" href="pingu-game.css"> + <script src="pingu-game.js" defer></script>
 * Mark elements with data-pingu-role="platform|ladder|spring|bridge|collectible|hazard|wall|brick|portal|conveyor|vault|enemy|none". */
(() => {
  'use strict';

  // Story beats shown in the HUD. Edit freely.
  const STORY = {
    intro: 'Pingu (KPS) lost his snowflakes on this page. Help him find them all!',
    mid: 'Halfway there! Try Belly Slide (Shift), Snowball (F/Click), or Portals (E)!',
    end: 'Every snowflake found. Pingu is home, warm and happy! 🐧'
  };

  // Physics tuning (px and seconds). W/H = Pingu's hitbox.
  const K = {
    gravity: 2200, run: 260, accel: 2400, friction: 2000, jump: 820, spring: 1450, climb: 150,
    maxFall: 1500, coyote: 0.1, hearts: 3, invuln: 1.2, drop: 0.25, snap: 6, W: 40, H: 48
  };

  const ROLES = ['platform', 'ladder', 'spring', 'bridge', 'collectible', 'hazard', 'wall', 'brick', 'portal', 'conveyor', 'vault', 'enemy'];
  const SEL = 'p,h1,h2,h3,article,.card,blockquote,hr,progress,ul,ol,button,input[type=text],input[type=range],input:not([type]),form,details,del,.danger,marquee,a[href^="#"],[data-pingu-role]';
  const KEYS = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'space'
  };

  // KPS Pingu Mascot SVG (with cyan KPS scarf & expressive face)
  const SPRITE = `<span class="pg-flip"><img class="pg-img" alt="" width="40" height="48" draggable="false" src="data:image/png;base64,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"></span>`; // KPS mascot, cropped to the 40x48 hitbox (see pingu.png)

  // ---------- Web Audio Retro SFX (zero assets, safe fallback) ----------
  let muted = false, audioCtx = null;
  function sfx(f1, f2, dur = 0.12, type = 'triangle', vol = 0.06) {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const t = audioCtx.currentTime, osc = audioCtx.createOscillator(), g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + dur);
    } catch (_) {}
  }

  // ---------- pure helpers (exposed on window.PinguGame for tests) ----------

  /** Role of an element from data-pingu-role, else from its tag. null = ignored. */
  function roleOf(el) {
    const r = el.getAttribute('data-pingu-role');
    if (r) return ROLES.includes(r) ? r : null; // "none" or a typo opts out
    if (el.closest('[data-pingu-role="none"]')) return null;
    if (el.matches('del,.danger')) return 'hazard';
    const t = el.tagName;
    if (t === 'UL' || t === 'OL') return 'ladder';
    if (t === 'BUTTON') return 'spring';
    if (t === 'FORM') return el.querySelector('input') ? null : 'bridge';
    if (t === 'INPUT') return el.type === 'range' ? 'platform' : 'bridge';
    if (t === 'DETAILS') return 'vault';
    if (t === 'MARQUEE') return 'conveyor';
    if (t === 'A' && (el.getAttribute('href') || '').startsWith('#')) return 'portal';
    return 'platform';
  }

  /** A bridge is solid once its input has text or its form was submitted in Play Mode. */
  const isLit = el => el.hasAttribute('data-pingu-open') ||
    (el.tagName === 'INPUT' && (el.value.trim() !== '' || !!(el.form && el.form.hasAttribute('data-pingu-open'))));

  const hit = (p, o, pad) => p.x < o.r + pad && p.x + K.W > o.l - pad && p.y < o.b + pad && p.y + K.H > o.t - pad;

  /** One physics step. p: Pingu state, k: held keys, world: rects in document px {role,l,t,r,b,lit}. */
  function step(p, k, world, dt, bounds) {
    const ev = { spring: null, jumped: false, broken: [], stomp: null };
    const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
    const cx = p.x + K.W / 2;
    const ladder = world.find(o => o.role === 'ladder' && cx > o.l && cx < o.r && p.y + K.H > o.t - 6 && p.y < o.b);
    if (!ladder) p.climb = false;
    else if (!p.climb && (k.down || (k.up && p.y + K.H > ladder.t + 2))) p.climb = true;

    if (p.slide > 0) p.slide = Math.max(0, p.slide - dt);

    if (p.climb) {
      if (k.space) { p.climb = false; p.vy = -K.jump * 0.7; p.vx = dir * K.run; ev.jumped = true; }
      else { p.vx = dir * K.climb; p.vy = ((k.down ? 1 : 0) - (k.up ? 1 : 0)) * K.climb; }
    } else {
      if (p.slide <= 0) {
        const a = (dir ? K.accel : K.friction) * dt;
        p.vx += Math.max(-a, Math.min(a, dir * K.run - p.vx));
      }
      p.vy = Math.min(p.vy + K.gravity * dt, K.maxFall);
      if ((k.space || (k.up && !ladder)) && p.coyote > 0) { p.vy = -K.jump; p.coyote = 0; ev.jumped = true; }
      else if (k.wallJump && p.wall && !p.ground) {
        p.vy = -K.jump * 0.9; p.vx = -p.wall * K.run * 1.25; p.wall = 0; ev.jumped = true;
      }
      if (k.down && p.ground && !ladder) p.drop = K.drop;
    }

    // Horizontal move, then solid walls & breakable bricks.
    const x0 = p.x, y0 = p.y;
    p.x = Math.min(Math.max(p.x + p.vx * dt, 0), bounds.w - K.W);
    p.wall = 0;
    for (const o of world) {
      if ((o.role !== 'wall' && o.role !== 'brick') || p.x + K.W <= o.l || p.x >= o.r || p.y + K.H <= o.t || p.y >= o.b) continue;
      if (o.role === 'brick' && p.slide > 0) { ev.broken.push(o); continue; }
      if (x0 + K.W <= o.l + 1) { p.x = o.l - K.W; p.wall = 1; }
      else if (x0 >= o.r - 1) { p.x = o.r; p.wall = -1; }
      else continue;
      p.vx = 0;
    }

    // Vertical move: land on the highest surface whose top we crossed this step.
    p.y += p.vy * dt;
    p.ground = false;
    const solid = o => o.role === 'wall' || o.role === 'brick' || (!p.climb && p.drop <= 0 &&
      (o.role === 'platform' || o.role === 'ladder' || o.role === 'spring' || o.role === 'conveyor' ||
       o.role === 'vault' || o.role === 'portal' || (o.role === 'bridge' && o.lit)));
    let best = null;
    for (const o of world) {
      if (p.x + K.W <= o.l || p.x >= o.r) continue;
      if (o.role === 'enemy' && p.vy >= 0 && y0 + K.H <= o.t + K.snap + 6 && p.y + K.H >= o.t) {
        p.vy = -520; p.ground = false; ev.stomp = o;
      } else if (p.vy >= 0 && solid(o) && y0 + K.H <= o.t + K.snap && p.y + K.H >= o.t) {
        if (!best || o.t < best.t) best = o;
      } else if ((o.role === 'wall' || o.role === 'brick') && p.vy < 0 && y0 >= o.b - 1 && p.y < o.b) {
        p.y = o.b; p.vy = 0;
      }
    }
    if (!best && p.y + K.H >= bounds.h) best = { role: 'floor', t: bounds.h };
    if (best) {
      p.y = best.t - K.H; p.vy = 0; p.ground = true; p.coyote = K.coyote; p.on = best.role;
      if (best.role === 'spring') { p.vy = -K.spring; p.ground = false; ev.spring = best; }
      if (best.role === 'conveyor') p.x = Math.min(Math.max(p.x + (best.speed || 110) * dt, 0), bounds.w - K.W);
    } else p.coyote -= dt;

    if (p.climb && ladder && p.y + K.H < ladder.t) {
      p.y = ladder.t - K.H; p.climb = false; p.vy = 0; p.coyote = K.coyote;
    }
    p.drop -= dt;
    return ev;
  }

  // ---------- game layer ----------
  let on = false, raf = 0, last = 0, scanT = 0, obs, sprite, hud, items = [], total = 0;
  let p, safe, hearts, score, story, won, midShown, shown = '', snowCd = 0, vaultCd = 0, worldTime = 0;
  const got = new Set(), broken = new Set(), held = {}, snowballs = [];
  const origStyles = new Map(), origDetails = new Map(), enemyMeta = new Map();

  const toggle = Object.assign(document.createElement('button'), {
    id: 'pingu-toggle', type: 'button', textContent: '🐧 Play Pingu Mode'
  });
  toggle.setAttribute('data-pingu-ui', ''); toggle.setAttribute('aria-pressed', 'false');
  toggle.addEventListener('click', () => (on ? stop() : start()));
  document.body.append(toggle);

  function saveStyle(el) {
    if (!origStyles.has(el)) origStyles.set(el, el.getAttribute('style'));
  }

  /** Scan the page for game elements. Runs on start and (debounced) when the DOM changes. */
  function scan() {
    items.forEach(i => {
      i.el.removeAttribute('data-pingu-active');
      i.el.removeAttribute('data-pingu-label');
    });
    items = [...document.querySelectorAll(SEL)].filter(el => !el.closest('[data-pingu-ui]'))
      .map(el => ({ el, role: roleOf(el) })).filter(i => i.role);
    items.forEach(i => {
      i.el.setAttribute('data-pingu-active', i.role);
      if (i.role !== 'collectible' && i.el.tagName !== 'P') {
        i.el.setAttribute('data-pingu-label', `<${i.el.tagName.toLowerCase()}> ${i.role}`);
      }
      if (i.role === 'enemy' && !enemyMeta.has(i.el)) {
        enemyMeta.set(i.el, {
          speed: Number(i.el.getAttribute('data-pingu-speed') || 1.6),
          range: Number(i.el.getAttribute('data-pingu-range') || 70)
        });
      }
    });
    total = items.filter(i => i.role === 'collectible').length;
  }

  function reset() {
    got.forEach(el => el.removeAttribute('data-pingu-collected')); got.clear();
    broken.forEach(el => el.removeAttribute('data-pingu-broken')); broken.clear();
    snowballs.splice(0).forEach(s => s.el.remove());
    const de = document.documentElement;
    safe = { x: Math.min(Math.max(scrollX + innerWidth / 2 - K.W / 2, 0), de.scrollWidth - K.W), y: scrollY + 20 };
    p = { ...safe, vx: 0, vy: 0, coyote: 0, drop: 0, hurt: 0, slide: 0, wall: 0, climb: false, ground: false, on: '', dir: 'r' };
    hearts = K.hearts; score = 0; won = false; midShown = false; story = STORY.intro;
    hud && hud.classList.remove('won');
  }

  const say = msg => { story = msg; };

  function popFx(x, y, txt, color = '#ffd166') {
    const el = Object.assign(document.createElement('span'), { className: 'pg-fx', textContent: txt });
    el.setAttribute('data-pingu-ui', '');
    el.style.color = color;
    el.style.setProperty('--x', `${Math.round(x - scrollX)}px`);
    el.style.setProperty('--y', `${Math.round(y - scrollY)}px`);
    el.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 60)}px`);
    el.style.setProperty('--dy', `${Math.round(-25 - Math.random() * 35)}px`);
    document.body.append(el);
    setTimeout(() => el.remove(), 660);
  }

  function collect(el) {
    got.add(el); el.setAttribute('data-pingu-collected', ''); score += 10;
    const r = el.getBoundingClientRect();
    popFx(r.left + scrollX, r.top + scrollY, '+10 ❄', '#ffd166');
    if (total && got.size >= total) { won = true; say(STORY.end); hud.classList.add('won'); sfx(523, 1046, 0.25); }
    else if (!midShown && got.size >= Math.ceil(total / 2)) { midShown = true; say(STORY.mid); sfx(523, 784, 0.16); }
    else sfx(587, 880, 0.12, 'sine');
  }

  function shatter(el, pts = 25, msg = null) {
    if (broken.has(el)) return;
    broken.add(el);
    el.setAttribute('data-pingu-broken', '');
    score += pts;
    const r = el.getBoundingClientRect();
    popFx(r.left + scrollX + r.width / 2, r.top + scrollY, `+${pts} 💥`, '#f4a261');
    sfx(180, 65, 0.14, 'sawtooth');
    if (msg) say(msg);
  }

  function hurt(o) {
    p.vy = -500; p.vx = (p.x + K.W / 2 < (o.l + o.r) / 2 ? -1 : 1) * 350;
    p.hurt = K.invuln; p.climb = false; hearts--;
    sfx(200, 70, 0.24, 'sawtooth', 0.08);
    if (hearts <= 0) {
      Object.assign(p, safe, { vx: 0, vy: 0 }); hearts = K.hearts;
      say('Pingu fainted! Back to the last safe spot.');
    }
  }

  function press(el) {
    el.setAttribute('data-pingu-pressed', '');
    setTimeout(() => el.removeAttribute('data-pingu-pressed'), 160);
  }

  function toggleVault(el) {
    if (!origDetails.has(el)) origDetails.set(el, el.open);
    el.open = !el.open;
    sfx(340, 680, 0.14, 'sine');
    say(el.open ? 'Opened <details> vault!' : 'Closed <details> vault.');
  }

  function bellySlide() {
    if (!on || p.slide > 0) return;
    p.slide = 0.34;
    p.vx = (p.dir === 'l' ? -1 : 1) * 520;
    sfx(500, 220, 0.1, 'triangle');
    popFx(p.x + K.W / 2, p.y + K.H - 6, '💨', '#caf0f8');
  }

  function throwSnowball(tx = null, ty = null) {
    if (!on || snowCd > 0) return;
    snowCd = 0.24;
    sfx(620, 260, 0.09, 'triangle');
    const sx0 = p.x + K.W / 2, sy0 = p.y + 16;
    let vx = (p.dir === 'l' ? -1 : 1) * 520, vy = -60;
    if (tx !== null && ty !== null) {
      const dx = tx - sx0, dy = ty - sy0, len = Math.hypot(dx, dy) || 1;
      vx = (dx / len) * 560; vy = (dy / len) * 560;
      p.dir = dx >= 0 ? 'r' : 'l';
    }
    const el = Object.assign(document.createElement('span'), { className: 'pg-snowball', textContent: '*' });
    el.setAttribute('data-pingu-ui', '');
    document.body.append(el);
    snowballs.push({ el, x: sx0, y: sy0, vx, vy, life: 1.5 });
  }

  function interact() {
    if (!on) return;
    const sx = scrollX, sy = scrollY;
    for (const i of items) {
      const r = i.el.getBoundingClientRect();
      const box = { l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy };
      if (!hit(p, box, 14)) continue;
      if (i.role === 'portal') {
        const id = (i.el.getAttribute('href') || '').slice(1);
        const target = id && document.getElementById(id);
        if (target) {
          const tr = target.getBoundingClientRect();
          p.x = Math.max(0, tr.left + sx + 12);
          p.y = Math.max(0, tr.top + sy - K.H - 6);
          p.vx = 0; p.vy = 0;
          sfx(330, 990, 0.22, 'sine');
          popFx(p.x, p.y, '🌀', '#00b4d8');
          say(`Warped via <a href="#${id}"> portal!`);
          return;
        }
      }
      if (i.role === 'vault') { toggleVault(i.el); return; }
    }
  }

  /** Camera: ease toward Pingu only when he leaves a dead zone, so mouse-wheel scrolling still works. */
  const follow = (pos, view, cur, dt) => {
    const d = pos - (cur + view / 2), dz = view * 0.15;
    const m = d - Math.max(-dz, Math.min(dz, d));
    if (!m) return cur;
    let s = m * (1 - Math.exp(-8 * dt));
    if (Math.abs(s) < 1) s = Math.sign(m) * Math.min(1, Math.abs(m));
    return cur + s;
  };

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min((t - last) / 1000, 1 / 30) : 0; last = t;
    worldTime += dt;
    if (snowCd > 0) snowCd -= dt;
    if (vaultCd > 0) vaultCd -= dt;

    // Move patrolling enemies before READ phase
    for (const [el, m] of enemyMeta.entries()) {
      if (broken.has(el) || !el.isConnected) continue;
      saveStyle(el);
      el.style.transform = `translateX(${Math.round(Math.sin(worldTime * m.speed) * m.range)}px)`;
    }

    // READ phase: every rect first, so we never interleave reads and writes.
    const sx = scrollX, sy = scrollY, de = document.documentElement;
    const bounds = { w: de.scrollWidth, h: de.scrollHeight };
    const world = items.map(({ el, role }) => {
      const r = el.getBoundingClientRect();
      return {
        el, role, l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy,
        lit: role === 'bridge' && isLit(el),
        speed: role === 'conveyor' ? Number(el.getAttribute('data-pingu-speed') || 110) : 0
      };
    }).filter(o => o.r - o.l >= 1 && o.b - o.t >= 1 && !(o.role === 'collectible' && got.has(o.el)) && !broken.has(o.el));

    const ev = step(p, held, world, dt, bounds);
    held.wallJump = false;
    if (ev.jumped) sfx(280, 560, 0.12, 'square', 0.05);
    if (ev.spring) { press(ev.spring.el); sfx(220, 880, 0.2, 'triangle', 0.08); }
    ev.broken.forEach(o => shatter(o.el, 25, 'Shattered brick with Belly Slide!'));
    if (ev.stomp) shatter(ev.stomp.el, 50, 'Squashed DOM glitch bug! +50');

    for (const o of world) {
      if (o.role === 'collectible' && hit(p, o, 24)) collect(o.el);
      else if ((o.role === 'hazard' || o.role === 'enemy') && p.hurt <= 0 && hit(p, o, 0)) hurt(o);
      else if (o.role === 'vault' && vaultCd <= 0 && p.vy < -40 && hit(p, o, 2)) {
        vaultCd = 0.5; toggleVault(o.el);
      }
    }

    // Update snowballs
    for (let i = snowballs.length - 1; i >= 0; i--) {
      const s = snowballs[i];
      s.life -= dt; s.vy += 360 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const sb = { l: s.x, t: s.y, r: s.x + 14, b: s.y + 14 };
      let kill = s.life <= 0;
      for (const o of world) {
        if (sb.l < o.r && sb.r > o.l && sb.t < o.b && sb.b > o.t) {
          if (o.role === 'brick') { shatter(o.el, 25, 'Snowball shattered brick!'); kill = true; break; }
          if (o.role === 'enemy') { shatter(o.el, 50, 'Snowball squashed bug! +50'); kill = true; break; }
          if (o.role === 'spring') { press(o.el); sfx(320, 740, 0.14); kill = true; break; }
          if (o.role === 'vault') { toggleVault(o.el); kill = true; break; }
        }
      }
      if (kill) { s.el.remove(); snowballs.splice(i, 1); }
      else s.el.style.transform = `translate3d(${Math.round(s.x - sx)}px,${Math.round(s.y - sy)}px,0)`;
    }

    p.hurt = Math.max(0, p.hurt - dt);
    if (p.ground && p.on !== 'floor' && p.on !== 'spring' && p.hurt <= 0) safe = { x: p.x, y: p.y };
    if (p.vx) p.dir = p.vx < 0 ? 'l' : 'r';

    // WRITE phase
    world.forEach(o => o.role === 'bridge' && o.el.toggleAttribute('data-pingu-lit', o.lit));
    scrollTo({ left: follow(p.x + K.W / 2, innerWidth, sx, dt), top: follow(p.y + K.H / 2, innerHeight, sy, dt), behavior: 'instant' });
    sprite.style.transform = `translate3d(${Math.round(p.x - scrollX)}px,${Math.round(p.y - scrollY)}px,0)`;
    sprite.dataset.state = p.slide > 0 ? 'slide' : p.climb ? 'climb' : !p.ground ? 'jump' : Math.abs(p.vx) > 20 ? 'walk' : 'idle';
    sprite.dataset.dir = p.dir;
    sprite.toggleAttribute('data-hurt', p.hurt > 0);

    const text = `${'❤️'.repeat(hearts)}${'🖤'.repeat(K.hearts - hearts)}|${score}|${got.size}/${total}|${story}`;
    if (text !== shown) {
      shown = text;
      const [h, s, f, st] = text.split('|');
      hud.querySelector('[data-k=hearts]').textContent = h;
      hud.querySelector('[data-k=score]').textContent = `Score ${s}`;
      hud.querySelector('[data-k=fish]').textContent = `❄ ${f}`;
      hud.querySelector('[data-k=story]').textContent = st;
    }
  }

  // ---------- input ----------
  function onKey(e) {
    const typing = e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]');
    if (e.type === 'keydown' && e.code === 'Escape') return typing ? e.target.blur() : stop();
    if (e.type === 'keydown' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyC') { bellySlide(); return; }
      if (e.code === 'KeyF' || e.code === 'KeyJ') { throwSnowball(); return; }
      if (e.code === 'KeyE') { interact(); return; }
      if ((e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') && !e.repeat) held.wallJump = true;
    }
    const a = KEYS[e.code];
    if (!a) return;
    if (e.type === 'keyup') { held[a] = false; return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    held[a] = true; e.preventDefault();
  }

  function onWorldClick(e) {
    if (!on || e.target.closest('[data-pingu-ui],button,input,textarea,select,summary,a,label')) return;
    throwSnowball(e.clientX + scrollX, e.clientY + scrollY);
  }

  function onRangeInput(e) {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || el.type !== 'range') return;
    const targetSel = el.getAttribute('data-pingu-moves');
    const target = targetSel && document.querySelector(targetSel);
    if (!target) return;
    saveStyle(target);
    const maxPx = Number(el.getAttribute('data-pingu-span') || 160);
    const pct = (Number(el.value) - Number(el.min || 0)) / Math.max(1, Number(el.max || 100) - Number(el.min || 0));
    target.style.transform = `translateX(${Math.round((pct - 0.5) * maxPx)}px)`;
  }

  const onBlur = () => Object.keys(held).forEach(a => (held[a] = false));
  const onSubmit = e => { e.preventDefault(); e.target.setAttribute('data-pingu-open', ''); };

  // ---------- lifecycle ----------
  function start() {
    if (on) return; on = true;
    document.documentElement.classList.add('pingu-on');
    sprite = Object.assign(document.createElement('div'), { id: 'pingu-sprite', innerHTML: SPRITE });
    hud = Object.assign(document.createElement('div'), {
      id: 'pingu-hud',
      innerHTML:
        `<div class="pg-row"><b data-k="hearts"></b><span data-k="score"></span><span data-k="fish"></span></div>
         <p data-k="story" aria-live="polite"></p>
         <small>←/→ move · Space jump/wall-jump · ↑/↓ climb · Shift slide · F/Click snowball · E portal/vault</small>
         <div class="pg-row">
           <button type="button" data-k="reset">Reset</button>
           <button type="button" data-k="mute">${muted ? '🔇' : '🔊'}</button>
           <button type="button" data-k="exit">Exit</button>
         </div>
         <div class="pg-pad" aria-label="Touch pad">
           <button type="button" data-pad="left">◀</button>
           <button type="button" data-pad="up">▲</button>
           <button type="button" data-pad="down">▼</button>
           <button type="button" data-pad="right">▶</button>
           <button type="button" data-pad="space">Jump</button>
           <button type="button" data-pad="snow">❄️</button>
           <button type="button" data-pad="slide">💨</button>
           <button type="button" data-pad="use">⚡</button>
         </div>`
    });
    [sprite, hud].forEach(el => { el.setAttribute('data-pingu-ui', ''); document.body.append(el); });
    sprite.setAttribute('aria-hidden', 'true');

    hud.addEventListener('click', e => {
      const k = e.target.dataset.k;
      if (k === 'exit') stop();
      if (k === 'reset') { reset(); e.target.blur(); }
      if (k === 'mute') { muted = !muted; e.target.textContent = muted ? '🔇' : '🔊'; e.target.blur(); }
    });
    hud.querySelectorAll('[data-pad]').forEach(btn => {
      const pad = btn.dataset.pad;
      btn.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        if (pad === 'snow') throwSnowball();
        else if (pad === 'slide') bellySlide();
        else if (pad === 'use') interact();
        else { held[pad] = true; if (pad === 'space') held.wallJump = true; }
      });
      const rel = () => { if (pad in held) held[pad] = false; };
      btn.addEventListener('pointerup', rel);
      btn.addEventListener('pointerleave', rel);
    });

    reset(); scan();
    obs = new MutationObserver(m => {
      if (m.every(x => x.target.closest && x.target.closest('[data-pingu-ui]'))) return;
      clearTimeout(scanT); scanT = setTimeout(scan, 150);
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-pingu-role'] });
    addEventListener('keydown', onKey, true); addEventListener('keyup', onKey, true);
    addEventListener('blur', onBlur);
    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('click', onWorldClick);
    document.addEventListener('input', onRangeInput, true);
    toggle.setAttribute('aria-pressed', 'true'); toggle.blur();
    last = 0; worldTime = 0; raf = requestAnimationFrame(frame);
  }

  /** Full teardown: loop, listeners, observer, UI, modified styles/details, and every data-pingu-* marker. */
  function stop() {
    if (!on) return; on = false;
    cancelAnimationFrame(raf); clearTimeout(scanT); obs.disconnect();
    removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKey, true);
    removeEventListener('blur', onBlur);
    document.removeEventListener('submit', onSubmit, true);
    document.removeEventListener('click', onWorldClick);
    document.removeEventListener('input', onRangeInput, true);

    document.querySelectorAll('[data-pingu-ui]').forEach(el => { if (el !== toggle) el.remove(); });
    onBlur(); got.clear(); broken.clear(); snowballs.splice(0); items = []; enemyMeta.clear();
    origStyles.forEach((val, el) => {
      if (val) el.setAttribute('style', val);
      else {
        el.removeAttribute('style');
        setTimeout(() => { if (!on && !el.getAttribute('style')) el.removeAttribute('style'); }, 0);
      }
    });
    origStyles.clear();
    origDetails.forEach((openVal, el) => { el.open = openVal; });
    origDetails.clear();

    document.documentElement.classList.remove('pingu-on');
    ['active', 'collected', 'pressed', 'lit', 'open', 'broken', 'label'].forEach(a =>
      document.querySelectorAll(`[data-pingu-${a}]`).forEach(el => el.removeAttribute(`data-pingu-${a}`)));
    toggle.setAttribute('aria-pressed', 'false');
  }

  window.PinguGame = { start, stop, step, roleOf, K, get state() { return { p, got, total, hearts, score, won }; } };
})();