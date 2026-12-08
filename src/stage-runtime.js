/**
 * Antigravity Standalone Custom Mascot Stage Engine (src/stage-runtime.js)
 * Zero external dependencies. Runs directly inside Antigravity's Electron renderer.
 * Supports unlimited custom PNG pets, 60fps collar-pivot articulated drag physics,
 * autonomous patrolling, signature solo ultimates (Kurama / Susanoo / Flame / Lightning / Sakura / Starlight),
 * 4 full-stage cross-pet combo animations, and AI-streaming chakra resonance.
 */
(function (root) {
  'use strict';

  const STAGE_ID = 'ag-standalone-pet-stage';
  const CV_W = 144;
  const CV_H = 124;
  const HIT_W = 96;
  const HIT_H = 84;
  const COMBO_H = 136;

  function hash(n) {
    const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  function drawBolt(ctx, x0, y0, x1, y1, segs, jitter, seed, width, outerColor, coreColor) {
    const pts = [[x0, y0]];
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const off = (hash(seed + i * 17.3) - 0.5) * 2 * jitter;
      pts.push([x0 + dx * t + nx * off, y0 + dy * t + ny * off]);
    }
    pts.push([x1, y1]);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = outerColor; ctx.lineWidth = width * 2.1; ctx.globalAlpha = 0.55; ctx.stroke();
    ctx.strokeStyle = coreColor; ctx.lineWidth = width; ctx.globalAlpha = 0.96; ctx.stroke();
    ctx.restore();
  }

  // ==================== TITAN / ULTIMATE BACK & FRONT LAYERS ====================
  function drawSusanooBack(ctx, sec, power) {
    if (power <= 0.02) return;
    ctx.save();
    const scaleIn = 0.72 + 0.28 * Math.min(1, power * 1.15);
    const hover = Math.sin(sec * 3.4) * 2.2;
    const pulse = 0.88 + Math.sin(sec * 6.2) * 0.12;
    ctx.globalAlpha = Math.min(1, power);
    ctx.scale(scaleIn, scaleIn);
    ctx.translate(0, hover);

    const g = ctx.createRadialGradient(0, -56, 8, 0, -56, 66);
    g.addColorStop(0, 'rgba(168,85,247,0.52)');
    g.addColorStop(0.45, 'rgba(126,34,206,0.34)');
    g.addColorStop(0.78, 'rgba(88,28,135,0.14)');
    g.addColorStop(1, 'rgba(59,7,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -56, 60, 62, 0, 0, Math.PI * 2); ctx.fill();

    for (let i = 0; i < 10; i++) {
      const ph = ((sec * 0.95 + i * 0.13) % 1);
      const fx = (hash(i * 43 + Math.floor(sec * 4)) - 0.5) * 92;
      const fy = -8 - ph * 96;
      const fh = (12 + hash(i * 19 + Math.floor(sec * 6)) * 16) * (1 - ph * 0.45);
      const fw = (4.2 + hash(i * 11) * 3.8) * (1 - ph * 0.35);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(168,85,247,0.42)' : 'rgba(107,33,168,0.50)';
      ctx.beginPath();
      ctx.moveTo(fx - fw, fy);
      ctx.quadraticCurveTo(fx - fw * 0.3, fy - fh * 0.55, fx + Math.sin(sec * 5 + i) * 3, fy - fh);
      ctx.quadraticCurveTo(fx + fw * 0.4, fy - fh * 0.5, fx + fw, fy);
      ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle = 'rgba(76,29,149,0.42)';
    ctx.strokeStyle = 'rgba(216,180,254,' + (0.86 * pulse).toFixed(2) + ')';
    ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-46, -48); ctx.quadraticCurveTo(-50, -68, -28, -74);
    ctx.lineTo(-14, -77); ctx.lineTo(14, -77); ctx.lineTo(28, -74);
    ctx.quadraticCurveTo(50, -68, 46, -48); ctx.lineTo(38, -22);
    ctx.quadraticCurveTo(26, -6, 0, -4); ctx.quadraticCurveTo(-26, -6, -38, -22);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    for (const s of [-1, 1]) {
      ctx.fillStyle = 'rgba(107,33,168,0.52)';
      ctx.strokeStyle = 'rgba(233,213,255,' + (0.88 * pulse).toFixed(2) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(s * 22, -74); ctx.quadraticCurveTo(s * 46, -77, s * 54, -58);
      ctx.quadraticCurveTo(s * 44, -50, s * 34, -54); ctx.lineTo(s * 24, -62);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 28, -68); ctx.quadraticCurveTo(s * 43, -69, s * 49, -59); ctx.stroke();
    }

    ctx.save(); ctx.translate(0, -90);
    for (const s of [-1, 1]) {
      ctx.fillStyle = 'rgba(147,51,234,0.68)';
      ctx.strokeStyle = 'rgba(243,232,255,' + (0.95 * pulse).toFixed(2) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s * 11, -12); ctx.quadraticCurveTo(s * 24, -22, s * 30, -14);
      ctx.quadraticCurveTo(s * 22, -13, s * 16, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(192,132,252,0.85)';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(4.5, -13); ctx.lineTo(0, -10); ctx.lineTo(-4.5, -13); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 1.0; ctx.stroke();

    ctx.fillStyle = 'rgba(59,7,100,0.78)';
    ctx.strokeStyle = 'rgba(216,180,254,' + (0.95 * pulse).toFixed(2) + ')';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -17); ctx.quadraticCurveTo(16, -16, 17, -2);
    ctx.lineTo(13, 10); ctx.lineTo(0, 15); ctx.lineTo(-13, 10); ctx.lineTo(-17, -2);
    ctx.quadraticCurveTo(-16, -16, 0, -17); ctx.closePath(); ctx.fill(); ctx.stroke();

    for (const s of [-1, 1]) {
      const eg = ctx.createRadialGradient(s * 6.5, -2.5, 0.5, s * 6.5, -2.5, 6);
      eg.addColorStop(0, 'rgba(254,249,195,0.98)');
      eg.addColorStop(0.45, 'rgba(250,204,21,0.75)');
      eg.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(s * 6.5, -2.5, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(s * 2.5, -1.5); ctx.lineTo(s * 10.5, -5.2); ctx.lineTo(s * 9.2, -1.2); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(233,213,255,0.78)'; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(-7, 6); ctx.lineTo(-4, 8.5); ctx.lineTo(0, 6.8); ctx.lineTo(4, 8.5); ctx.lineTo(7, 6); ctx.stroke();
    ctx.restore();

    ctx.save(); ctx.translate(-46, -42 + Math.sin(sec * 4.5) * 2.5); ctx.rotate(sec * 2.4);
    ctx.strokeStyle = 'rgba(232,121,249,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f5d0fe';
    for (let m = 0; m < 3; m++) {
      const a = (m * Math.PI * 2) / 3;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 8.5, Math.sin(a) * 8.5, 2.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.save(); ctx.translate(46, -42 - Math.sin(sec * 4.5) * 2.5);
    ctx.strokeStyle = 'rgba(216,180,254,0.92)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-3, -18); ctx.quadraticCurveTo(14, 0, -3, 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(245,208,254,0.85)'; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(-3, -18); ctx.lineTo(-6, 0); ctx.lineTo(-3, 18); ctx.stroke();
    ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(13, 0); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawSusanooFront(ctx, sec, power) {
    if (power <= 0.02) return;
    ctx.save();
    const scaleIn = 0.72 + 0.28 * Math.min(1, power * 1.15);
    const hover = Math.sin(sec * 3.4) * 2.2;
    const pulse = 0.85 + Math.sin(sec * 6.2) * 0.15;
    ctx.globalAlpha = Math.min(0.85, power * 0.85);
    ctx.scale(scaleIn, scaleIn);
    ctx.translate(0, hover);
    for (let r = 0; r < 3; r++) {
      const ry = -16 - r * 14, span = 34 + (r === 1 ? 6 : 2);
      for (const s of [-1, 1]) {
        ctx.strokeStyle = 'rgba(168,85,247,' + (0.48 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 4.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s * span, ry - 7); ctx.quadraticCurveTo(s * (span * 0.72), ry + 4, s * 10, ry + 5); ctx.stroke();
        ctx.strokeStyle = 'rgba(243,232,255,' + (0.78 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(s * span, ry - 7); ctx.quadraticCurveTo(s * (span * 0.72), ry + 4, s * 10, ry + 5); ctx.stroke();
      }
    }
    for (let i = 0; i < 6; i++) {
      const ph = ((sec * 1.3 + i * 0.17) % 1), sx = (hash(i * 29 + 3) - 0.5) * 66, sy = -4 - ph * 82;
      ctx.fillStyle = i % 2 === 0 ? '#f5d0fe' : '#c084fc';
      ctx.globalAlpha = Math.min(1, power) * (1 - ph) * 0.85;
      ctx.fillRect(sx, sy, 2.0, 2.0);
    }
    if (Math.floor(sec * 10) % 2 === 0) {
      const sd = Math.floor(sec * 12) * 31;
      drawBolt(ctx, -36, -50, -24, -18, 4, 3.5, sd, 0.9, '#a855f7', '#faf5ff');
      drawBolt(ctx, 36, -50, 24, -18, 4, 3.5, sd + 17, 0.9, '#a855f7', '#faf5ff');
    }
    ctx.restore();
  }

  function drawKuramaBack(ctx, sec, power) {
    if (power <= 0.02) return;
    ctx.save();
    const scaleIn = 0.72 + 0.28 * Math.min(1, power * 1.15);
    const hover = Math.sin(sec * 3.8) * 2.2;
    const pulse = 0.88 + Math.sin(sec * 6.8) * 0.12;
    ctx.globalAlpha = Math.min(1, power);
    ctx.scale(scaleIn, scaleIn);
    ctx.translate(0, hover);

    const g = ctx.createRadialGradient(0, -56, 8, 0, -56, 68);
    g.addColorStop(0, 'rgba(254,240,138,0.58)');
    g.addColorStop(0.42, 'rgba(249,115,22,0.40)');
    g.addColorStop(0.75, 'rgba(234,88,12,0.16)');
    g.addColorStop(1, 'rgba(154,52,18,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -56, 64, 62, 0, 0, Math.PI * 2); ctx.fill();

    for (let i = 0; i < 9; i++) {
      const norm = (i - 4) / 4;
      const ang = -Math.PI * 0.5 + norm * 1.28 + Math.sin(sec * 4.4 + i * 0.75) * 0.14;
      const len = 56 + (1 - Math.abs(norm)) * 12 + Math.sin(sec * 5.2 + i) * 3;
      const bx = norm * 14, by = -28;
      const cx1 = bx + Math.cos(ang - 0.18) * len * 0.52, cy1 = by + Math.sin(ang - 0.18) * len * 0.52;
      const tx = bx + Math.cos(ang) * len, ty = by + Math.sin(ang) * len;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(249,115,22,0.62)' : 'rgba(251,146,60,0.58)';
      ctx.lineWidth = 6.2 - Math.abs(norm) * 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(cx1, cy1, tx, ty); ctx.stroke();
      ctx.strokeStyle = 'rgba(254,249,195,' + (0.82 * pulse).toFixed(2) + ')'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(cx1, cy1, tx, ty); ctx.stroke();
    }

    ctx.fillStyle = 'rgba(234,88,12,0.34)';
    ctx.strokeStyle = 'rgba(254,240,138,' + (0.88 * pulse).toFixed(2) + ')';
    ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-42, -38); ctx.quadraticCurveTo(-48, -64, -22, -74);
    ctx.lineTo(22, -74); ctx.quadraticCurveTo(48, -64, 42, -38);
    ctx.quadraticCurveTo(32, -10, 0, -6); ctx.quadraticCurveTo(-32, -10, -42, -38);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.save(); ctx.translate(0, -90);
    for (const s of [-1, 1]) {
      ctx.fillStyle = 'rgba(249,115,22,0.72)';
      ctx.strokeStyle = 'rgba(254,249,195,' + (0.95 * pulse).toFixed(2) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(s * 9, -11); ctx.quadraticCurveTo(s * 24, -27, s * 35, -24);
      ctx.quadraticCurveTo(s * 26, -12, s * 17, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(67,20,7,0.58)';
      ctx.beginPath(); ctx.moveTo(s * 12, -10); ctx.lineTo(s * 28, -21); ctx.lineTo(s * 17, -6); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(234,88,12,0.72)';
    ctx.strokeStyle = 'rgba(254,240,138,' + (0.96 * pulse).toFixed(2) + ')';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(14, -12); ctx.lineTo(21, -2); ctx.lineTo(15, 2); ctx.lineTo(18, 7);
    ctx.lineTo(9, 11); ctx.lineTo(0, 16); ctx.lineTo(-9, 11); ctx.lineTo(-18, 7); ctx.lineTo(-15, 2);
    ctx.lineTo(-21, -2); ctx.lineTo(-14, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(24,24,27,0.72)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -6); ctx.moveTo(-6, -11); ctx.lineTo(-3, -6); ctx.moveTo(6, -11); ctx.lineTo(3, -6); ctx.stroke();
    for (const s of [-1, 1]) {
      const eg = ctx.createRadialGradient(s * 7, -1.5, 0.5, s * 7, -1.5, 6.2);
      eg.addColorStop(0, 'rgba(254,202,202,0.98)'); eg.addColorStop(0.45, 'rgba(239,68,68,0.85)'); eg.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(s * 7, -1.5, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(s * 2.5, 0.2); ctx.lineTo(s * 11.2, -4.4); ctx.lineTo(s * 9.8, 0.6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#09090b'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(s * 7.2, -3.2); ctx.lineTo(s * 7.2, 0.4); ctx.stroke();
    }
    ctx.fillStyle = '#18181b';
    ctx.beginPath(); ctx.moveTo(-2.5, 5.5); ctx.lineTo(2.5, 5.5); ctx.lineTo(0, 8.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(-7, 10); ctx.lineTo(-4.5, 12.2); ctx.lineTo(-2, 10.4); ctx.lineTo(0, 12.0);
    ctx.lineTo(2, 10.4); ctx.lineTo(4.5, 12.2); ctx.lineTo(7, 10); ctx.stroke();
    ctx.restore();

    ctx.save(); ctx.translate(-46, -42 + Math.sin(sec * 5.2) * 2.5); ctx.rotate(sec * 6.5);
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI * 0.5);
      ctx.fillStyle = 'rgba(224,242,254,0.78)'; ctx.strokeStyle = 'rgba(56,189,248,0.92)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(7, -6, 13, -1); ctx.quadraticCurveTo(6, 4, 0, 0); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    const bbx = 46, bby = -42 - Math.sin(sec * 5.2) * 2.5, bbr = 8.2 + Math.sin(sec * 12) * 1.0;
    const bg = ctx.createRadialGradient(bbx, bby, 1, bbx, bby, bbr * 1.9);
    bg.addColorStop(0, 'rgba(192,132,252,0.95)'); bg.addColorStop(0.45, 'rgba(88,28,135,0.85)');
    bg.addColorStop(0.75, 'rgba(239,68,68,0.45)'); bg.addColorStop(1, 'rgba(30,27,75,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bbx, bby, bbr * 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e1b4b'; ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(bbx, bby, bbr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let p = 0; p < 6; p++) {
      const phase = ((sec * 2.1 + p * 0.17) % 1), a = p * 1.05 + sec * 2.8, dist = (1 - phase) * 16 + bbr * 0.6;
      ctx.fillStyle = p % 2 === 0 ? '#38bdf8' : '#ef4444';
      ctx.beginPath(); ctx.arc(bbx + Math.cos(a) * dist, bby + Math.sin(a) * dist, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawKuramaFront(ctx, sec, power) {
    if (power <= 0.02) return;
    ctx.save();
    const scaleIn = 0.72 + 0.28 * Math.min(1, power * 1.15);
    const hover = Math.sin(sec * 3.8) * 2.2;
    const pulse = 0.85 + Math.sin(sec * 6.8) * 0.15;
    ctx.globalAlpha = Math.min(0.86, power * 0.86);
    ctx.scale(scaleIn, scaleIn);
    ctx.translate(0, hover);
    for (let r = 0; r < 3; r++) {
      const ry = -14 - r * 14, span = 34 + (r === 1 ? 6 : 2);
      for (const s of [-1, 1]) {
        ctx.strokeStyle = 'rgba(249,115,22,' + (0.50 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 3.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s * span, ry - 7); ctx.quadraticCurveTo(s * (span * 0.72), ry + 4, s * 11, ry + 5); ctx.stroke();
        ctx.strokeStyle = 'rgba(254,249,195,' + (0.80 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(s * span, ry - 7); ctx.quadraticCurveTo(s * (span * 0.72), ry + 4, s * 11, ry + 5); ctx.stroke();
      }
    }
    for (let i = 0; i < 8; i++) {
      const ph = ((sec * 1.45 + i * 0.13) % 1), sx = (hash(i * 37 + 5) - 0.5) * 68, sy = -4 - ph * 86;
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
      ctx.globalAlpha = Math.min(1, power) * (1 - ph) * 0.9;
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    ctx.restore();
  }

  function drawGenericAuraBack(ctx, sec, power, preset) {
    if (power <= 0.02 || preset === 'minimal') return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, power);
    const pal = preset === 'flame'
      ? ['rgba(249,115,22,0.52)', 'rgba(220,38,38,0.28)', '#fde047']
      : preset === 'sakura'
        ? ['rgba(244,114,182,0.45)', 'rgba(251,207,232,0.25)', '#fbcfe8']
        : preset === 'lightning'
          ? ['rgba(56,189,248,0.48)', 'rgba(147,51,234,0.28)', '#bae6fd']
          : ['rgba(96,165,250,0.46)', 'rgba(129,140,248,0.26)', '#e0f2fe'];
    const g = ctx.createRadialGradient(0, -44, 6, 0, -44, 54);
    g.addColorStop(0, pal[0]); g.addColorStop(0.55, pal[1]); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -44, 50, 52, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const ph = ((sec * 1.1 + i * 0.14) % 1), sx = (hash(i * 31 + 2) - 0.5) * 64, sy = -6 - ph * 80;
      ctx.fillStyle = pal[2]; ctx.globalAlpha = Math.min(1, power) * (1 - ph) * 0.85;
      ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ==================== CHARACTER EYES, FLAMES & HAND SKILLS ====================
  function drawPetEyes(ctx, pet, drawW, drawH, intensity, dxOff = 0, dyOff = 0) {
    if (intensity <= 0.05) return;
    const fx = pet.fxPreset;
    if (fx !== 'susanoo' && fx !== 'kurama' && fx !== 'lightning') return;
    const pts = [
      [-drawW * 0.5 + drawW * pet.eyeL[0] + dxOff, -drawH + drawH * pet.eyeL[1] + dyOff],
      [-drawW * 0.5 + drawW * pet.eyeR[0] + dxOff, -drawH + drawH * pet.eyeR[1] + dyOff],
    ];
    ctx.save();
    for (const [ex, ey] of pts) {
      if (fx === 'kurama') {
        const g = ctx.createRadialGradient(ex, ey, 0.3, ex, ey, 3.8);
        g.addColorStop(0, 'rgba(254,249,195,' + (0.95 * intensity).toFixed(2) + ')');
        g.addColorStop(0.4, 'rgba(250,204,21,' + (0.85 * intensity).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(250,204,21,' + (0.94 * intensity).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(ex, ey, 1.35, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(24,24,27,' + (0.88 * intensity).toFixed(2) + ')'; ctx.lineWidth = 0.55;
        ctx.beginPath(); ctx.moveTo(ex - 1.1, ey); ctx.lineTo(ex + 1.1, ey); ctx.moveTo(ex, ey - 1.1); ctx.lineTo(ex, ey + 1.1); ctx.stroke();
      } else {
        const g = ctx.createRadialGradient(ex, ey, 0.3, ex, ey, 3.8);
        g.addColorStop(0, 'rgba(254,202,202,' + (0.9 * intensity).toFixed(2) + ')');
        g.addColorStop(0.35, 'rgba(239,68,68,' + (0.85 * intensity).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(220,38,38,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(239,68,68,' + (0.92 * intensity).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(ex, ey, 1.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(15,15,20,' + (0.85 * intensity).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(ex, ey, 0.45, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawWorkFlames(ctx, pet, drawW, drawH, sec) {
    const fx = pet.fxPreset;
    if (fx === 'minimal') return;
    ctx.save();
    const spots = [[-drawW * 0.58, -4, 1.0], [drawW * 0.60, -5, 0.94], [-drawW * 0.46, -drawH * 0.34, 0.76], [drawW * 0.52, -drawH * 0.38, 0.80]];
    const tk = sec * 8.5;
    for (let i = 0; i < spots.length; i++) {
      const [bx, by, sc] = spots[i];
      const sway = Math.sin(tk * 0.95 + i * 2.1) * 2.3;
      const fh = (10.5 + Math.sin(tk * 1.15 + i * 1.7) * 3) * sc;
      const fw = 4.3 * sc;
      if (fx === 'sakura' || fx === 'starlight') {
        ctx.fillStyle = fx === 'sakura' ? '#f472b6' : '#93c5fd';
        ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.arc(bx + sway, by - fh * 0.55, 2.4 * sc, 0, Math.PI * 2); ctx.fill();
      } else {
        const isGold = fx === 'kurama' || fx === 'flame';
        ctx.fillStyle = isGold
          ? (i % 2 === 0 ? 'rgba(249,115,22,0.84)' : 'rgba(251,146,60,0.78)')
          : (i % 2 === 0 ? 'rgba(168,85,247,0.78)' : 'rgba(220,38,38,0.70)');
        ctx.beginPath();
        ctx.moveTo(bx - fw, by); ctx.quadraticCurveTo(bx - fw * 0.6, by - fh * 0.55, bx + sway, by - fh);
        ctx.quadraticCurveTo(bx + fw * 0.7, by - fh * 0.5, bx + fw, by); ctx.closePath(); ctx.fill();
        ctx.fillStyle = isGold ? '#fef9c3' : '#09090b';
        ctx.beginPath();
        ctx.moveTo(bx - fw * 0.58, by - 0.5); ctx.quadraticCurveTo(bx - fw * 0.28, by - fh * 0.45, bx + sway * 0.7, by - fh * 0.76);
        ctx.quadraticCurveTo(bx + fw * 0.32, by - fh * 0.45, bx + fw * 0.58, by - 0.5); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawHandSkill(ctx, pet, drawW, drawH, sec, strong) {
    const fx = pet.fxPreset;
    if (fx === 'minimal') return;
    const hx = -drawW * 0.5 + drawW * pet.hand[0];
    const hy = -drawH + drawH * pet.hand[1];
    const tk = Math.floor(sec * 12);
    ctx.save();
    if (fx === 'kurama') {
      const r = strong ? 11.5 : 5.5;
      const g = ctx.createRadialGradient(hx, hy, 0.8, hx, hy, r * 1.65);
      g.addColorStop(0, 'rgba(255,255,255,' + (strong ? '0.98' : '0.82') + ')');
      g.addColorStop(0.35, 'rgba(125,211,252,' + (strong ? '0.90' : '0.52') + ')');
      g.addColorStop(0.7, 'rgba(14,165,233,' + (strong ? '0.45' : '0.20') + ')');
      g.addColorStop(1, 'rgba(2,132,199,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r * 1.65, 0, Math.PI * 2); ctx.fill();
      if (strong) {
        ctx.strokeStyle = 'rgba(186,230,253,0.92)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(hx, hy, r * 0.82, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 3; i++) {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(sec * 6.5 + (i * Math.PI) / 3);
          ctx.strokeStyle = i === 0 ? '#ffffff' : 'rgba(125,211,252,0.88)'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r * 0.36, 0, 0, Math.PI * 1.65); ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, hy, 3.6 + (tk % 2) * 0.6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(hx, hy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (fx === 'susanoo' || fx === 'lightning') {
      const radius = strong ? 15 : 8;
      const g = ctx.createRadialGradient(hx, hy, 1, hx, hy, radius);
      g.addColorStop(0, 'rgba(255,255,255,' + (strong ? '0.96' : '0.75') + ')');
      g.addColorStop(0.35, 'rgba(125,211,252,' + (strong ? '0.82' : '0.45') + ')');
      g.addColorStop(1, 'rgba(14,165,233,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, radius, 0, Math.PI * 2); ctx.fill();
      if (strong) {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, hy, 3.2 + (tk % 2) * 0.9, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 5; i++) {
          const seed = tk * 41 + i * 19, ang = hash(seed) * Math.PI * 2, len = 13 + hash(seed + 5) * 15;
          drawBolt(ctx, hx, hy, hx + Math.cos(ang) * len, hy + Math.sin(ang) * len, 4, 3.6, seed + 11, 1.0, '#38bdf8', '#f0f9ff');
        }
      } else {
        for (let i = 0; i < 2; i++) {
          const seed = tk * 23 + i * 17, ang = hash(seed) * Math.PI * 2, len = 7 + hash(seed + 4) * 7;
          drawBolt(ctx, hx, hy, hx + Math.cos(ang) * len, hy + Math.sin(ang) * len, 3, 2.2, seed + 8, 0.75, '#38bdf8', '#ffffff');
        }
      }
    } else if (strong) {
      const sym = fx === 'sakura' ? '\u2665' : fx === 'flame' ? '\u2739' : '\u2726';
      const col = fx === 'sakura' ? '#f472b6' : fx === 'flame' ? '#fb923c' : '#60a5fa';
      for (let i = 0; i < 3; i++) {
        const p = ((sec * 1.4 + i * 0.33) % 1);
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = col; ctx.textAlign = 'center';
        ctx.fillText(sym, (i - 1) * 14, -drawH - p * 14);
      }
    }
    ctx.restore();
  }

  function drawOverheadBadge(ctx, pet, cx, footY, sec) {
    const fx = pet.fxPreset;
    if (fx === 'susanoo') {
      const x = cx + 38, y = Math.max(12, footY - 104), r = 5.5;
      ctx.save(); ctx.translate(x, y);
      const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.8);
      g.addColorStop(0, 'rgba(239,68,68,0.55)'); g.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#18181b'; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.fillStyle = '#09090b'; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const a = sec * 2.8 + (i * Math.PI * 2) / 3;
        ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (fx === 'kurama') {
      const x = cx - 38, y = Math.max(12, footY - 104), r = 5.5;
      ctx.save(); ctx.translate(x, y); ctx.rotate(sec * 2.2);
      const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
      g.addColorStop(0, 'rgba(254,240,138,0.68)'); g.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // ==================== SEAMLESS CONTINUOUS SPRITE ANIMATION (ZERO TEARING) ====================
  function drawContactShadow(ctx, drawW, yOff, liftFactor) {
    const scale = clamp(1 - Math.abs(yOff) / 90 - liftFactor * 0.14, 0.25, 1.0);
    const alpha = clamp(0.24 * scale, 0.05, 0.26);
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, ' + alpha.toFixed(2) + ')';
    ctx.beginPath();
    ctx.ellipse(0, 0.5, drawW * 0.34 * scale, 3.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRunDustPuffs(ctx, drawW, sec) {
    // Crisp trailing anime footstep dust puffs behind the character's heels (sprite faces left -> dust trails to +X)
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const p = ((sec * 2.6 + i * 0.33) % 1);
      const dx = drawW * 0.24 + p * 18 + i * 2.5;
      const dy = -2.5 - p * 8.5 - Math.sin(p * Math.PI) * 2.5;
      const r = (2.8 - p * 1.4) + (i % 2) * 0.7;
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.52);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(dx, dy, Math.max(0.8, r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWalkSprite(ctx, img, pet, drawW, drawH, sec, eyeLevel) {
    // Seamless whole-body ninja-stride: zero horizontal slicing gap!
    // Uses continuous 18-strip subtle bend (1.5px overlap) + elastic step squash/stretch + ground shadow + dust puffs.
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const phase = sec * 10.5;
    const stride = Math.sin(phase);
    const hop = Math.abs(Math.sin(phase)); // 0 at footplant, 1 at mid-stride apex
    const liftY = -hop * 3.8;
    const squash = Math.cos(phase * 2); // +1 on ground impact, -1 at apex
    const sx = 1 + squash * 0.042;
    const sy = 1 - squash * 0.042;
    const forwardLean = -0.085 + stride * 0.028;

    drawContactShadow(ctx, drawW, 0, hop);
    drawRunDustPuffs(ctx, drawW, sec);

    ctx.save();
    ctx.translate(0, liftY);
    ctx.rotate(forwardLean);
    ctx.scale(sx, sy);

    // Continuous 18-strip gentle cloak/stride wave with generous overlap -> 100% seamless silhouette!
    const strips = 18;
    const srcStep = ih / strips;
    const dstStep = drawH / strips;
    for (let i = 0; i < strips; i++) {
      const t = i / (strips - 1); // 0 = top of head, 1 = feet
      // Head stays crisp; cloak/lower body sways smoothly & continuously with stride
      const lower = Math.max(0, (t - 0.45) / 0.55);
      const swayX = Math.sin(phase - t * 1.35) * 1.75 * lower * lower + lower * 1.2;
      const sy0 = Math.max(0, i * srcStep - 0.5);
      const sh0 = Math.min(ih - sy0, srcStep + 1.8);
      const dy0 = -drawH + i * dstStep;
      const dh0 = dstStep + 1.1;
      ctx.drawImage(img, 0, sy0, iw, sh0, -drawW * 0.5 + swayX, dy0, drawW, dh0);
    }

    if (eyeLevel > 0) drawPetEyes(ctx, pet, drawW, drawH, eyeLevel, 0, 0);
    ctx.restore();
  }

  function drawDangleSprite(ctx, img, pet, drawW, drawH, sec, dragLag, eyeLevel) {
    // Seamless 20-strip plushie spine curve from collar to feet: zero broken cloak/waist seams!
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const lag = clamp(dragLag, -4.5, 4.5);
    const strips = 20;
    const srcStep = ih / strips;
    const dstStep = drawH / strips;

    ctx.save();
    for (let i = 0; i < strips; i++) {
      const t = i / (strips - 1); // 0 = top of head, 1 = feet
      const u = Math.max(0, (t - 0.30) / 0.70); // smooth bend starts below collar
      const curve = u * u;
      // Pendulum drag lag + playful wiggling feet wave
      const xOff = lag * 2.15 * curve + Math.sin(sec * 11.5 - u * 2.1) * 3.1 * curve;
      // Slight gentle stretch when held up by the collar
      const yStretch = u * 1.8;
      const sy0 = Math.max(0, i * srcStep - 0.5);
      const sh0 = Math.min(ih - sy0, srcStep + 1.8);
      const dy0 = -drawH + i * dstStep + yStretch;
      const dh0 = dstStep + 1.2;
      ctx.drawImage(img, 0, sy0, iw, sh0, -drawW * 0.5 + xOff, dy0, drawW, dh0);
    }
    if (eyeLevel > 0) drawPetEyes(ctx, pet, drawW, drawH, eyeLevel, 0, 0);
    ctx.restore();
  }

  // ==================== FULL-STAGE COMBO RENDERER ====================
  function drawComboStage(ctx, w, h, sec, state) {
    ctx.clearRect(0, 0, w, h);
    if (!state) return;
    const { type, p, cxA, cyA, cxB, cyB, dir } = state;
    const midX = (cxA + cxB) * 0.5;
    const midY = (cyA + cyB) * 0.5 - 34;

    if (type === 'stream_link' || type === 'resonance') {
      const fade = type === 'stream_link' ? 0.68 : Math.min(1, p / 0.14, (1 - p) / 0.16);
      if (fade <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = fade;
      const y1 = cyA - 36, y2 = cyB - 36, segs = 28;
      for (const strand of [0, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const x = cxA + (cxB - cxA) * t;
          const wave = Math.sin(t * Math.PI * 4 - sec * 7.5 + strand * Math.PI) * (type === 'resonance' ? 14 : 8) * Math.sin(t * Math.PI);
          const y = y1 + (y2 - y1) * t + wave;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strand === 0 ? 'rgba(251,146,60,0.85)' : 'rgba(192,132,252,0.85)';
        ctx.lineWidth = type === 'resonance' ? 3.0 : 2.0; ctx.lineCap = 'round'; ctx.stroke();
        ctx.strokeStyle = strand === 0 ? '#fef9c3' : '#f5d0fe'; ctx.lineWidth = 1.0; ctx.stroke();
      }
      if (type === 'resonance') {
        const hx = midX, hy = h - 98, pulse = 0.9 + Math.sin(sec * 6.5) * 0.1;
        const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 56);
        g.addColorStop(0, 'rgba(254,249,195,0.62)'); g.addColorStop(0.45, 'rgba(249,115,22,0.34)');
        g.addColorStop(0.72, 'rgba(168,85,247,0.30)'); g.addColorStop(1, 'rgba(88,28,135,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(hx, hy, 64, 24, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(hx, hy);
        ctx.strokeStyle = 'rgba(254,240,138,' + (0.85 * pulse).toFixed(2) + ')'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 44 * pulse, 11 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(216,180,254,' + (0.85 * pulse).toFixed(2) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 32 * pulse, 8 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
        for (let m = 0; m < 6; m++) {
          const a = sec * 2.2 + (m * Math.PI * 2) / 6;
          ctx.fillStyle = m % 2 === 0 ? '#fef08a' : '#e879f9';
          ctx.beginPath(); ctx.arc(Math.cos(a) * 44 * pulse, Math.sin(a) * 11 * pulse, 2.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        if (Math.floor(sec * 12) % 2 === 0) {
          drawBolt(ctx, cxB, y2, midX, midY, 5, 6, Math.floor(sec * 16) * 13, 1.1, '#a855f7', '#faf5ff');
          drawBolt(ctx, cxA, y1, midX, midY, 5, 6, Math.floor(sec * 16) * 29, 1.1, '#f97316', '#fef9c3');
        }
      }
      ctx.restore();
      return;
    }

    if (type === 'clash') {
      ctx.save();
      if (p < 0.38) {
        const ch = Math.min(1, p / 0.25);
        ctx.strokeStyle = 'rgba(251,146,60,' + (0.75 * ch).toFixed(2) + ')'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(cxA, cyA - 4, 24 * ch + Math.sin(sec * 18) * 3, 6, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(56,189,248,' + (0.8 * ch).toFixed(2) + ')'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(cxB, cyB - 4, 24 * ch + Math.cos(sec * 18) * 3, 6, 0, 0, Math.PI * 2); ctx.stroke();
        if (p > 0.26) {
          const dk = (p - 0.26) / 0.12;
          for (let i = 0; i < 4; i++) {
            const ly = cyA - 16 - i * 13;
            ctx.strokeStyle = 'rgba(254,240,138,' + (0.7 * dk).toFixed(2) + ')'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(cxA - dir * 8, ly); ctx.lineTo(cxA - dir * (28 + i * 7), ly); ctx.stroke();
            ctx.strokeStyle = 'rgba(125,211,252,' + (0.75 * dk).toFixed(2) + ')';
            ctx.beginPath(); ctx.moveTo(cxB + dir * 8, ly); ctx.lineTo(cxB + dir * (28 + i * 7), ly); ctx.stroke();
          }
        }
      }
      if (p >= 0.37 && p <= 0.82) {
        const cp = (p - 0.37) / 0.45;
        const fade = Math.min(1, cp / 0.12, (1 - cp) / 0.22);
        const domeR = (22 + Math.sin(cp * Math.PI) * 32 + Math.sin(sec * 36) * 3.5) * Math.min(1, cp * 4.5);
        ctx.globalAlpha = fade;
        for (let r = 0; r < 2; r++) {
          const rp = ((sec * 2.4 + r * 0.5) % 1);
          ctx.strokeStyle = r === 0 ? 'rgba(254,249,195,' + (0.7 * (1 - rp)).toFixed(2) + ')' : 'rgba(192,132,252,' + (0.75 * (1 - rp)).toFixed(2) + ')';
          ctx.lineWidth = 2.4 * (1 - rp * 0.5);
          ctx.beginPath(); ctx.ellipse(midX, midY, domeR * (0.8 + rp * 1.4), domeR * (0.45 + rp * 0.9), 0, 0, Math.PI * 2); ctx.stroke();
        }
        const g = ctx.createRadialGradient(midX, midY, 2, midX, midY, domeR * 1.35);
        g.addColorStop(0, 'rgba(255,255,255,0.98)'); g.addColorStop(0.32, 'rgba(186,230,253,0.88)');
        g.addColorStop(0.62, 'rgba(168,85,247,0.48)'); g.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(midX, midY, domeR * 1.35, 0, Math.PI * 2); ctx.fill();
        const leftIsA = cxA < cxB;
        ctx.strokeStyle = leftIsA ? 'rgba(251,146,60,0.92)' : 'rgba(168,85,247,0.92)'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(midX, midY, domeR * 0.72, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
        ctx.strokeStyle = leftIsA ? 'rgba(168,85,247,0.92)' : 'rgba(251,146,60,0.92)';
        ctx.beginPath(); ctx.arc(midX, midY, domeR * 0.72, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(midX, midY, 7 + Math.sin(sec * 42) * 2, 0, Math.PI * 2); ctx.fill();
        const sd = Math.floor(sec * 20) * 37;
        for (let b = 0; b < 6; b++) {
          const ang = hash(sd + b * 17) * Math.PI * 2, len = domeR * (0.9 + hash(sd + b * 7) * 0.9);
          drawBolt(ctx, midX, midY, midX + Math.cos(ang) * len, midY + Math.sin(ang) * len, 4, 5.5, sd + b * 19, 1.15, b % 2 === 0 ? '#38bdf8' : '#c084fc', '#ffffff');
        }
      }
      ctx.restore();
      return;
    }

    if (type === 'fistbump') {
      if (p < 0.34 || p > 0.86) return;
      const fp = (p - 0.34) / 0.52, fade = Math.min(1, fp / 0.15, (1 - fp) / 0.3);
      ctx.save(); ctx.globalAlpha = fade;
      const g = ctx.createRadialGradient(midX, midY, 1, midX, midY, 26 * (1 - fp * 0.4));
      g.addColorStop(0, 'rgba(255,255,255,0.96)'); g.addColorStop(0.4, 'rgba(253,224,71,0.72)');
      g.addColorStop(0.75, 'rgba(192,132,252,0.40)'); g.addColorStop(1, 'rgba(192,132,252,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(midX, midY, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(253,224,71,' + (0.9 * (1 - fp)).toFixed(2) + ')'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(midX, midY, 6 + fp * 44, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(192,132,252,' + (0.9 * (1 - fp)).toFixed(2) + ')'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(midX, midY, 3 + fp * 28, 0, Math.PI * 2); ctx.stroke();
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI * 0.85 + i * 0.42, d = 12 + fp * 36;
        ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#c084fc';
        ctx.fillText(i === 2 ? '\u2726' : '\u2727', midX + Math.cos(ang) * d, midY + Math.sin(ang) * d - fp * 14);
      }
      ctx.restore();
      return;
    }

    if (type === 'combo_beam') {
      ctx.save();
      const leadX = dir > 0 ? Math.max(cxA, cxB) : Math.min(cxA, cxB);
      const launchX = leadX + dir * 24, launchY = Math.min(cyA, cyB) - 38;
      const targetX = dir > 0 ? Math.min(w - 28, launchX + Math.min(260, w * 0.46)) : Math.max(28, launchX - Math.min(260, w * 0.46));
      if (p >= 0.14 && p < 0.34) {
        const rr = 6 + ((p - 0.14) / 0.20) * 12;
        ctx.save(); ctx.translate(launchX, launchY); ctx.rotate(sec * 9.5);
        for (let b = 0; b < 4; b++) {
          ctx.rotate(Math.PI * 0.5);
          ctx.fillStyle = b % 2 === 0 ? 'rgba(56,189,248,0.85)' : 'rgba(15,15,20,0.88)';
          ctx.strokeStyle = b % 2 === 0 ? '#e0f2fe' : '#a855f7'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(rr * 0.8, -rr * 0.65, rr * 1.45, -2); ctx.quadraticCurveTo(rr * 0.6, rr * 0.45, 0, 0); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (p >= 0.34 && p < 0.72) {
        const fp = (p - 0.34) / 0.38, px = launchX + (targetX - launchX) * fp, py = launchY - Math.sin(fp * Math.PI) * 14;
        ctx.strokeStyle = 'rgba(168,85,247,0.65)'; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(launchX, launchY); ctx.lineTo(px, py); ctx.stroke();
        ctx.strokeStyle = 'rgba(9,9,11,0.85)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(launchX, launchY); ctx.lineTo(px, py); ctx.stroke();
        ctx.strokeStyle = 'rgba(125,211,252,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(launchX, launchY); ctx.lineTo(px, py); ctx.stroke();
        ctx.save(); ctx.translate(px, py); ctx.rotate(sec * 16);
        for (let b = 0; b < 4; b++) {
          ctx.rotate(Math.PI * 0.5);
          ctx.fillStyle = b % 2 === 0 ? 'rgba(125,211,252,0.92)' : 'rgba(15,15,20,0.92)';
          ctx.strokeStyle = b % 2 === 0 ? '#ffffff' : '#c084fc'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(13, -10, 23, -2); ctx.quadraticCurveTo(10, 7, 0, 0); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (p >= 0.72 && p <= 0.96) {
        const ep = (p - 0.72) / 0.24, er = 14 + ep * 42;
        ctx.globalAlpha = Math.max(0, 1 - ep);
        const g = ctx.createRadialGradient(targetX, launchY, 2, targetX, launchY, er);
        g.addColorStop(0, 'rgba(255,255,255,0.98)'); g.addColorStop(0.32, 'rgba(168,85,247,0.85)');
        g.addColorStop(0.62, 'rgba(9,9,11,0.75)'); g.addColorStop(0.82, 'rgba(56,189,248,0.45)'); g.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(targetX, launchY, er, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(targetX, launchY, er * 0.9, 0, Math.PI * 2); ctx.stroke();
        const sd = Math.floor(sec * 18) * 23;
        for (let b = 0; b < 5; b++) {
          const a = hash(sd + b * 11) * Math.PI * 2;
          drawBolt(ctx, targetX, launchY, targetX + Math.cos(a) * er * 1.15, launchY + Math.sin(a) * er * 1.15, 3, 4.5, sd + b * 7, 1.1, '#a855f7', '#fef9c3');
        }
      }
      ctx.restore();
    }
  }

  // ==================== STAGE MOUNT & ORCHESTRATION ====================
  function mountStandalonePets(payload) {
    if (root.__agStandalonePetStage && typeof root.__agStandalonePetStage.dispose === 'function') {
      try { root.__agStandalonePetStage.dispose(); } catch {}
    }

    const cfg = Object.assign({
      enabled: true, scale: 1.0, patrol: true, autoCombo: true, autoComboIntervalMs: 18000, streamingAura: true,
    }, payload && payload.config || {});
    const petSpecs = Array.isArray(payload && payload.pets) ? payload.pets : [];
    if (!cfg.enabled || !petSpecs.length) return null;

    const doc = root.document;
    if (!doc || !doc.body) return null;

    let disposed = false;
    let rafId = 0;
    let anchorTimer = 0;
    let anchorEl = null;
    let anchorOrigPos = null;
    let streaming = false;
    let comboIdx = 0;
    let activeCombo = null;
    let lastComboEndAt = performance.now();
    let nextAutoComboAt = performance.now() + 7500;
    const COMBO_ROTATION = ['clash', 'resonance', 'combo_beam', 'fistbump'];

    const stage = doc.createElement('div');
    stage.id = STAGE_ID;
    stage.setAttribute('data-ag-standalone-pets', '1');
    Object.assign(stage.style, {
      position: 'absolute',
      left: '0px',
      right: '0px',
      bottom: '100%',
      height: '0px',
      overflow: 'visible',
      pointerEvents: 'none',
      zIndex: '65',
      userSelect: 'none',
    });

    const comboCanvas = doc.createElement('canvas');
    comboCanvas.className = 'ag-sp-combo-canvas';
    Object.assign(comboCanvas.style, {
      position: 'absolute',
      left: '0px',
      bottom: '0px',
      width: '0px',
      height: '0px',
      display: 'none',
      pointerEvents: 'none',
      zIndex: '72',
    });
    stage.appendChild(comboCanvas);
    let comboCtx = null;

    const readStageWidth = () => {
      const w = (anchorEl && anchorEl.clientWidth) || stage.clientWidth || 520;
      return Math.max(220, w);
    };

    const releaseComboCanvas = () => {
      comboCanvas.width = 0;
      comboCanvas.height = 0;
      comboCanvas.style.display = 'none';
    };

    const ensureComboCanvas = (dpr) => {
      const wCss = Math.round(readStageWidth());
      const tw = Math.round(wCss * dpr), th = Math.round(COMBO_H * dpr);
      if (comboCanvas.style.display === 'none') comboCanvas.style.display = 'block';
      if (comboCanvas.width !== tw || comboCanvas.height !== th) {
        comboCanvas.width = tw; comboCanvas.height = th;
        comboCanvas.style.width = wCss + 'px';
        comboCanvas.style.height = COMBO_H + 'px';
      }
      if (!comboCtx) comboCtx = comboCanvas.getContext('2d');
      if (comboCtx) comboCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx: comboCtx, w: wCss, h: COMBO_H };
    };

    const isVisible = (el) => {
      if (!el || !el.isConnected) return false;
      const r = el.getBoundingClientRect();
      return r.width > 140 && r.height > 20;
    };

    const findComposerAnchor = () => {
      const selectors = [
        '[data-testid="agent-input-box"] .surface-composer-card',
        '[data-testid="agent-input-box"]',
        '#antigravity\\.agentSidePanelInputBox',
      ];
      for (const sel of selectors) {
        const nodes = doc.querySelectorAll(sel);
        for (const n of nodes) {
          if (isVisible(n)) return n;
        }
      }
      return null;
    };

    const detachAnchor = () => {
      if (stage.parentNode) stage.parentNode.removeChild(stage);
      if (anchorEl && anchorOrigPos !== null) {
        anchorEl.style.position = anchorOrigPos;
      }
      anchorEl = null;
      anchorOrigPos = null;
    };

    const attachAnchor = (el) => {
      if (!el || el === anchorEl) return;
      detachAnchor();
      anchorEl = el;
      const cs = root.getComputedStyle ? root.getComputedStyle(el) : null;
      if (cs && cs.position === 'static') {
        anchorOrigPos = el.style.position || '';
        el.style.position = 'relative';
      }
      el.appendChild(stage);
      // Reposition pets smoothly within new stage width
      const w = readStageWidth();
      actors.forEach((a, i) => {
        if (!a._placed) {
          const spacing = Math.min(110, Math.max(76, w / (actors.length + 1.4)));
          const startX = w * 0.5 - ((actors.length - 1) * spacing) * 0.5 + i * spacing;
          a.cx = clamp(startX, 52, Math.max(52, w - 52));
          a._placed = true;
        } else {
          a.cx = clamp(a.cx, 52, Math.max(52, w - 52));
        }
      });
    };

    // Build Actor instances
    const actors = petSpecs.map((spec, idx) => {
      const pet = {
        id: String(spec.id || ('pet_' + idx)),
        name: String(spec.name || spec.id || 'Pet'),
        height: clamp(Number(spec.height) || 72, 48, 86) * clamp(Number(cfg.scale) || 1, 0.65, 1.35),
        faces: spec.faces === 'right' ? 'right' : 'left',
        headEnd: clamp(Number(spec.headEnd) || 0.40, 0.25, 0.60),
        legsStart: clamp(Number(spec.legsStart) || 0.74, 0.55, 0.90),
        eyeL: Array.isArray(spec.eyeL) && spec.eyeL.length === 2 ? spec.eyeL : [0.32, 0.30],
        eyeR: Array.isArray(spec.eyeR) && spec.eyeR.length === 2 ? spec.eyeR : [0.56, 0.30],
        hand: Array.isArray(spec.hand) && spec.hand.length === 2 ? spec.hand : [0.75, 0.65],
        fxPreset: String(spec.fxPreset || 'starlight'),
        dataUrl: String(spec.dataUrl || ''),
      };

      const el = doc.createElement('div');
      el.className = 'ag-sp-actor';
      el.setAttribute('data-pet-id', pet.id);
      el.setAttribute('title', pet.name + '（单击技能 / 双击觉醒 / 右键或三连击双人联动 / 可拖拽）');
      Object.assign(el.style, {
        position: 'absolute',
        left: '0px',
        bottom: '0px',
        width: HIT_W + 'px',
        height: HIT_H + 'px',
        pointerEvents: 'auto',
        cursor: 'grab',
        touchAction: 'none',
        zIndex: String(68 + idx),
        willChange: 'transform',
      });

      const cv = doc.createElement('canvas');
      cv.className = 'ag-sp-canvas';
      const dpr = Math.min(2, root.devicePixelRatio || 1);
      cv.width = Math.round(CV_W * dpr);
      cv.height = Math.round(CV_H * dpr);
      Object.assign(cv.style, {
        position: 'absolute',
        left: ((HIT_W - CV_W) * 0.5) + 'px',
        bottom: '0px',
        width: CV_W + 'px',
        height: CV_H + 'px',
        pointerEvents: 'none',
        transformOrigin: (CV_W * 0.5) + 'px ' + (CV_H - 3) + 'px',
      });
      el.appendChild(cv);
      stage.appendChild(el);

      const img = new root.Image();
      const actor = {
        pet, el, cv, ctx: cv.getContext('2d'), img, imgReady: false,
        cx: 120 + idx * 110, y: 0, vx: 0, vy: 0, rot: 0,
        mirror: idx === 0, // Pet 0 faces right toward Pet 1 initially
        dragging: false, dragMoved: false, dragPtrId: null, dragStartX: 0, dragStartY: 0,
        dragOffX: 0, dragOffY: 0, lastDragT: 0,
        ballistic: false, squashT: 0,
        pokeCount: 0, lastPokeAt: 0,
        skillUntil: 0, ultStart: 0, ultUntil: 0,
        walkUntil: 0, walkDir: idx % 2 === 0 ? 1 : -1, nextRoamAt: performance.now() + 1800 + idx * 1200,
        comboLean: 0, forceSkill: false, forceFlames: false, comboUlt: 0, comboPose: null,
        _placed: false,
      };
      img.onload = () => { actor.imgReady = true; };
      img.src = pet.dataUrl;
      if (img.complete && img.naturalWidth > 0) actor.imgReady = true;

      // Pointer & Click Interactions
      const onDown = (e) => {
        if (e.button === 2) return;
        e.preventDefault();
        e.stopPropagation();
        actor.dragPtrId = e.pointerId;
        actor.dragStartX = e.clientX;
        actor.dragStartY = e.clientY;
        actor.dragMoved = false;
        actor.lastDragT = performance.now();
        const rect = stage.getBoundingClientRect();
        actor.dragOffX = (e.clientX - rect.left) - actor.cx;
        actor.dragOffY = (e.clientY - rect.bottom) - actor.y;
        try { el.setPointerCapture(e.pointerId); } catch {}
      };
      const onMove = (e) => {
        if (actor.dragPtrId !== e.pointerId) return;
        const dist = Math.hypot(e.clientX - actor.dragStartX, e.clientY - actor.dragStartY);
        if (!actor.dragMoved && dist > 5) {
          actor.dragMoved = true;
          actor.dragging = true;
          actor.ballistic = false;
          actor.walkUntil = 0;
          el.style.cursor = 'grabbing';
          if (activeCombo) stopCombo();
        }
        if (!actor.dragging) return;
        const now = performance.now();
        const dt = Math.max(8, now - actor.lastDragT);
        const rect = stage.getBoundingClientRect();
        const nextCx = clamp((e.clientX - rect.left) - actor.dragOffX, 36, Math.max(36, readStageWidth() - 36));
        const nextY = clamp((e.clientY - rect.bottom) - actor.dragOffY, -160, 0);
        const dx = nextCx - actor.cx;
        actor.vx = clamp((dx / dt) * 16, -24, 24);
        actor.rot = clamp(-actor.vx * 1.25, -24, 24);
        actor.cx = nextCx;
        actor.y = nextY;
        actor.lastDragT = now;
      };
      const onUp = (e) => {
        if (actor.dragPtrId !== e.pointerId) return;
        actor.dragPtrId = null;
        try { el.releasePointerCapture(e.pointerId); } catch {}
        el.style.cursor = 'grab';
        if (actor.dragging) {
          actor.dragging = false;
          actor.ballistic = true;
          actor.vy = Math.max(-6, Math.min(2, actor.vy));
          actor.vx *= 0.72;
          // Drop close to another pet -> trigger instant combo after landing!
          if (actors.length >= 2) {
            const partner = actors.find((o) => o !== actor && !o.dragging && Math.abs(o.cx - actor.cx) < 115);
            if (partner) {
              setTimeout(() => {
                if (!disposed && !activeCombo && !actor.dragging && !partner.dragging) {
                  startCombo(Math.random() < 0.55 ? 'clash' : 'fistbump', actor, partner);
                }
              }, 420);
            }
          }
          return;
        }
        // Regular click progression: 1x skill, 2x ultimate, 3x dual combo!
        const now = performance.now();
        if (now - actor.lastPokeAt > 1800) actor.pokeCount = 0;
        actor.pokeCount += 1;
        actor.lastPokeAt = now;
        if (actor.pokeCount === 1) {
          actor.skillUntil = now + 1150;
          actor.vy = -5.4;
          actor.ballistic = true;
        } else if (actor.pokeCount === 2) {
          if (activeCombo) stopCombo();
          actor.ultStart = now;
          actor.ultUntil = now + 6200;
          actor.walkUntil = 0;
        } else {
          actor.pokeCount = 0;
          actor.ultUntil = 0;
          if (actors.length >= 2) {
            const partner = actors.find((o) => o !== actor) || actors[0];
            startCombo(null, actor, partner);
          } else {
            actor.ultStart = now;
            actor.ultUntil = now + 6200;
          }
        }
      };
      const onCtx = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (actors.length >= 2) {
          const partner = actors.find((o) => o !== actor) || actors[0];
          startCombo(null, actor, partner);
        } else {
          const now = performance.now();
          actor.ultStart = now;
          actor.ultUntil = now + 6200;
        }
      };

      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
      el.addEventListener('contextmenu', onCtx);
      actor._cleanup = () => {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        el.removeEventListener('contextmenu', onCtx);
      };
      return actor;
    });

    function stopCombo() {
      if (!activeCombo) return;
      for (const a of [activeCombo.a, activeCombo.b]) {
        if (!a) continue;
        a.y = Math.min(0, a.y);
        a.comboLean = 0;
        a.forceSkill = false;
        a.forceFlames = false;
        a.comboUlt = 0;
        a.comboPose = null;
      }
      activeCombo = null;
      lastComboEndAt = performance.now();
      nextAutoComboAt = lastComboEndAt + Math.max(8000, Number(cfg.autoComboIntervalMs) || 18000);
      if (!streaming) releaseComboCanvas();
    }

    function startCombo(requestedType, actorA, actorB) {
      if (disposed || actors.length < 2) return false;
      const a = actorA || actors[0];
      const b = actorB || actors.find((x) => x !== a) || actors[1];
      if (!a || !b || a.dragging || b.dragging) return false;
      if (activeCombo) stopCombo();

      const type = requestedType || COMBO_ROTATION[comboIdx++ % COMBO_ROTATION.length];
      const durMap = { clash: 4600, resonance: 5600, fistbump: 3200, combo_beam: 4400 };
      const dur = durMap[type] || 4400;
      const now = performance.now();
      const w = readStageWidth();
      const cMin = 48, cMax = Math.max(cMin + 80, w - 48);
      const mid = clamp((a.cx + b.cx) * 0.5, cMin + 44, cMax - 44);
      const sideSign = a.cx <= b.cx ? -1 : 1;
      const beamDir = mid < (cMin + cMax) * 0.5 ? 1 : -1;

      a.ballistic = false; b.ballistic = false;
      a.walkUntil = 0; b.walkUntil = 0;
      a.ultUntil = 0; b.ultUntil = 0;

      activeCombo = {
        type, a, b, start: now, dur, mid, sideSign, beamDir, cMin, cMax,
        startCxA: a.cx, startCxB: b.cx,
        chargeCxA: clamp(mid + sideSign * 64, cMin, cMax),
        chargeCxB: clamp(mid - sideSign * 64, cMin, cMax),
        clashCxA: clamp(mid + sideSign * 24, cMin, cMax),
        clashCxB: clamp(mid - sideSign * 24, cMin, cMax),
        resCxA: clamp(mid + sideSign * 42, cMin, cMax),
        resCxB: clamp(mid - sideSign * 42, cMin, cMax),
        fbCxA: clamp(mid + sideSign * 22, cMin, cMax),
        fbCxB: clamp(mid - sideSign * 22, cMin, cMax),
        beamCxA: clamp(mid - beamDir * 30, cMin, cMax),
        beamCxB: clamp(mid - beamDir * 72, cMin, cMax),
      };
      return true;
    }

    function renderActor(a, now, sec, dpr) {
      if (!a.imgReady || !a.ctx) return;
      const ctx = a.ctx;
      const tw = Math.round(CV_W * dpr), th = Math.round(CV_H * dpr);
      if (a.cv.width !== tw || a.cv.height !== th) { a.cv.width = tw; a.cv.height = th; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, CV_W, CV_H);
      ctx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';

      const inCombo = Boolean(activeCombo && (activeCombo.a === a || activeCombo.b === a));
      const soloUlt = a.ultUntil > now ? Math.min(1, (now - a.ultStart) / 320, (a.ultUntil - now) / 550) : 0;
      const effUlt = inCombo ? a.comboUlt : Math.max(soloUlt, (a.dragging || (streaming && cfg.streamingAura)) ? 1.0 : 0);
      const isWalk = inCombo ? a.comboPose === 'walk' : (!a.dragging && !a.ballistic && a.walkUntil > now && effUlt < 0.05);
      const showSkill = inCombo ? a.forceSkill : (effUlt < 0.2 && (a.skillUntil > now || a.y < -6));
      const showFlames = inCombo ? a.forceFlames : (streaming && cfg.streamingAura);
      const showAmbient = !a.dragging && effUlt < 0.2 && !showSkill && isWalk && ((Math.floor(sec * 8) % 18) < 5);
      const eyeLevel = (effUlt > 0.05 || showSkill || showFlames) ? 1.0 : (isWalk || ((Math.floor(sec * 6) % 24) < 7)) ? 0.65 : 0;

      // Facing mirror: faces === 'left' means mirror=true faces RIGHT
      const mirror = a.pet.faces === 'left' ? a.mirror : !a.mirror;
      let bob = 0, sx = 1, sy = 1;
      if (a.squashT > 0) {
        const sq = Math.sin(a.squashT * Math.PI);
        sx = 1 + sq * 0.14; sy = 1 - sq * 0.12;
      } else if (a.dragging) {
        sx = 0.96; sy = 1.04 + Math.sin(sec * 7.5) * 0.015; bob = Math.sin(sec * 6.5) * 1.4;
      } else if (effUlt > 0.05 && !isWalk) {
        bob = Math.sin(sec * 3.6) * 1.5; sy = 1 + Math.sin(sec * 3.6) * 0.014;
      } else if (isWalk) {
        bob = 0;
      } else {
        sy = 1 + Math.sin(sec * 2.4 + a.cx * 0.02) * 0.012;
      }

      const drawH = a.pet.height;
      const drawW = drawH * (a.img.naturalWidth / a.img.naturalHeight);
      const cx = CV_W * 0.5, footY = CV_H - 3 + bob;

      // 1. Back Titan / Aura Layer
      if (effUlt > 0.02) {
        ctx.save(); ctx.translate(cx, footY);
        if (a.pet.fxPreset === 'susanoo') drawSusanooBack(ctx, sec, effUlt);
        else if (a.pet.fxPreset === 'kurama') drawKuramaBack(ctx, sec, effUlt);
        else drawGenericAuraBack(ctx, sec, effUlt, a.pet.fxPreset);
        ctx.restore();
      }

      // 2. Character Sprite + Flames + Eyes + Hand Skill
      ctx.save();
      ctx.translate(cx, footY);
      if (mirror) ctx.scale(-1, 1);
      if (a.comboLean) ctx.rotate(a.comboLean);
      ctx.scale(sx, sy);

      if (showFlames) drawWorkFlames(ctx, a.pet, drawW, drawH, sec);
      if (a.dragging) {
        const signedVx = (mirror ? -1 : 1) * a.vx;
        drawDangleSprite(ctx, a.img, a.pet, drawW, drawH, sec, -signedVx * 0.42, eyeLevel);
      } else if (isWalk) {
        drawWalkSprite(ctx, a.img, a.pet, drawW, drawH, sec, eyeLevel);
      } else {
        if (Math.abs(a.y) < 60) drawContactShadow(ctx, drawW, a.y, 0);
        ctx.drawImage(a.img, -drawW * 0.5, -drawH, drawW, drawH);
        if (eyeLevel > 0) drawPetEyes(ctx, a.pet, drawW, drawH, eyeLevel);
      }

      if (showSkill) drawHandSkill(ctx, a.pet, drawW, drawH, sec, true);
      else if (showAmbient) drawHandSkill(ctx, a.pet, drawW, drawH, sec, false);
      ctx.restore();

      // 3. Foreground Titan Wrap
      if (effUlt > 0.02) {
        ctx.save(); ctx.translate(cx, footY);
        if (a.pet.fxPreset === 'susanoo') drawSusanooFront(ctx, sec, effUlt);
        else if (a.pet.fxPreset === 'kurama') drawKuramaFront(ctx, sec, effUlt);
        ctx.restore();
      }

      // 4. Overhead Streaming Badge
      if (streaming && cfg.streamingAura && !inCombo) {
        drawOverheadBadge(ctx, a.pet, cx, footY, sec);
      }

      // 5. DOM Transform (collar pivot on drag, feet pivot on ground)
      a.el.style.transform = 'translate3d(' + Math.round(a.cx - HIT_W * 0.5) + 'px, ' + Math.round(a.y) + 'px, 0)';
      const wantOrigin = a.dragging ? ((CV_W * 0.5) + 'px ' + (CV_H - 54) + 'px') : ((CV_W * 0.5) + 'px ' + (CV_H - 3) + 'px');
      if (a._origin !== wantOrigin) {
        a._origin = wantOrigin;
        a.cv.style.transformOrigin = wantOrigin;
        a.cv.style.transition = a.dragging ? 'transform 85ms cubic-bezier(.22,1,.36,1)' : '';
      }
      a.cv.style.transform = Math.abs(a.rot) > 0.2 ? ('rotate(' + a.rot.toFixed(1) + 'deg)') : '';
    }

    function stepFrame(now) {
      if (disposed) return;
      rafId = root.requestAnimationFrame(stepFrame);
      if (doc.hidden || !anchorEl || !anchorEl.isConnected) return;

      const sec = now * 0.001;
      const dpr = Math.min(2, root.devicePixelRatio || 1);
      const w = readStageWidth();

      // Update active combo choreography
      if (activeCombo) {
        const c = activeCombo;
        const p = (now - c.start) / c.dur;
        if (p >= 1 || c.a.dragging || c.b.dragging) {
          stopCombo();
        } else {
          const { a, b } = c;
          let cxA = a.cx, cxB = b.cx, yA = 0, yB = 0;
          let mA = c.sideSign < 0, mB = c.sideSign > 0;
          a.comboPose = 'idle'; b.comboPose = 'idle';
          a.comboUlt = 0; b.comboUlt = 0;
          a.forceSkill = false; b.forceSkill = false;
          a.forceFlames = false; b.forceFlames = false;
          a.comboLean = 0; b.comboLean = 0;

          if (c.type === 'clash') {
            if (p < 0.28) {
              const k = easeOut(p / 0.28);
              cxA = lerp(c.startCxA, c.chargeCxA, k); cxB = lerp(c.startCxB, c.chargeCxB, k);
              a.comboPose = p < 0.20 ? 'walk' : 'idle'; b.comboPose = a.comboPose;
              a.forceSkill = true; b.forceSkill = true; a.comboLean = -0.06; b.comboLean = -0.06;
            } else if (p < 0.38) {
              const k = easeOut((p - 0.28) / 0.10);
              cxA = lerp(c.chargeCxA, c.clashCxA, k); cxB = lerp(c.chargeCxB, c.clashCxB, k);
              yA = -Math.sin(k * Math.PI) * 8; yB = yA;
              a.forceSkill = true; b.forceSkill = true; a.comboLean = -0.14; b.comboLean = -0.14;
            } else if (p < 0.78) {
              const vib = Math.sin(sec * 52) * 1.4;
              cxA = c.clashCxA + vib; cxB = c.clashCxB - vib;
              a.forceSkill = true; b.forceSkill = true; a.forceFlames = true; b.forceFlames = true;
              a.comboLean = -0.10; b.comboLean = -0.10;
            } else {
              const k = easeOut((p - 0.78) / 0.22);
              cxA = lerp(c.clashCxA, c.chargeCxA, k); cxB = lerp(c.clashCxB, c.chargeCxB, k);
              yA = -Math.sin(k * Math.PI) * 18; yB = yA;
              a.comboLean = 0.08 * (1 - k); b.comboLean = 0.08 * (1 - k);
            }
          } else if (c.type === 'resonance') {
            const k = easeOut(Math.min(1, p / 0.16));
            cxA = lerp(c.startCxA, c.resCxA, k); cxB = lerp(c.startCxB, c.resCxB, k);
            a.comboPose = p < 0.14 ? 'walk' : 'idle'; b.comboPose = a.comboPose;
            mA = c.sideSign > 0; mB = c.sideSign < 0;
            const pwr = Math.min(1, Math.max(0, (p - 0.10) / 0.12), Math.max(0, (1 - p) / 0.16));
            a.comboUlt = pwr; b.comboUlt = pwr; a.forceFlames = pwr > 0.3; b.forceFlames = pwr > 0.3;
          } else if (c.type === 'fistbump') {
            if (p < 0.34) {
              const k = easeOut(p / 0.34);
              cxA = lerp(c.startCxA, c.fbCxA, k); cxB = lerp(c.startCxB, c.fbCxB, k);
              a.comboPose = 'walk'; b.comboPose = 'walk';
            } else if (p < 0.70) {
              const k = (p - 0.34) / 0.36;
              cxA = c.fbCxA; cxB = c.fbCxB;
              yA = -Math.sin(Math.min(1, k * 2.2) * Math.PI) * 6; yB = yA;
              a.comboLean = -0.09 * Math.sin(Math.min(1, k * 1.5) * Math.PI); b.comboLean = a.comboLean;
            } else {
              const k = easeOut((p - 0.70) / 0.30);
              cxA = lerp(c.fbCxA, clamp(c.mid + c.sideSign * 42, c.cMin, c.cMax), k);
              cxB = lerp(c.fbCxB, clamp(c.mid - c.sideSign * 42, c.cMin, c.cMax), k);
              yA = -Math.sin(k * Math.PI) * 9; yB = yA;
            }
          } else if (c.type === 'combo_beam') {
            const k = easeOut(Math.min(1, p / 0.18));
            cxA = lerp(c.startCxA, c.beamCxA, k); cxB = lerp(c.startCxB, c.beamCxB, k);
            mA = c.beamDir > 0; mB = c.beamDir > 0;
            a.comboPose = p < 0.16 ? 'walk' : 'idle'; b.comboPose = a.comboPose;
            a.forceSkill = p >= 0.14 && p < 0.42; b.forceSkill = a.forceSkill;
            a.forceFlames = p >= 0.18 && p < 0.85; b.forceFlames = a.forceFlames;
            if (p >= 0.32 && p < 0.50) { a.comboLean = -0.10; b.comboLean = -0.10; }
          }

          a.cx = cxA; b.cx = cxB; a.y = yA; b.y = yB; a.mirror = mA; b.mirror = mB;
          const { ctx: cctx, w: cw, h: ch } = ensureComboCanvas(dpr);
          if (cctx) {
            drawComboStage(cctx, cw, ch, sec, {
              type: c.type, p, cxA: a.cx, cyA: ch - 3 + a.y, cxB: b.cx, cyB: ch - 3 + b.y,
              dir: c.type === 'combo_beam' ? c.beamDir : -c.sideSign,
            });
          }
        }
      } else if (streaming && cfg.streamingAura && actors.length >= 2 && !actors[0].dragging && !actors[1].dragging) {
        const { ctx: cctx, w: cw, h: ch } = ensureComboCanvas(dpr);
        if (cctx) {
          drawComboStage(cctx, cw, ch, sec, {
            type: 'stream_link', p: 0.5, cxA: actors[0].cx, cyA: ch - 3 + actors[0].y, cxB: actors[1].cx, cyB: ch - 3 + actors[1].y, dir: 1,
          });
        }
      } else if (comboCanvas.width > 0) {
        releaseComboCanvas();
      }

      // Per-actor physics, patrol, and rendering
      for (const a of actors) {
        const inCombo = Boolean(activeCombo && (activeCombo.a === a || activeCombo.b === a));
        if (a.squashT > 0) a.squashT = Math.max(0, a.squashT - 0.085);

        if (!inCombo) {
          if (a.dragging) {
            if (now - a.lastDragT > 28) {
              a.vx *= 0.86;
              a.rot *= 0.84;
              if (Math.abs(a.rot) < 0.25) a.rot = 0;
            }
          } else if (a.ballistic) {
            a.vy += 0.55;
            a.cx = clamp(a.cx + a.vx, 42, Math.max(42, w - 42));
            a.y += a.vy;
            a.vx *= 0.94;
            a.rot *= 0.84;
            if (a.y >= 0) {
              a.y = 0; a.vy = 0; a.vx = 0; a.rot = 0; a.ballistic = false; a.squashT = 1.0;
            }
          } else {
            a.rot *= 0.80;
            if (cfg.patrol && !streaming && a.ultUntil <= now) {
              if (a.walkUntil > now) {
                a.cx += a.walkDir * 0.92;
                if (a.cx <= 48) { a.cx = 48; a.walkDir = 1; }
                else if (a.cx >= w - 48) { a.cx = Math.max(48, w - 48); a.walkDir = -1; }
                a.mirror = a.walkDir > 0;
              } else if (now >= a.nextRoamAt) {
                a.walkDir = a.cx <= 76 ? 1 : a.cx >= w - 76 ? -1 : (Math.random() < 0.5 ? -1 : 1);
                a.mirror = a.walkDir > 0;
                const dur = 2600 + Math.random() * 2600;
                a.walkUntil = now + dur;
                a.nextRoamAt = now + dur + 2200 + Math.random() * 2800;
              }
            }
          }
        }
        renderActor(a, now, sec, dpr);
      }

      // Autonomous combo trigger when idle
      if (cfg.autoCombo && !activeCombo && !streaming && actors.length >= 2) {
        const a = actors[0], b = actors[1];
        const ready = !a.dragging && !b.dragging && !a.ballistic && !b.ballistic && a.ultUntil <= now && b.ultUntil <= now;
        if (ready && (now >= nextAutoComboAt || (now - lastComboEndAt > 14000 && Math.abs(a.cx - b.cx) < 82 && Math.random() < 0.015))) {
          startCombo(null, a, b);
        }
      }
    }

    function syncAnchorAndStream() {
      if (disposed) return;
      const candidate = findComposerAnchor();
      if (candidate && candidate !== anchorEl) attachAnchor(candidate);
      else if (!candidate && anchorEl && !anchorEl.isConnected) detachAnchor();
      if (anchorEl) {
        const box = anchorEl.closest('[data-testid="agent-input-box"]') || anchorEl;
        streaming = Boolean(box.querySelector('[data-testid="input-cancel-button"], [data-testid="stop-button"]'));
      } else {
        streaming = false;
      }
    }

    syncAnchorAndStream();
    anchorTimer = root.setInterval(syncAnchorAndStream, 750);
    rafId = root.requestAnimationFrame(stepFrame);

    const api = {
      version: '1.0.0',
      triggerCombo(type) { return startCombo(type || null); },
      getState() {
        return {
          mounted: Boolean(anchorEl && anchorEl.isConnected),
          streaming,
          activeCombo: activeCombo ? activeCombo.type : null,
          pets: actors.map((a) => ({ id: a.pet.id, name: a.pet.name, cx: Math.round(a.cx), y: Math.round(a.y), ready: a.imgReady })),
        };
      },
      dispose() {
        disposed = true;
        if (rafId) try { root.cancelAnimationFrame(rafId); } catch {}
        if (anchorTimer) try { root.clearInterval(anchorTimer); } catch {}
        stopCombo();
        releaseComboCanvas();
        for (const a of actors) { try { a._cleanup(); } catch {} }
        detachAnchor();
        if (root.__agStandalonePetStage === api) delete root.__agStandalonePetStage;
      },
    };
    root.__agStandalonePetStage = api;
    return api;
  }

  root.__mountAgStandalonePets = mountStandalonePets;
})(typeof globalThis !== 'undefined' ? globalThis : window);
