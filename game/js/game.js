'use strict';
/* Lantern Escape — 奶蛙密室
   One room, three locks, every clue in plain sight:
   1) three gaiwan cups hide the cabinet keypad code (4-7-2);
   2) the cabinet holds matches + a note: light the stove 中 → 左 → 右;
   3) kettle steam writes the lantern order on the cold window (3-1-5-2-4),
      lighting all five lanterns releases the door lock. */
(() => {
  const $ = (id) => document.getElementById(id);
  const canvas = $('scene'), ctx = canvas.getContext('2d');
  const CODE = '472', STOVE_ORDER = [1, 0, 2], LANTERN_ORDER = [3, 1, 5, 2, 4];
  const CUP_DIGITS = ['4', '7', '2'];

  let st, startedAt = 0, timerId = 0, soundOn = true, audioCtx = null, speechTimer = 0;

  function freshState() {
    return {
      started: false, won: false, mood: 'idle',
      cupsFlipped: [false, false, false], codeKnown: false,
      cabinetOpen: false, tookCabinet: false,
      burnersLit: [false, false, false], stoveStep: 0, stoveDone: false, steamSeen: false,
      lanternsLit: [], lanternsDone: false, doorOpen: false,
      inventory: [], moves: 0, hints: 0,
    };
  }
  st = freshState();

  /* ---------- tiny WebAudio bleeps, no assets ---------- */
  function beep(freq, dur = .12, type = 'sine', gain = .12, when = 0) {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = audioCtx.currentTime + when;
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
      o.connect(g).connect(audioCtx.destination); o.start(t0); o.stop(t0 + dur);
    } catch (e) { /* audio is decoration */ }
  }
  const sClick = () => beep(660, .07, 'triangle', .08);
  const sGood = () => { beep(784, .14, 'sine', .12); beep(1046, .2, 'sine', .12, .1); };
  const sBad = () => beep(196, .22, 'sawtooth', .06);
  const sWin = () => [523, 659, 784, 1046, 1318].forEach((f, i) => beep(f, .3, 'triangle', .13, i * .13));

  /* ---------- HUD ---------- */
  function say(text, mood = 'idle', ms = 4200) {
    const el = $('speech');
    el.textContent = '奶蛙：' + text;
    el.classList.add('show');
    st.mood = mood;
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => { el.classList.remove('show'); if (!st.won) st.mood = 'idle'; }, ms);
  }
  function objective() {
    let text;
    if (st.won) text = '🎉 逃出来了！成都的清晨，盖碗茶走起。';
    else if (st.lanternsDone) text = '🔓 灯笼锁已开 — 点右边的门，推门出去！';
    else if (st.stoveDone) text = '🏮 蒸汽在窗玻璃上写了顺序 — 按它点亮五盏灯笼。';
    else if (st.tookCabinet) text = '🔥 拿到了火柴和纸条 — 按纸条的顺序点三眼灶。';
    else if (st.cabinetOpen) text = '🗄️ 茶柜开了 — 把里面的东西拿走。';
    else if (st.codeKnown) text = '🔢 盖碗底的数字凑齐了 — 去茶柜密码盘试试。';
    else text = '🍵 被锁在茶馆里了 — 先看看桌上的三只盖碗。';
    $('objective').textContent = text;
    $('objective').style.display = st.started ? '' : 'none';
    $('locks').textContent =
      (st.cabinetOpen ? '✅' : '🔒') + (st.stoveDone ? '✅' : '🔒') + (st.lanternsDone ? '✅' : '🔒');
    document.querySelectorAll('.hotspot').forEach((b) => {
      const done = { gaiwan: st.codeKnown, cabinet: st.tookCabinet, stove: st.stoveDone, lanterns: st.lanternsDone, door: st.won }[b.dataset.spot];
      b.classList.toggle('done', !!done);
    });
  }
  function renderInventory() {
    const box = $('inventory');
    box.innerHTML = st.inventory.length
      ? st.inventory.map((it) => `<span class="invItem"><span class="ico">${it.icon}</span>${it.name}</span>`).join('')
      : '<span class="invEmpty">空空如也 — 点一点茶馆里的东西吧</span>';
  }
  function addItem(icon, name) {
    if (!st.inventory.some((i) => i.name === name)) st.inventory.push({ icon, name });
    renderInventory();
  }
  function tickTimer() {
    if (!startedAt) return;
    const s = Math.floor((Date.now() - startedAt) / 1000);
    $('timer').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  /* ---------- panels ---------- */
  function openPanel(title, html) {
    $('panelTitle').textContent = title;
    $('panelBody').innerHTML = html;
    $('panelMsg').textContent = '';
    $('panelShade').hidden = false;
    const first = $('panelBody').querySelector('button');
    if (first) first.focus();
  }
  function closePanel() { $('panelShade').hidden = true; }
  function panelMsg(text, bad) {
    const el = $('panelMsg'); el.textContent = text;
    if (bad) { const p = $('panel'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); }
  }

  function panelGaiwan() {
    openPanel('🍵 三只盖碗', `
      <p class="panelHint">茶还温着。把盖碗一只只翻过来看碗底——<br>老茶客说，数字要<b>从左往右</b>读。</p>
      <div class="cups">${CUP_DIGITS.map((d, i) => `
        <button type="button" class="cup" data-cup="${i}" aria-label="第${i + 1}只盖碗">
          ${st.cupsFlipped[i] ? `<span class="digit">${d}</span>` : '🍵'}<small>${'左中右'[i]}边这只</small>
        </button>`).join('')}</div>`);
    $('panelBody').querySelectorAll('.cup').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.cup); st.moves++;
      if (!st.cupsFlipped[i]) { st.cupsFlipped[i] = true; beep(880 + i * 120, .12, 'triangle', .1); }
      panelGaiwan();
      const got = st.cupsFlipped.map((f, j) => (f ? CUP_DIGITS[j] : '·')).join(' ');
      if (st.cupsFlipped.every(Boolean)) {
        if (!st.codeKnown) { st.codeKnown = true; addItem('🔢', '密码 4·7·2'); sGood(); }
        panelMsg('碗底数字：4 · 7 · 2 —— 这是茶柜密码盘的密码！');
        say('4、7、2！藏得真好，差点把茶喝了。', 'think');
      } else panelMsg('碗底刻着数字：' + got);
      objective();
    }));
    if (st.codeKnown) panelMsg('碗底数字：4 · 7 · 2 —— 已记在物品栏里。');
  }

  function panelCabinet() {
    if (st.cabinetOpen) {
      openPanel('🗄️ 茶柜（已打开）', st.tookCabinet ? `
        <p class="panelHint">柜子里只剩茶叶罐了，茉莉花的，闻着真香。</p>
        <button type="button" class="bigBtn" id="cabOk">关上柜门</button>` : `
        <p class="panelHint">柜子里有一盒<b>火柴</b>，还有一张压在茶罐下的<b>纸条</b>。</p>
        <div class="noteCard">灶火有序：<br><b>先中 · 再左 · 后右</b><br>水开了，窗上有话。</div>
        <button type="button" class="bigBtn" id="cabTake">拿走火柴和纸条</button>`);
      const take = $('cabTake');
      if (take) take.addEventListener('click', () => {
        st.tookCabinet = true; st.moves++;
        addItem('🔥', '火柴'); addItem('📜', '纸条：中→左→右'); sGood();
        say('火柴到手。先中、再左、后右——去点灶！', 'think');
        closePanel(); objective();
      });
      const ok = $('cabOk'); if (ok) ok.addEventListener('click', closePanel);
      return;
    }
    let entry = '';
    openPanel('🔐 茶柜 · 三位密码盘', `
      <p class="panelHint">茶柜上了密码锁。线索就藏在明处——<br>想想那三只盖碗的碗底。</p>
      <div class="keypadDisplay" id="kpDisp">···</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) =>
        `<button type="button" data-key="${n}">${n}</button>`).join('')}
        <button type="button" class="act" data-key="clear">清除</button>
        <button type="button" data-key="0">0</button>
        <button type="button" class="act" data-key="enter">开锁</button>
      </div>`);
    const disp = () => { $('kpDisp').textContent = (entry + '···').slice(0, 3); };
    $('panelBody').querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.key; st.moves++;
      if (k === 'clear') { entry = ''; sClick(); }
      else if (k === 'enter') {
        if (entry === CODE) {
          st.cabinetOpen = true; sGood();
          say('咔哒！茶柜开了。', 'win');
          panelCabinet(); objective(); return;
        }
        sBad(); panelMsg(entry.length < 3 ? '密码是三位，先输满再开锁。' : '不对，密码盘闪了红灯。盖碗底的数字，再想想？', true);
        entry = '';
      } else if (entry.length < 3) { entry += k; beep(520 + Number(k) * 40, .08, 'triangle', .09); }
      disp();
    }));
  }

  function panelStove() {
    const hasMatches = st.inventory.some((i) => i.name === '火柴');
    openPanel('🔥 三眼灶', `
      <p class="panelHint">${st.stoveDone
        ? '水开了，蒸汽糊满了窗玻璃——<b>窗上好像写了字</b>，去看看。'
        : hasMatches
          ? '划根火柴，按纸条的顺序点火：<b>先中 · 再左 · 后右</b>。点错了火就灭，得重来。'
          : '灶是冷的，手边没有火。先找找能点火的东西——茶柜里也许有。'}</p>
      <div class="burners">${[0, 1, 2].map((i) => `
        <button type="button" class="burner ${st.burnersLit[i] ? 'lit' : ''}" data-burner="${i}">
          <span class="flame">${st.burnersLit[i] ? '🔥' : '·'}</span>${'左中右'[i]}眼灶
        </button>`).join('')}</div>`);
    $('panelBody').querySelectorAll('[data-burner]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.burner); st.moves++;
      if (st.stoveDone) { panelMsg('水已经开了，去看窗玻璃上的蒸汽字。'); return; }
      if (!hasMatches) { sBad(); panelMsg('没有火柴，点不着。先开茶柜。', true); return; }
      if (i === STOVE_ORDER[st.stoveStep]) {
        st.burnersLit[i] = true; st.stoveStep++;
        beep(392 + st.stoveStep * 130, .18, 'triangle', .12);
        if (st.stoveStep === 3) {
          st.stoveDone = true; sGood();
          addItem('💨', '蒸汽字：3·1·5·2·4');
          say('水开了！窗玻璃上浮出字了——3、1、5、2、4！', 'win');
          panelStove(); objective(); return;
        }
        panelStove(); panelMsg(`点着了（${st.stoveStep}/3），下一眼是「${'左中右'[STOVE_ORDER[st.stoveStep]]}」。`);
      } else {
        st.burnersLit = [false, false, false]; st.stoveStep = 0; sBad();
        panelStove(); panelMsg('顺序不对，火全灭了。纸条上写的是：先中、再左、后右。', true);
        say('哎呀，灭了。先中、再左、后右。', 'think');
      }
      objective();
    }));
  }

  function panelLanterns() {
    openPanel('🏮 五盏灯笼', `
      <p class="panelHint">${st.lanternsDone
        ? '五盏灯笼全亮了，门上的灯笼锁咔哒一声开了！'
        : st.stoveDone
          ? '蒸汽在窗上写的是 <b>3 · 1 · 5 · 2 · 4</b>——按这个顺序，从左数第几盏就点第几盏。点错全灭。'
          : '五盏灯笼连着门锁，顺序不对点不亮。顺序的线索……也许要等水开了才看得见。'}</p>
      <div class="lanternRow">${[1, 2, 3, 4, 5].map((n) => `
        <button type="button" class="lanternBtn ${st.lanternsLit.includes(n) ? 'lit' : ''}" data-lantern="${n}" aria-label="第${n}盏灯笼">${'茶馆夜灯笼'[n - 1]}</button>`).join('')}
      </div>
      <p class="panelHint">从左往右：第 1 盏「茶」· 第 2 盏「馆」· 第 3 盏「夜」· 第 4 盏「灯」· 第 5 盏「笼」</p>`);
    $('panelBody').querySelectorAll('[data-lantern]').forEach((b) => b.addEventListener('click', () => {
      const n = Number(b.dataset.lantern); st.moves++;
      if (st.lanternsDone) { panelMsg('灯笼全亮，门锁已开——去推门吧！'); return; }
      if (n === LANTERN_ORDER[st.lanternsLit.length]) {
        st.lanternsLit.push(n);
        beep(587 + st.lanternsLit.length * 98, .22, 'sine', .13);
        if (st.lanternsLit.length === 5) {
          st.lanternsDone = true; sGood();
          say('全亮了！门锁开了，冲鸭——不对，冲蛙！', 'win');
          panelLanterns(); objective(); return;
        }
        panelLanterns(); panelMsg(`第 ${n} 盏亮了（${st.lanternsLit.length}/5），下一盏是第 ${LANTERN_ORDER[st.lanternsLit.length]} 盏。`);
      } else {
        st.lanternsLit = []; sBad();
        panelLanterns();
        panelMsg(st.stoveDone ? '顺序不对，灯笼全灭了。窗上写的是 3·1·5·2·4。' : '顺序不对，灯笼全灭了。先想办法让水开起来，窗上会有话。', true);
      }
      objective();
    }));
  }

  function panelScroll() {
    openPanel('🖼️ 墙上的字幅', `
      <p class="panelHint">字幅就挂在明处，是老掌柜留给夜里被锁住的人的：</p>
      <div class="clueBig">盖碗藏数</div><div class="clueBig">灶火有序</div><div class="clueBig">灯笼指路</div>
      <p class="panelHint">三把锁，三句话，一步都跳不过去。</p>`);
    say('盖碗藏数、灶火有序、灯笼指路。记下了。', 'think');
  }

  function panelWindow() {
    if (st.stoveDone) {
      st.steamSeen = true;
      openPanel('🪟 窗玻璃上的蒸汽字', `
        <p class="panelHint">水汽糊满玻璃，有人用手指在雾气里写过：</p>
        <div class="clueBig">3 · 1 · 5 · 2 · 4</div>
        <p class="panelHint">这是点亮五盏灯笼的顺序（从左数第几盏）。</p>`);
      say('3、1、5、2、4。灯笼，轮到你们了。', 'think');
    } else {
      openPanel('🪟 窗外', `
        <p class="panelHint">月亮挂在竹梢上，巷子里飘着火锅香。<br>窗棂是死的，翻不出去——只能走门。</p>
        <p class="panelHint">玻璃凉凉的，要是屋里有蒸汽，说不定能显出什么字。</p>`);
      say('窗翻不出去。还是得解门上的灯笼锁。', 'think');
    }
  }

  function tryDoor() {
    st.moves++;
    if (st.won) return;
    if (!st.lanternsDone) {
      sBad();
      say('门纹丝不动，灯笼锁还亮着红灯。五盏灯笼，全点亮才行。', 'think');
      openPanel('🚪 茶馆的门', `
        <p class="panelHint">门上挂着一把<b>灯笼锁</b>，红灯亮着。<br>
        五盏灯笼按对顺序全亮，锁才会开。</p>
        <p class="panelHint">${st.stoveDone ? '顺序在窗玻璃的蒸汽字上：<b>3 · 1 · 5 · 2 · 4</b>。' : '顺序藏在哪儿？字幅说「灯笼指路」，可路得先有光——先让灶上的水开起来。'}</p>`);
      return;
    }
    st.doorOpen = true; st.won = true; st.mood = 'win';
    clearInterval(timerId); sWin(); objective();
    const secs = Math.floor((Date.now() - startedAt) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
    setTimeout(() => {
      $('overlayKicker').textContent = '清晨 · 巷口 · 第一碗盖碗茶';
      $('overlaySub').textContent = '逃 出 成 功';
      $('overlayText').innerHTML =
        `奶蛙推开门，成都的清晨扑面而来。<br>用时 <b>${mm}:${ss}</b> · 探索 ${st.moves} 步 · 用了 ${st.hints} 次提示。<br>三把锁全解：盖碗 4·7·2 → 灶火 中·左·右 → 灯笼 3·1·5·2·4。`;
      $('startBtn').textContent = '再玩一次 ↻';
      $('overlay').hidden = false;
    }, 900);
    say('出来啦！老板，来碗盖碗茶，多放茉莉花！', 'win', 6000);
  }

  /* ---------- hotspots ---------- */
  const SPOTS = [
    { id: 'gaiwan', label: '1 三只盖碗', x: 21.5, y: 68, fn: panelGaiwan },
    { id: 'scroll', label: '2 字幅', x: 50, y: 31, fn: panelScroll },
    { id: 'window', label: '3 窗', x: 22.5, y: 34, fn: panelWindow },
    { id: 'stove', label: '4 三眼灶', x: 52, y: 74, fn: panelStove },
    { id: 'cabinet', label: '5 茶柜密码盘', x: 71.7, y: 70, fn: panelCabinet },
    { id: 'lanterns', label: '6 五盏灯笼', x: 50, y: 21, fn: panelLanterns },
    { id: 'door', label: '7 门', x: 89.5, y: 63, fn: tryDoor },
  ];
  const hsBox = $('hotspots');
  for (const s of SPOTS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hotspot'; b.dataset.spot = s.id; b.dataset.label = s.label;
    b.setAttribute('aria-label', s.label);
    b.addEventListener('click', () => { if (st.started && !st.won) { sClick(); s.fn(); } });
    hsBox.appendChild(b);
  }
  // Hotspots track the canvas rectangle, so portrait phones (room band centred
  // in a tall stage) stay aligned with the drawing.
  function layoutHotspots() {
    const stage = $('stage').getBoundingClientRect();
    const room = canvas.getBoundingClientRect();
    document.querySelectorAll('.hotspot').forEach((b, i) => {
      b.style.left = (room.left - stage.left + (SPOTS[i].x / 100) * room.width) + 'px';
      b.style.top = (room.top - stage.top + (SPOTS[i].y / 100) * room.height) + 'px';
    });
  }
  window.addEventListener('resize', layoutHotspots);
  requestAnimationFrame(layoutHotspots);

  function hint() {
    if (!st.started || st.won) return;
    st.hints++;
    const text = !st.codeKnown ? '点桌上的三只盖碗，一只只翻过来看碗底，数字从左往右读。'
      : !st.cabinetOpen ? '密码是 4·7·2，去点茶柜，在密码盘上输进去再按「开锁」。'
      : !st.tookCabinet ? '茶柜开了，点它把火柴和纸条拿走。'
      : !st.stoveDone ? '点三眼灶，按纸条顺序点火：先中、再左、后右。'
      : !st.lanternsDone ? '点五盏灯笼，按窗上蒸汽字的顺序：3、1、5、2、4。'
      : '点右边的门，推门出去！';
    say(text, 'think', 5200); beep(988, .12, 'sine', .09);
  }

  function start() {
    const keepSound = soundOn;
    st = freshState(); soundOn = keepSound;
    st.started = true; startedAt = Date.now();
    clearInterval(timerId); timerId = setInterval(tickTimer, 500); tickTimer();
    $('overlay').hidden = true; closePanel();
    renderInventory(); objective();
    say('打烊被锁里头了……先看看桌上的盖碗吧。', 'think', 5000);
  }

  $('startBtn').addEventListener('click', start);
  $('restartBtn').addEventListener('click', () => { if (st.started) start(); });
  $('hintBtn').addEventListener('click', hint);
  $('soundBtn').addEventListener('click', () => {
    soundOn = !soundOn; $('soundBtn').textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) sClick();
  });
  $('panelClose').addEventListener('click', closePanel);
  $('panelShade').addEventListener('click', (e) => { if (e.target === $('panelShade')) closePanel(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closePanel(); return; }
    if (!st.started || st.won) {
      if ((e.key === 'Enter' || e.key === ' ') && !$('overlay').hidden) { e.preventDefault(); start(); }
      return;
    }
    if (e.key >= '1' && e.key <= '7' && $('panelShade').hidden) {
      const s = SPOTS[Number(e.key) - 1]; sClick(); s.fn();
    } else if (e.key === 'h' || e.key === 'H') hint();
    else if (!$('panelShade').hidden && e.key >= '0' && e.key <= '9') {
      const btn = $('panelBody').querySelector(`[data-key="${e.key}"]`);
      if (btn) btn.click();
    } else if (!$('panelShade').hidden && e.key === 'Enter') {
      const btn = $('panelBody').querySelector('[data-key="enter"]');
      if (btn) btn.click();
    }
  });

  /* ---------- render loop ---------- */
  function frame(t) {
    ctx.clearRect(0, 0, Art.W, Art.H);
    Art.drawRoom(ctx, st, t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  renderInventory(); objective();

  /* ---------- deterministic screenshot states (?shot=…) ---------- */
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    if (shot !== 'cover') st.started = true;
    startedAt = Date.now() - 83000; tickTimer();
    if (shot === 'room' || shot === 'puzzle' || shot === 'escape') {
      $('overlay').hidden = true;
      st.cupsFlipped = [true, true, true]; st.codeKnown = true;
      st.cabinetOpen = true; st.tookCabinet = true;
      st.burnersLit = [true, true, true]; st.stoveStep = 3; st.stoveDone = true; st.steamSeen = true;
      addItem('🔢', '密码 4·7·2'); addItem('🔥', '火柴'); addItem('📜', '纸条：中→左→右'); addItem('💨', '蒸汽字：3·1·5·2·4');
      if (shot === 'room') { st.lanternsLit = [3, 1]; say('蒸汽字是 3·1·5·2·4，灯笼一盏盏来。', 'think', 60000); }
      if (shot === 'puzzle') {
        st.cabinetOpen = false; st.tookCabinet = false; st.stoveDone = false;
        st.burnersLit = [false, false, false]; st.stoveStep = 0;
        st.inventory = [{ icon: '🔢', name: '密码 4·7·2' }]; renderInventory();
        panelCabinet();
        $('panelBody').querySelector('[data-key="4"]').click();
        $('panelBody').querySelector('[data-key="7"]').click();
        $('panelMsg').textContent = '盖碗底的数字：4 · 7 · 2';
      }
      if (shot === 'escape') {
        st.lanternsLit = [3, 1, 5, 2, 4]; st.lanternsDone = true; st.doorOpen = true; st.won = true; st.mood = 'win';
        $('overlayKicker').textContent = '清晨 · 巷口 · 第一碗盖碗茶';
        $('overlaySub').textContent = '逃 出 成 功';
        $('overlayText').innerHTML = '奶蛙推开门，成都的清晨扑面而来。<br>用时 <b>01:23</b> · 三把锁全解：<br>盖碗 4·7·2 → 灶火 中·左·右 → 灯笼 3·1·5·2·4。';
        $('startBtn').textContent = '再玩一次 ↻';
        $('overlay').hidden = false;
        say('出来啦！老板，来碗盖碗茶！', 'win', 60000);
      }
      objective();
    }
  }
  window.__lanternEscape = { get state() { return st; }, start };
})();
