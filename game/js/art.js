'use strict';
/* Lantern Escape — all scenery is drawn in code: a Chengdu old teahouse at night,
   one room in a single frame, and the frog in his fixed outfit (yellow round face,
   green round eyes, brown newsboy cap, white shirt, grey vest, brown long coat). */
const Art = (() => {
  const W = 960, H = 600;
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function grad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [p, col] of stops) g.addColorStop(p, col);
    return g;
  }
  function wood(c, x, y, w, h, base, dark) {
    c.fillStyle = base; c.fillRect(x, y, w, h);
    c.strokeStyle = dark; c.lineWidth = 1.4; c.globalAlpha = .5;
    for (let i = 1; i < 5; i++) {
      c.beginPath();
      c.moveTo(x, y + (h / 5) * i + Math.sin(i * 7 + x) * 2);
      c.bezierCurveTo(x + w * .3, y + (h / 5) * i - 3, x + w * .7, y + (h / 5) * i + 3, x + w, y + (h / 5) * i);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  function drawLantern(c, x, y, lit, t, i, label) {
    const sway = Math.sin(t / 900 + i * 1.7) * 3;
    c.strokeStyle = '#3a2410'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, 58); c.lineTo(x + sway, y - 34); c.stroke();
    if (lit) {
      const glow = c.createRadialGradient(x + sway, y, 4, x + sway, y, 86);
      glow.addColorStop(0, 'rgba(255,196,64,.55)'); glow.addColorStop(1, 'rgba(255,196,64,0)');
      c.fillStyle = glow; c.beginPath(); c.arc(x + sway, y, 86, 0, 7); c.fill();
    }
    c.fillStyle = '#6b4214'; c.fillRect(x + sway - 13, y - 38, 26, 9);
    const body = c.createRadialGradient(x + sway - 8, y - 10, 5, x + sway, y, 42);
    if (lit) { body.addColorStop(0, '#fff3b0'); body.addColorStop(.65, '#ffb52e'); body.addColorStop(1, '#e07b16'); }
    else { body.addColorStop(0, '#e0a37c'); body.addColorStop(.7, '#c96a3a'); body.addColorStop(1, '#9c4a24'); }
    c.fillStyle = body;
    c.beginPath(); c.ellipse(x + sway, y, 33, 38, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(122,52,16,.65)'; c.lineWidth = 1.6;
    for (const k of [-20, -10, 0, 10, 20]) {
      c.beginPath(); c.ellipse(x + sway, y, Math.max(4, 33 - Math.abs(k) * 1.15), 38, 0, 0, 7); c.stroke();
    }
    c.fillStyle = lit ? '#8a2c04' : '#5c2410';
    c.font = '900 25px "PingFang SC","Microsoft YaHei",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, x + sway, y + 1);
    c.fillStyle = '#6b4214'; c.fillRect(x + sway - 13, y + 36, 26, 8);
    c.strokeStyle = '#c0392b'; c.lineWidth = 2;
    for (let s = -8; s <= 8; s += 4) {
      c.beginPath(); c.moveTo(x + sway + s, y + 44); c.lineTo(x + sway + s + Math.sin(t / 500 + s) * 2, y + 62); c.stroke();
    }
  }

  function drawFrog(c, x, y, s, t, mood) {
    const bob = Math.sin(t / 620) * 2.2;
    c.save(); c.translate(x, y + bob); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath(); c.ellipse(0, 118 - bob, 58, 11, 0, 0, 7); c.fill();
    // brown herringbone long coat
    c.fillStyle = grad(c, -52, -6, 52, 116, [[0, '#7a5230'], [1, '#54371d']]);
    c.beginPath();
    c.moveTo(-34, -8); c.quadraticCurveTo(-56, 52, -50, 114); c.lineTo(-14, 114);
    c.lineTo(0, 34); c.lineTo(14, 114); c.lineTo(50, 114);
    c.quadraticCurveTo(56, 52, 34, -8); c.quadraticCurveTo(0, -20, -34, -8); c.fill();
    c.strokeStyle = 'rgba(40,24,10,.45)'; c.lineWidth = 1.3;
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) {
      c.beginPath(); c.moveTo(d * 16, 6 + i * 13); c.lineTo(d * 44, 16 + i * 13); c.stroke();
    }
    // white shirt + grey vest
    c.fillStyle = '#fdfaf2';
    c.beginPath(); c.moveTo(-17, -14); c.lineTo(17, -14); c.lineTo(9, 58); c.lineTo(-9, 58); c.closePath(); c.fill();
    c.fillStyle = '#6d7076';
    c.beginPath(); c.moveTo(-30, -12); c.lineTo(-13, -14); c.lineTo(-7, 62); c.lineTo(-26, 62); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(30, -12); c.lineTo(13, -14); c.lineTo(7, 62); c.lineTo(26, 62); c.closePath(); c.fill();
    c.fillStyle = '#3c3f44';
    for (const by of [8, 26, 44]) { c.beginPath(); c.arc(-15, by, 2.6, 0, 7); c.arc(15, by, 2.6, 0, 7); c.fill(); }
    // arms in coat sleeves, yellow hands
    c.strokeStyle = '#654325'; c.lineWidth = 17; c.lineCap = 'round';
    const wave = mood === 'win' ? Math.sin(t / 130) * 14 : 0;
    c.beginPath(); c.moveTo(-36, 2); c.quadraticCurveTo(-58, 38, -52, 72); c.stroke();
    c.beginPath(); c.moveTo(36, 2);
    if (mood === 'win') c.quadraticCurveTo(62, -22, 66, -48 + wave); else c.quadraticCurveTo(58, 38, 52, 72);
    c.stroke();
    c.fillStyle = '#ffd83d';
    c.beginPath(); c.arc(-52, 76, 9, 0, 7); c.fill();
    c.beginPath(); c.arc(mood === 'win' ? 67 : 52, mood === 'win' ? -52 + wave : 76, 9, 0, 7); c.fill();
    // shoes
    c.fillStyle = '#2e1c0e';
    c.beginPath(); c.ellipse(-24, 118, 17, 7, 0, 0, 7); c.ellipse(24, 118, 17, 7, 0, 0, 7); c.fill();
    // yellow round face
    const face = c.createRadialGradient(-14, -72, 8, 0, -52, 58);
    face.addColorStop(0, '#ffe873'); face.addColorStop(1, '#f5c81e');
    c.fillStyle = face;
    c.beginPath(); c.ellipse(0, -50, 47, 42, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,140,90,.45)';
    c.beginPath(); c.ellipse(-32, -34, 9, 6, 0, 0, 7); c.ellipse(32, -34, 9, 6, 0, 0, 7); c.fill();
    // green round eyes, black pupils
    for (const d of [-1, 1]) {
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(d * 18, -58, 13.5, 0, 7); c.fill();
      c.fillStyle = '#1fae4e'; c.beginPath(); c.arc(d * 18, -58, 10.5, 0, 7); c.fill();
      c.fillStyle = '#101410'; c.beginPath(); c.arc(d * 18 + (mood === 'think' ? 3 : 0), -58, 5.2, 0, 7); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(d * 18 - 3.4, -62, 2.4, 0, 7); c.fill();
    }
    // thin smiling mouth
    c.strokeStyle = '#7a4b12'; c.lineWidth = 2.6;
    c.beginPath();
    if (mood === 'win') c.arc(0, -36, 15, .15 * Math.PI, .85 * Math.PI);
    else if (mood === 'think') { c.moveTo(-8, -32); c.quadraticCurveTo(1, -27, 9, -32); }
    else c.arc(0, -40, 13, .2 * Math.PI, .8 * Math.PI);
    c.stroke();
    // brown newsboy cap
    c.fillStyle = grad(c, -48, -102, 48, -72, [[0, '#8a5f36'], [1, '#654325']]);
    c.beginPath(); c.ellipse(0, -84, 48, 24, 0, Math.PI, 0); c.quadraticCurveTo(0, -70, -48, -84); c.fill();
    c.strokeStyle = 'rgba(46,28,12,.5)'; c.lineWidth = 1.4;
    for (const k of [-30, -15, 0, 15, 30]) { c.beginPath(); c.moveTo(k, -104 + Math.abs(k) * .32); c.quadraticCurveTo(k * 1.15, -88, k * 1.35, -78); c.stroke(); }
    c.fillStyle = '#54371d';
    c.beginPath(); c.ellipse(0, -76, 56, 9, 0, 0, 7); c.fill();
    c.fillStyle = '#7a5230'; c.beginPath(); c.arc(0, -105, 6, 0, 7); c.fill();
    c.restore();
  }

  function drawRoom(c, st, t) {
    // plaster wall with a warm night wash
    c.fillStyle = grad(c, 0, 0, 0, 470, [[0, '#5d4630'], [.55, '#7d5f3d'], [1, '#8a6a44']]);
    c.fillRect(0, 0, W, 472);
    c.globalAlpha = .16; c.fillStyle = '#2e1e0e';
    for (let i = 0; i < 46; i++) c.fillRect((i * 173) % W, (i * 97) % 440, 34, 5);
    c.globalAlpha = 1;
    // brick wainscot
    c.fillStyle = '#6e4a34'; c.fillRect(0, 398, W, 74);
    c.strokeStyle = 'rgba(40,22,12,.55)'; c.lineWidth = 2;
    for (let y = 398; y <= 472; y += 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let row = 0; row < 4; row++) for (let x = (row % 2) * 42; x < W; x += 84) {
      c.beginPath(); c.moveTo(x, 398 + row * 18); c.lineTo(x, 416 + row * 18); c.stroke();
    }
    // floor boards in perspective
    c.fillStyle = grad(c, 0, 472, 0, H, [[0, '#7a5636'], [1, '#4a3018']]);
    c.fillRect(0, 472, W, H - 472);
    c.strokeStyle = 'rgba(30,18,8,.6)'; c.lineWidth = 2;
    for (let i = -6; i <= 14; i++) { c.beginPath(); c.moveTo(i * 80, 472); c.lineTo(i * 80 + (i * 80 - 480) * .28, H); c.stroke(); }
    for (const y of [492, 518, 550]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // roof beams
    wood(c, 0, 0, W, 34, '#4a3018', '#2e1c0e');
    for (const x of [70, 310, 550, 790]) wood(c, x, 0, 34, 472, '#54371d', '#33200f');
    wood(c, 0, 34, W, 24, '#5d3f22', '#38240f');

    // window with lattice + bamboo + moon (left)
    c.fillStyle = '#16283a'; rr(c, 118, 96, 196, 218, 8); c.fill();
    const sky = grad(c, 0, 96, 0, 314, [[0, '#1d3a56'], [1, '#0e1e30']]);
    c.fillStyle = sky; rr(c, 126, 104, 180, 202, 6); c.fill();
    c.fillStyle = '#f7e8b8'; c.beginPath(); c.arc(268, 140, 21, 0, 7); c.fill();
    c.fillStyle = '#1d3a56'; c.beginPath(); c.arc(258, 134, 18, 0, 7); c.fill();
    c.fillStyle = '#fff6d8';
    for (let i = 0; i < 22; i++) c.fillRect(134 + (i * 67) % 164, 112 + (i * 41) % 180, 2.2, 2.2);
    c.strokeStyle = '#2e6b3e'; c.lineWidth = 7; c.lineCap = 'round';
    for (const bx of [152, 186, 228]) {
      c.beginPath(); c.moveTo(bx, 306); c.quadraticCurveTo(bx + 12, 210, bx - 4, 116); c.stroke();
      c.fillStyle = '#3f9e57';
      for (let i = 0; i < 6; i++) {
        c.save(); c.translate(bx + (i % 2 ? 12 : -12), 140 + i * 27); c.rotate(i % 2 ? .7 : -2.4);
        c.beginPath(); c.ellipse(13, 0, 15, 4.6, 0, 0, 7); c.fill(); c.restore();
      }
    }
    if (st.stoveDone) { // steam writing on the cold glass
      c.fillStyle = 'rgba(230,244,255,.34)'; rr(c, 126, 104, 180, 202, 6); c.fill();
      c.fillStyle = '#12314e'; c.font = '900 44px Georgia,serif'; c.textAlign = 'center';
      c.fillText('3·1·5', 216, 196); c.fillText('2·4', 216, 252);
    }
    c.strokeStyle = '#4a3018'; c.lineWidth = 9; rr(c, 118, 96, 196, 218, 8); c.stroke();
    c.lineWidth = 5;
    for (const x of [167, 216, 265]) { c.beginPath(); c.moveTo(x, 96); c.lineTo(x, 314); c.stroke(); }
    for (const y of [150, 205, 260]) { c.beginPath(); c.moveTo(118, y); c.lineTo(314, y); c.stroke(); }

    // hanging scroll with the plain-sight clue (centre)
    c.fillStyle = '#f3e6c8'; rr(c, 392, 156, 176, 168, 4); c.fill();
    c.strokeStyle = '#8a5a24'; c.lineWidth = 4; rr(c, 392, 156, 176, 168, 4); c.stroke();
    wood(c, 384, 148, 192, 13, '#6b4214', '#4a2c0e'); wood(c, 384, 322, 192, 13, '#6b4214', '#4a2c0e');
    c.fillStyle = '#3a2410'; c.textAlign = 'center';
    c.font = '900 30px "PingFang SC","Microsoft YaHei",sans-serif';
    c.fillText('盖碗藏数', 480, 202); c.fillText('灶火有序', 480, 248); c.fillText('灯笼指路', 480, 294);
    c.fillStyle = '#b33a1e'; rr(c, 528, 282, 28, 28, 4); c.fill();
    c.fillStyle = '#fff3d6'; c.font = '900 19px sans-serif'; c.fillText('茶', 542, 303);

    // menu board (right of scroll)
    c.fillStyle = '#2e2418'; rr(c, 596, 162, 118, 138, 6); c.fill();
    c.strokeStyle = '#8a5a24'; c.lineWidth = 4; rr(c, 596, 162, 118, 138, 6); c.stroke();
    c.fillStyle = '#f5e9d3'; c.font = '700 19px "PingFang SC",sans-serif'; c.textAlign = 'left';
    c.fillText('盖碗茶', 612, 192); c.fillText('茉莉花', 612, 222); c.fillText('竹叶青', 612, 252); c.fillText('老鹰茶', 612, 282);
    c.fillStyle = '#ffd76a'; c.textAlign = 'right';
    c.fillText('5', 698, 192); c.fillText('8', 698, 222); c.fillText('10', 698, 252); c.fillText('6', 698, 282);

    // five lanterns
    const lx = [150, 330, 480, 630, 790];
    lx.forEach((x, i) => drawLantern(c, x, 110, st.lanternsLit.includes(i + 1), t, i, '茶馆夜灯笼'[i]));

    // tea table with three gaiwan (left foreground)
    c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(208, 506, 132, 17, 0, 0, 7); c.fill();
    wood(c, 92, 428, 232, 20, '#6e4a26', '#4a3018');
    for (const x of [108, 292]) wood(c, x, 448, 17, 58, '#54371d', '#38240f');
    [140, 208, 276].forEach((x, i) => {
      c.fillStyle = '#cfe0d2'; c.beginPath(); c.ellipse(x, 431, 26, 6, 0, 0, 7); c.fill(); // saucer
      c.fillStyle = grad(c, x - 21, 402, x + 21, 430, [[0, '#ffffff'], [1, '#a9c4ae']]);
      c.beginPath(); c.moveTo(x - 21, 405); c.lineTo(x + 21, 405);
      c.quadraticCurveTo(x + 17, 428, x + 7, 430); c.lineTo(x - 7, 430);
      c.quadraticCurveTo(x - 17, 428, x - 21, 405); c.closePath(); c.fill(); // bowl
      c.strokeStyle = '#4a7a5e'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(x - 15, 417); c.quadraticCurveTo(x, 423, x + 15, 417); c.stroke();
      c.fillStyle = '#f4f8f0'; c.beginPath(); c.ellipse(x, 404, 19, 5.5, 0, 0, 7); c.fill(); // lid rim
      c.beginPath(); c.ellipse(x, 400, 12, 5, 0, Math.PI, 0); c.fill(); // lid dome
      c.fillStyle = '#4a7a5e'; c.beginPath(); c.arc(x, 394, 4.2, 0, 7); c.fill();
      if (!st.cupsFlipped[i]) { // tea steam curls
        c.strokeStyle = 'rgba(255,250,235,.75)'; c.lineWidth = 2.4;
        c.beginPath();
        const wob = Math.sin(t / 420 + i * 2) * 4;
        c.moveTo(x, 390); c.bezierCurveTo(x - 7 + wob, 374, x + 7 - wob, 362, x + wob, 346); c.stroke();
      }
    });
    // bamboo chairs
    for (const x of [66, 338]) {
      c.strokeStyle = '#8a6a34'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, 506); c.lineTo(x, 428); c.moveTo(x + 34, 506); c.lineTo(x + 34, 428);
      c.moveTo(x - 4, 436); c.lineTo(x + 38, 436); c.moveTo(x - 4, 462); c.lineTo(x + 38, 462); c.stroke();
    }

    // three-burner stove with kettle (centre)
    c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(500, 524, 118, 15, 0, 0, 7); c.fill();
    c.fillStyle = grad(c, 408, 420, 592, 524, [[0, '#7d6a54'], [1, '#4e3d2a']]);
    rr(c, 408, 420, 184, 100, 12); c.fill();
    c.strokeStyle = '#33261a'; c.lineWidth = 3; rr(c, 408, 420, 184, 100, 12); c.stroke();
    [446, 500, 554].forEach((x, i) => {
      c.fillStyle = '#241a10'; c.beginPath(); c.ellipse(x, 452, 25, 13, 0, 0, 7); c.fill();
      if (st.burnersLit[i]) {
        for (let f = 0; f < 5; f++) {
          const fh = 26 + Math.sin(t / 90 + f * 1.9 + i) * 7;
          c.fillStyle = f % 2 ? '#ffb52e' : '#ff7b1c';
          c.beginPath(); c.ellipse(x - 14 + f * 7, 452 - fh / 2, 5.4, fh / 2, 0, 0, 7); c.fill();
        }
        c.fillStyle = '#ffe873'; c.beginPath(); c.ellipse(x, 448, 13, 6, 0, 0, 7); c.fill();
      }
      c.fillStyle = '#c9b18a'; c.font = '800 15px sans-serif'; c.textAlign = 'center';
      c.fillText('左中右'[i], x, 498);
    });
    // kettle on the middle burner
    c.fillStyle = grad(c, 468, 372, 532, 428, [[0, '#a8b0b8'], [1, '#5f686f']]);
    c.beginPath(); c.ellipse(500, 408, 34, 24, 0, 0, 7); c.fill();
    c.strokeStyle = '#454d54'; c.lineWidth = 6;
    c.beginPath(); c.arc(500, 398, 27, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.fillStyle = '#454d54';
    c.beginPath(); c.moveTo(530, 400); c.lineTo(552, 384); c.lineTo(556, 392); c.lineTo(534, 412); c.closePath(); c.fill();
    c.beginPath(); c.arc(500, 384, 6, 0, 7); c.fill();
    if (st.stoveDone) {
      c.strokeStyle = 'rgba(255,252,240,.9)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ph = (t / 14 + i * 26) % 78;
        c.globalAlpha = .85 - ph / 110;
        c.beginPath(); c.moveTo(554, 386 - ph); c.quadraticCurveTo(566, 372 - ph, 556, 356 - ph); c.stroke();
      }
      c.globalAlpha = 1;
    }

    // locked cabinet with keypad (right-centre)
    c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(688, 522, 84, 13, 0, 0, 7); c.fill();
    wood(c, 622, 330, 132, 188, '#6e4a26', '#4a3018');
    c.strokeStyle = '#38240f'; c.lineWidth = 4; c.strokeRect(622, 330, 132, 188);
    if (st.cabinetOpen) {
      c.fillStyle = '#2a1a0c'; c.fillRect(634, 344, 108, 160);
      if (!st.tookCabinet) { c.fillStyle = '#f3dfba'; c.fillRect(652, 392, 72, 52); // folded note inside
      c.strokeStyle = '#a87c3a'; c.strokeRect(652, 392, 72, 52);
      c.fillStyle = '#b33a1e'; c.fillRect(664, 356, 48, 26); // matchbox
      c.fillStyle = '#ffe9b8'; c.font = '900 15px sans-serif'; c.textAlign = 'center'; c.fillText('火柴', 688, 374); }
      else { c.strokeStyle = '#54371d'; c.lineWidth = 4; c.beginPath(); c.moveTo(634, 410); c.lineTo(742, 410); c.moveTo(634, 462); c.lineTo(742, 462); c.stroke();
        c.fillStyle = '#8a6a44'; c.beginPath(); c.ellipse(672, 396, 17, 12, 0, 0, 7); c.ellipse(706, 448, 17, 12, 0, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(120,78,36,.92)';
      c.beginPath(); c.moveTo(622, 330); c.lineTo(588, 356); c.lineTo(588, 500); c.lineTo(622, 518); c.closePath(); c.fill();
    } else {
      c.strokeStyle = '#4a3018'; c.lineWidth = 3; c.strokeRect(636, 344, 104, 160);
      c.fillStyle = '#241708'; rr(c, 656, 382, 64, 84, 8); c.fill(); // keypad plate
      c.fillStyle = '#ffd76a'; c.font = '900 19px monospace'; c.textAlign = 'center';
      c.fillText('●●●', 688, 406);
      c.fillStyle = '#e8d5ae';
      for (let r2 = 0; r2 < 3; r2++) for (let col = 0; col < 3; col++) {
        c.beginPath(); c.arc(672 + col * 16, 424 + r2 * 15, 4.6, 0, 7); c.fill();
      }
      c.fillStyle = '#c0392b'; c.beginPath(); c.arc(688, 362, 6, 0, 7); c.fill();
    }
    c.fillStyle = '#ffe9b8'; c.font = '800 16px "PingFang SC",sans-serif'; c.textAlign = 'center';
    c.fillText('茶柜', 688, 320);

    // door (far right)
    const dx = 796;
    c.fillStyle = st.doorOpen ? '#ffe9a8' : '#241708';
    c.fillRect(dx, 238, 128, 284);
    if (st.doorOpen) {
      const dawn = grad(c, dx, 238, dx, 522, [[0, '#fff3c0'], [1, '#ffb52e']]);
      c.fillStyle = dawn; c.fillRect(dx, 238, 128, 284);
      c.fillStyle = '#7a4b12'; c.font = '900 26px "PingFang SC",sans-serif'; c.textAlign = 'center';
      c.fillText('出 口', dx + 64, 330);
      c.fillStyle = 'rgba(122,75,18,.85)';
      c.beginPath(); c.ellipse(dx + 64, 470, 46, 12, 0, 0, 7); c.fill();
    }
    wood(c, dx + (st.doorOpen ? -34 : 0), 238, st.doorOpen ? 34 : 128, 284, '#5d3f22', '#38240f');
    c.strokeStyle = '#33200f'; c.lineWidth = 5; c.strokeRect(dx, 238, 128, 284);
    if (!st.doorOpen) {
      c.strokeStyle = 'rgba(40,24,10,.65)'; c.lineWidth = 3;
      c.strokeRect(dx + 16, 262, 96, 96); c.strokeRect(dx + 16, 382, 96, 104);
      c.fillStyle = '#c9a15f'; c.beginPath(); c.arc(dx + 104, 392, 9, 0, 7); c.fill();
      c.fillStyle = st.lanternsDone ? '#2ecc71' : '#e74c3c';
      c.beginPath(); c.arc(dx + 64, 300, 8, 0, 7); c.fill();
      c.fillStyle = '#ffe9b8'; c.font = '800 15px sans-serif'; c.textAlign = 'center';
      c.fillText(st.lanternsDone ? '锁已开 · 点门出去' : '灯笼锁', dx + 64, 226);
    }

    // potted plant + ear-pick sign, teahouse flavour
    c.fillStyle = '#9c4a24'; c.beginPath(); c.moveTo(330, 500); c.lineTo(364, 500); c.lineTo(358, 534); c.lineTo(336, 534); c.closePath(); c.fill();
    c.strokeStyle = '#2e7a44'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      c.beginPath(); c.moveTo(347, 502);
      c.quadraticCurveTo(347 + (i - 3) * 12, 462, 347 + (i - 3) * 17, 438 + Math.abs(i - 3) * 7); c.stroke();
    }

    drawFrog(c, 398, 424, 0.9, t, st.mood);

    // warm vignette + lantern light wash
    const v = c.createRadialGradient(480, 300, 260, 480, 300, 640);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,0,.5)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    if (st.lanternsLit.length) {
      c.fillStyle = `rgba(255,170,50,${0.035 * st.lanternsLit.length})`;
      c.fillRect(0, 0, W, H);
    }
  }
  return { drawRoom, drawFrog, W, H };
})();
