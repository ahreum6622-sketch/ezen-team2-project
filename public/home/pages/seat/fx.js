/* 공간 재질 (home 배경과 좌석 시야가 같이 씀) */
window.PENTA_FX = (T) => {
  const scene = T.scene, V2 = THREE.Vector2;
  /* 재질 결 : 조명은 건드리지 않음 */
  const noise = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n); f(d.data, n); g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const field = (n, step) => { const m = Math.ceil(n / step), a = Array.from({ length: m * m }, Math.random), s = (t) => t * t * (3 - 2 * t); return (x, y) => { const X = x / step, Y = y / step, i = X | 0, j = Y | 0, u = s(X - i), v = s(Y - j), q = (p, r) => a[(r % m) * m + (p % m)]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
  const bump = (n, h, k) => noise(n, (d) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, dx = (h(x, y) - h((x + 1) % n, y)) * k, dy = (h(x, y) - h(x, (y + 1) % n)) * k, l = 1 / Math.hypot(dx, dy, 1); d[i] = (dx * l * 0.5 + 0.5) * 255; d[i + 1] = (dy * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255; } });
  const f4 = field(256, 4), f8 = field(256, 8), f32 = field(256, 32), leather = bump(256, (x, y) => f4(x, y) * 0.6 + f8(x, y) * 0.4, 1.6);
  const smudge = noise(256, (d) => { for (let i = 0; i < 65536; i++) { const x = i & 255, y = i >> 8, v = 120 + 95 * (f32(x, y) * 0.65 + f8(x, y) * 0.35); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } });
  leather.repeat.set(3, 3); smudge.repeat.set(5, 5);
  const seen = new Set();
  scene.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (seen.has(m) || !m.isMeshStandardMaterial) continue; seen.add(m);
    const h = m.color.getHexString(), big = m.map && m.map.image && m.map.image.width;
    if (h === '171821' || h === '0e0f13' || h === '101014') { m.normalMap = leather; m.normalScale = new V2(0.5, 0.5); m.roughness = Math.min(m.roughness, 0.5); } // 객석 : 가죽 결
    else if (big === 1024) { m.roughnessMap = smudge; m.roughness = 0.8; } // 통로 바닥 : 고르지 않은 광
    else if (m.metalness >= 0.4) m.roughness = Math.min(m.roughness, 0.32); // 금속 : 빛을 조금 더 또렷하게
    m.needsUpdate = true; } });

};
