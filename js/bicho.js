// Desenha o monstro como uma xilogravura: tinta preta chapada e cortes na cor do papel.
// Um corpo só, que cresce sem parar de minhoca a dragão. Cada defeito da senha vira um acessório.
(function () {
  const CHAO = 520;
  const TINTA = "#000";
  const BRASA = "#cf1f17"; // a única outra cor do site: fogo e coração

  const mistura = (a, b, t) => a + (b - a) * t;
  const limite = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (a, b, v) => { const t = limite((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const f = (n) => n.toFixed(1);
  const graus = (rad) => (rad * 180) / Math.PI;

  function dado(semente) {
    let a = semente >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- poses: da ponta do rabo até o pescoço, com a grossura em cada ponto ----------
  const POSES = [
    { g: 0.0, p: [[248, 511], [264, 508], [282, 502], [300, 509], [318, 511], [334, 502], [343, 484], [345, 466]], l: [4, 8, 10, 10, 10, 10, 9, 9] },
    { g: 0.17, p: [[196, 510], [222, 504], [250, 490], [282, 502], [314, 510], [346, 496], [364, 466], [368, 436]], l: [4, 10, 14, 15, 15, 15, 14, 13] },
    { g: 0.3, p: [[118, 492], [152, 508], [196, 498], [246, 478], [298, 466], [346, 456], [384, 440], [408, 424]], l: [3, 7, 14, 24, 29, 26, 19, 18] },
    { g: 0.5, p: [[66, 452], [88, 500], [150, 494], [220, 444], [300, 420], [368, 398], [414, 360], [440, 326]], l: [4, 11, 20, 38, 46, 42, 29, 24] },
    { g: 0.71, p: [[26, 414], [44, 484], [112, 496], [196, 462], [284, 444], [362, 432], [416, 408], [444, 388]], l: [5, 15, 28, 48, 60, 54, 42, 35] },
    { g: 0.83, p: [[50, 322], [36, 416], [98, 482], [196, 446], [284, 380], [340, 300], [352, 216], [378, 152]], l: [5, 15, 29, 60, 72, 56, 35, 28] },
    { g: 1.0, p: [[44, 306], [30, 408], [96, 484], [198, 444], [286, 372], [340, 288], [348, 204], [370, 144]], l: [6, 16, 32, 64, 78, 60, 38, 30] },
  ];
  function pose(g) {
    let i = 0;
    while (i < POSES.length - 2 && g > POSES[i + 1].g) i++;
    const a = POSES[i], b = POSES[i + 1];
    const t = limite((g - a.g) / (b.g - a.g));
    return {
      p: a.p.map(([x, y], k) => [mistura(x, b.p[k][0], t), mistura(y, b.p[k][1], t)]),
      l: a.l.map((v, k) => mistura(v, b.l[k], t)),
    };
  }

  // ---------- fita: uma curva com grossura ----------
  function fita(pontos, larguras, n = 56) {
    const m = pontos.length;
    const pega = (i) => pontos[limite(i, 0, m - 1)];
    const c = [];
    for (let k = 0; k <= n; k++) {
      const u = (k / n) * (m - 1);
      const i = Math.min(m - 2, Math.floor(u));
      const t = u - i;
      const [p0, p1, p2, p3] = [pega(i - 1), pega(i), pega(i + 1), pega(i + 2)];
      const eixo = (e) => 0.5 * (2 * p1[e] + (p2[e] - p0[e]) * t + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * t * t + (3 * p1[e] - p0[e] - 3 * p2[e] + p3[e]) * t * t * t);
      const st = t * t * (3 - 2 * t);
      c.push({ x: eixo(0), y: eixo(1), l: mistura(larguras[i], larguras[i + 1], st) });
    }
    c.forEach((q, k) => {
      const a = c[Math.max(0, k - 1)], b = c[Math.min(n, k + 1)];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      q.tx = (b.x - a.x) / d;
      q.ty = (b.y - a.y) / d;
    });
    return c;
  }
  // lado +1 = costas, -1 = barriga
  const borda = (q, lado) => [q.x + q.ty * q.l * lado, q.y - q.tx * q.l * lado];
  const poli = (pts) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
  const contorno = (c) => poli([...c.map((q) => borda(q, 1)), ...[...c].reverse().map((q) => borda(q, -1))]);

  // ---------- goiva: o corte típico da faca na madeira, gordo de um lado e fino do outro ----------
  const goiva = (x, y, ang, comp, larg) => {
    const [cx, cy] = [Math.cos(ang), Math.sin(ang)];
    const pt = (a, b) => `${f(x + cx * a - cy * b)} ${f(y + cy * a + cx * b)}`;
    return `M${pt(-comp / 2, 0)}Q${pt(-comp * 0.15, -larg)} ${pt(comp / 2, 0)}Q${pt(-comp * 0.15, larg)} ${pt(-comp / 2, 0)}Z`;
  };

  function desenhar(s, papel) {
    const g = limite(s.g);
    const { p, l } = pose(g);
    const sorte = dado(41);
    // Toda peça preta leva um contorno de papel: é o que separa uma da outra na gravura.
    const preto = (d, folga = 5) => `<path d="${d}" fill="${TINTA}" stroke="${papel}" stroke-width="${folga}" stroke-linejoin="round" paint-order="stroke"/>`;
    const corte = (d) => (d ? `<path d="${d}" fill="${papel}"/>` : "");

    const corpo = fita(p, l);
    const n = corpo.length - 1;
    const em = (u) => corpo[Math.round(limite(u) * n)];
    const minhoca = s.nivel === 0;

    // ---------- escamas, barriga e espinhos ----------
    function textura(c, de, ate) {
      let d = "";
      if (minhoca) {
        for (let k = 5; k < c.length - 3; k += 5) {
          const q = c[k];
          d += goiva(q.x + q.ty * q.l * 0.25, q.y - q.tx * q.l * 0.25, Math.atan2(q.ty, q.tx) + Math.PI / 2, q.l * 1.3, 1.6);
        }
        return corte(d);
      }
      // barriga em gomos
      const passo = 3;
      for (let k = Math.round(c.length * Math.max(de, 0.3)); k < c.length * ate - passo; k += passo) {
        const a = c[k], b = c[k + passo - 1];
        const gomo = (q, o) => [q.x - q.ty * q.l * o, q.y + q.tx * q.l * o];
        const vao = 0.62;
        d += poli([gomo(a, vao), gomo(a, 0.9), gomo(b, 0.9), gomo(b, vao + 0.06)].map(([x, y], i) => (i > 1 ? [x - b.tx * 2.5, y - b.ty * 2.5] : [x, y])));
      }
      // escamas em fileiras desencontradas
      let andado = 0;
      for (let k = Math.round(c.length * de) + 1; k < c.length * ate; k++) {
        const q = c[k];
        andado += Math.hypot(q.x - c[k - 1].x, q.y - c[k - 1].y);
        if (andado < 15 || q.l < 8) continue;
        andado = 0;
        const fileiras = Math.max(1, Math.round((q.l * 1.25) / 13));
        for (let j = 0; j < fileiras; j++) {
          const o = mistura(0.72, -0.38, (j + (k % 2 ? 0.25 : 0.75)) / fileiras);
          const some = sorte();
          if (some < 0.1) continue;
          d += goiva(q.x + q.ty * q.l * o, q.y - q.tx * q.l * o, Math.atan2(q.ty, q.tx) + (sorte() - 0.5) * 0.3 + 0.35, 10 + sorte() * 4, 2.6 + sorte() * 0.8);
        }
      }
      return corte(d);
    }

    function espinhos(c, de, ate) {
      if (minhoca || s.espinhos <= 0) return "";
      const quantos = Math.round(mistura(5, 15, s.espinhos));
      const alto = mistura(7, 34, s.espinhos) * mistura(0.55, 1, g);
      let d = "";
      for (let i = 0; i < quantos; i++) {
        const u = mistura(de, ate, i / (quantos - 1 || 1));
        const q = c[Math.round(u * (c.length - 1))];
        const [x, y] = borda(q, 0.86);
        const h = alto * (0.55 + 0.45 * Math.sin(Math.PI * limite(u * 1.05)));
        const b = Math.max(4, h * 0.42);
        d += poli([[x - q.tx * b, y - q.ty * b], [x + q.ty * h - q.tx * h * 0.55, y - q.tx * h - q.ty * h * 0.55], [x + q.tx * b, y + q.ty * b]]);
      }
      return preto(d, 4);
    }

    // ---------- pernas ----------
    function perna(raiz, peX, grossa, tras, longe) {
      if (minhoca) return "";
      const y0 = raiz.y + raiz.l * 0.15;
      const queda = CHAO - y0;
      const lado = tras ? -1 : 1;
      const joelho = [mistura(raiz.x, peX, 0.45) + lado * queda * (tras ? -0.2 : -0.17), y0 + queda * 0.5];
      const tornozelo = [peX - (tras ? 10 : 4), CHAO - Math.max(7, grossa * 0.22)];
      const c = fita([[raiz.x, y0], joelho, tornozelo], [grossa, grossa * 0.6, grossa * 0.3], 18);
      const pe = Math.max(16, grossa * 0.95);
      let garras = "";
      for (let i = 0; i < 3; i++) {
        const bx = peX - 8 + i * pe * 0.36;
        const alt = Math.max(6, grossa * 0.26);
        const ponta = mistura(4, 15, s.garras) * mistura(0.7, 1, g);
        garras += `M${f(bx - 5)} ${CHAO}L${f(bx - 2)} ${f(CHAO - alt)}Q${f(bx + pe * 0.3)} ${f(CHAO - alt * 1.25)} ${f(bx + pe * 0.32 + ponta)} ${CHAO + 1}Z`;
      }
      let d = "";
      if (!longe) {
        for (let k = 3; k < 16; k += 3) {
          const q = c[k];
          for (let j = 0; j < (q.l > 18 ? 3 : 2); j++) {
            const o = mistura(-0.45, 0.5, j / 2);
            d += goiva(q.x + q.ty * q.l * o, q.y - q.tx * q.l * o, Math.atan2(q.ty, q.tx) + 0.15, mistura(9, 17, g), 2.3);
          }
        }
      }
      const junta = `M${f(raiz.x - grossa)} ${f(y0)}a${f(grossa)} ${f(grossa)} 0 1 1 ${f(2 * grossa)} 0a${f(grossa)} ${f(grossa)} 0 1 1 ${f(-2 * grossa)} 0Z`;
      if (!longe) d += goiva(raiz.x - grossa * 0.2, y0 - grossa * 0.5, -0.5, grossa * 1.1, 2.6) + goiva(raiz.x + grossa * 0.15, y0 - grossa * 0.2, -0.35, grossa * 0.9, 2.3);
      return preto(junta + contorno(c) + garras, 5) + corte(d);
    }

    // ---------- asa ----------
    function asa() {
      const t = suave(0.74, 0.9, g);
      if (t <= 0 || s.nivel < 4) return "";
      const raiz = em(0.66);
      const e = mistura(0.55, 1, t);
      const v = (x, y) => [raiz.x + x * e, raiz.y + y * e];
      const punho = v(-62, -214);
      const pontas = [v(-262, -232), v(-268, -118), v(-206, -30), v(-112, 22)];
      const base = v(-26, 36);
      let d = `M${f(raiz.x + 14)} ${f(raiz.y + 14)}Q${v(6, -120).map(f).join(" ")} ${punho.map(f).join(" ")}`;
      const garra = v(-48, -244);
      d += `L${garra.map(f).join(" ")}L${v(-78, -218).map(f).join(" ")}`;
      d += `Q${v(-170, -262).map(f).join(" ")} ${pontas[0].map(f).join(" ")}`;
      const recuo = [v(-214, -150), v(-196, -66), v(-134, -14), v(-60, 12)];
      [...pontas.slice(1), base].forEach((q, i) => { d += `Q${recuo[i].map(f).join(" ")} ${q.map(f).join(" ")}`; });
      d += "Z";
      let c = "";
      // os vãos entre os dedos são abertos em leque de goivas
      const dedos = [...pontas, base];
      for (let i = 0; i < 4; i++) {
        for (let k = 1; k <= 4; k++) {
          const t2 = k / 5;
          const alvo = [mistura(dedos[i][0], dedos[i + 1][0], t2), mistura(dedos[i][1], dedos[i + 1][1], t2)];
          const ang = Math.atan2(alvo[1] - punho[1], alvo[0] - punho[0]);
          const dist = Math.hypot(alvo[0] - punho[0], alvo[1] - punho[1]);
          const ini = dist * (0.34 + 0.07 * (k % 2)), fim = dist * (0.78 - 0.1 * Math.sin(Math.PI * t2));
          const meio = (ini + fim) / 2;
          c += goiva(punho[0] + Math.cos(ang) * meio, punho[1] + Math.sin(ang) * meio, ang + Math.PI, fim - ini, 2.8 + dist * 0.012);
        }
      }
      return preto(d, 6) + corte(c);
    }

    // ---------- cabeça ----------
    function cabeca(x, y, ang, escala, virada, principal) {
      let d = "";
      const abre = s.nivel >= 4 ? 27 : s.nivel === 3 ? 20 : s.nivel === 2 ? 7 : 0;
      let miolo;
      let topo, olho, nariz;
      if (minhoca) {
        // cara de quem pede desculpa
        const r = 24;
        miolo = preto(`M${-r} 4C${-r} -26 ${r * 0.9} -30 ${r + 6} -4C${r + 10} 16 ${r * 0.5} 22 0 22C${-r * 0.7} 22 ${-r} 16 ${-r} 4Z`, 5);
        olho = [6, -6, 9.5];
        topo = [-2, -22, 0.62, -8];
        nariz = [24, 5, 0.5];
        miolo += `<circle cx="-7" cy="-7" r="8.5" fill="${papel}"/><circle cx="-5" cy="-9" r="3.6"/>`;
        miolo += `<circle cx="13" cy="-8" r="9.5" fill="${papel}"/><circle cx="15" cy="-10" r="4"/>`;
        miolo += `<path d="M3 13Q11 6 20 12" fill="none" stroke="${papel}" stroke-width="3" stroke-linecap="round"/>`;
      } else {
        const focinho = s.nivel === 1 ? 0.72 : s.nivel === 2 ? 0.86 : s.nivel === 3 ? 1.42 : 1;
        const fx = (v) => (v > 40 ? 40 + (v - 40) * focinho : v);
        const P = (lista) => poli(lista.map(([a, b]) => [fx(a), b]));
        const cima = [[-26, -16], [-8, -30], [16, -40], [34, -41], [50, -30], [70, -23], [92, -22], [106, -28], [120, -22], [125, -8], [118, 3], [96, 1], [70, 5], [44, 4], [20, 10], [-4, 24], [-24, 20]];
        const baixo = [[-14, 6], [20, 8], [50, 9], [84, 8], [104, 5], [112, 12], [100, 24], [66, 29], [30, 31], [0, 26]];
        // boca
        if (abre) {
          d = `<g transform="rotate(${abre} 10 8)">`;
          let dentes = "";
          const nd = Math.round(mistura(3, 7, s.dentes));
          for (let i = 0; i < nd; i++) {
            const dx = fx(mistura(52, 102, i / Math.max(1, nd - 1)));
            dentes += poli([[dx - 5, 9], [dx + 1, -7 - 6 * s.dentes], [dx + 5, 9]]);
          }
          d += preto(dentes, 0) + preto(P(baixo), 4);
          d += corte(goiva(fx(60), 19, 3.1, 44, 3) + goiva(fx(24), 20, 3.2, 20, 2.6));
          d += "</g>";
          let presas = "";
          for (let i = 0; i < nd; i++) {
            const dx = fx(mistura(48, 114, i / Math.max(1, nd - 1)));
            const h = (i === nd - 1 ? 21 : 13) * mistura(0.7, 1.1, s.dentes);
            presas += poli([[dx - 6, 0], [dx, h], [dx + 6, 0]]);
          }
          d += preto(presas, 0);
        } else d += preto(P(baixo), 4);

        // chifres
        if (s.chifres > 0.02) {
          const h = mistura(16, 86, s.chifres);
          const chifre = (ox, oy, k) => `M${ox - 12} ${oy + 14}Q${f(ox - h * 0.62 * k)} ${f(oy + 8 - h * 0.05 * k)} ${f(ox - h * k)} ${f(oy - h * 0.62 * k)}Q${f(ox - h * 0.4 * k)} ${f(oy - 14 - h * 0.16 * k)} ${ox + 12} ${oy - 6}Z`;
          d += preto(chifre(18, -36, 0.72), 4) + preto(chifre(2, -26, 1), 4);
          if (h > 40) d += corte([0.24, 0.38, 0.52].map((t) => goiva(2 - h * t, -24 - h * t * 0.3, 1.2 - t * 0.5, 13 - t * 10, 1.8)).join(""));
        }
        d += preto(P(cima), 4);
        d += corte(goiva(fx(108), -15, -0.5, 13, 3.4) + goiva(-2, 2, 0.5, 22, 3) + goiva(8, -8, 0.4, 20, 2.8) + goiva(-8, -8, 0.2, 14, 2.4) + goiva(fx(72), -12, 3.2, 26, 2.4) + goiva(fx(70), -4, 3.1, 34, 2));
        const raio = s.nivel === 1 ? 14 : s.nivel === 2 ? 12.5 : 11;
        olho = [32, -22, raio];
        if (s.espiral) d += "";
        else {
          d += `<circle cx="32" cy="-22" r="${raio}" fill="${papel}"/>`;
          if (s.nivel >= 3) d += `<path d="M36 -33L39 -11L33 -10Z"/><path d="M14 -42L48 -30L46 -22L18 -31Z"/>`;
          else if (s.nivel === 2) d += `<circle cx="38" cy="-22" r="5"/><path d="M16 -40L46 -36L46 -27L18 -28Z"/>`;
          else d += `<circle cx="35" cy="-25" r="6"/>`;
        }
        miolo = d;
        topo = [8, -36, 1, -14];
        nariz = [fx(100), 0, 1];
      }

      if (s.espiral) {
        const r = olho[2] + 3;
        const px = minhoca ? 13 : olho[0], py = minhoca ? -8 : olho[1];
        let e = `M${px} ${py}`;
        for (let a = 0; a < 16; a += 0.4) e += `L${f(px + Math.cos(a) * a * (r / 17))} ${f(py + Math.sin(a) * a * (r / 17))}`;
        miolo += `<circle cx="${px}" cy="${py}" r="${r}" fill="${papel}"/><path d="${e}" fill="none" stroke="${TINTA}" stroke-width="2.4"/>`;
      }

      if (principal && s.disfarce) {
        // óculos de bigode: o disfarce que não engana ninguém
        const k = minhoca ? 0.55 : 1;
        const ox = minhoca ? 13 : olho[0], oy = minhoca ? -8 : olho[1];
        miolo += `<circle cx="${ox}" cy="${oy}" r="${20 * k}" fill="none" stroke="${papel}" stroke-width="${13 * k}"/><circle cx="${ox}" cy="${oy}" r="${20 * k}" fill="none" stroke="${TINTA}" stroke-width="${6 * k}"/>`;
        if (minhoca) miolo += `<circle cx="-7" cy="-7" r="11" fill="none" stroke="${papel}" stroke-width="7"/><circle cx="-7" cy="-7" r="11" fill="none" stroke="${TINTA}" stroke-width="3.3"/>`;
        else miolo += `<path d="M12 -22L-24 -14" stroke="${papel}" stroke-width="5"/>`;
        const [nx, ny] = [nariz[0], nariz[1]];
        const b = (a, c) => `${f(nx + a * k)} ${f(ny + c * k)}`;
        miolo += preto(`M${b(2, -10)}C${b(16, -16)} ${b(30, -6)} ${b(36, 6)}C${b(40, 14)} ${b(50, 12)} ${b(52, 4)}C${b(56, 26)} ${b(30, 32)} ${b(14, 18)}C${b(6, 12)} ${b(-2, 12)} ${b(-10, 18)}C${b(-28, 32)} ${b(-52, 24)} ${b(-48, 4)}C${b(-44, 12)} ${b(-36, 14)} ${b(-30, 6)}C${b(-22, -8)} ${b(-12, -16)} ${b(2, -10)}Z`, 7 * k);
        miolo += corte(goiva(nx - 26 * k, ny + 10 * k, 2.7, 20 * k, 2 * k) + goiva(nx + 26 * k, ny + 10 * k, 0.5, 20 * k, 2 * k));
      }
      if (principal && s.chapeu) {
        // chapéu de festa: a senha traz a data do aniversário
        const [tx, ty, k, giro] = topo;
        miolo += `<g transform="translate(${tx} ${ty}) rotate(${giro}) scale(${k})">${preto("M-24 6L2 -66L28 4Q2 14 -24 6Z", 6)}${corte("M-15 -20L-10 -34L15 -28L19 -17ZM-5 -47L-1 -58L6 -56L9 -45Z")}${preto("M2 -84L8 -74L19 -76L13 -66L18 -56L7 -58L2 -49L-4 -58L-15 -56L-9 -66L-15 -76L-4 -74Z", 4)}</g>`;
      }
      if (principal && s.nivel === 4 && s.fogo > 0) {
        const c = s.fogo;
        const q = (a, b) => `${f(112 + a * c)} ${f(26 + b * c)}`;
        const chama = `M${q(-6, 0)}C${q(18, -34)} ${q(40, -40)} ${q(66, -66)}C${q(62, -42)} ${q(76, -34)} ${q(104, -44)}C${q(92, -26)} ${q(98, -14)} ${q(128, -8)}C${q(100, 0)} ${q(98, 10)} ${q(118, 30)}C${q(92, 22)} ${q(80, 28)} ${q(84, 52)}C${q(64, 28)} ${q(26, 26)} ${q(-6, 0)}Z`;
        const cortes = goiva(112 + 48 * c, 26 - 12 * c, 2.75, 46 * c, 5 * c) + goiva(112 + 68 * c, 26 + 3 * c, 3.15, 52 * c, 5 * c) + goiva(112 + 48 * c, 26 + 14 * c, 3.5, 36 * c, 4 * c);
        d = `<g><path d="${chama}" fill="${BRASA}" stroke="${papel}" stroke-width="5" paint-order="stroke"/>${corte(cortes)}</g>`;
        miolo = d + miolo;
      }
      return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${f(virada ? -escala : escala)} ${escala.toFixed(2)})">${miolo}</g>`;
    }

    // ---------- pescoços extras: uma cabeça para cada lugar em que a senha se repete ----------
    const escalaCabeca = [0.86, 0.6, 0.92, 0.98, 1][s.nivel] * (minhoca ? mistura(0.75, 1.15, g * 5) : s.nivel === 1 ? mistura(0.85, 1.25, g * 5 - 1) : 1);
    const encolhe = s.cabecas > 1 ? 0.84 : 1;
    const giroCabeca = [0, -14, -8, -9, 10][s.nivel];
    function pescoco(giro) {
      const eixo = 5;
      const rad = (giro * Math.PI) / 180;
      const roda = ([x, y]) => {
        const dx = x - p[eixo][0], dy = y - p[eixo][1];
        return [p[eixo][0] + dx * Math.cos(rad) - dy * Math.sin(rad), p[eixo][1] + dx * Math.sin(rad) + dy * Math.cos(rad)];
      };
      const estica = 1 + Math.min(Math.abs(giro), 45) / 170;
      const longe = ([x, y]) => [p[eixo][0] + (x - p[eixo][0]) * estica, p[eixo][1] + (y - p[eixo][1]) * estica];
      const pts = [mediaPonto(p[4], p[5]), p[5], longe(roda(p[6])), longe(roda(p[7]))];
      const c = fita(pts, [l[5] * 0.7, l[5] * 0.72, l[6] * 0.86, l[7] * 0.86], 26);
      const fim = c[c.length - 1];
      const virada = fim.x < p[5][0] - 4;
      const angulo = virada ? -giroCabeca - 6 : giroCabeca + (giro > 0 ? 10 : 0);
      return preto(contorno(c), 5) + textura(c, 0.2, 0.92) + espinhos(c, 0.35, 0.9) + cabeca(fim.x, fim.y, angulo, escalaCabeca * encolhe * 0.94, virada, false);
    }
    const mediaPonto = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const abertura = [[-50, 40, -86, 66], [-60, -112, 34, -20], [-46, -84, 30, -120], [-52, -92, -22, -128], [-36, 78, -68, -100]][s.nivel];
    const extras = abertura.slice(0, Math.max(0, s.cabecas - 1)).map(pescoco).join("");

    // ---------- montagem ----------
    const quadril = em(3 / 7), ombro = em(4.75 / 7);
    const gPerna = (k) => k * mistura(0.5, 0.78, g);
    let tudo = "";
    tudo += asa();
    tudo += perna({ ...quadril, x: quadril.x + 34 * g }, quadril.x + mistura(38, 96, g), gPerna(quadril.l) * 0.85, true, true);
    tudo += perna({ ...ombro, x: ombro.x + 30 * g }, ombro.x + mistura(34, 84, g), gPerna(ombro.l) * 0.82, false, true);
    tudo += extras;
    // ponta do rabo do dragão
    if (s.nivel === 4) {
      const q = corpo[0], q2 = corpo[2];
      const a = graus(Math.atan2(q.y - q2.y, q.x - q2.x));
      tudo += `<g transform="translate(${f(q.x)} ${f(q.y)}) rotate(${f(a)})">${preto("M-12 -5L2 -26L52 0L2 26L-12 5Z", 5)}${corte(goiva(18, 0, 3.14, 30, 3))}</g>`;
    }
    tudo += espinhos(corpo, 0.1, 0.93);
    tudo += preto(contorno(corpo), 6);
    if (minhoca) tudo += preto(`M${f(corpo[0].x - 5)} ${f(corpo[0].y)}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z`, 0);
    tudo += textura(corpo, 0.1, 0.94);
    tudo += perna(quadril, quadril.x + mistura(2, 42, g), gPerna(quadril.l), true, false);
    tudo += perna(ombro, ombro.x + mistura(4, 30, g), gPerna(ombro.l), false, false);

    // coração: um só, por mais cabeças que tenha
    if (s.cabecas > 1) {
      const q = em(minhoca ? 0.66 : 0.6);
      const k = Math.max(0.42, q.l / 62);
      tudo += `<path transform="translate(${f(q.x)} ${f(q.y - q.l * 0.12)}) scale(${k.toFixed(2)}) rotate(-6)" d="M0 26C-40 -2 -26 -34 -4 -20L0 -14L4 -20C26 -34 40 -2 0 26Z" fill="${BRASA}" stroke="${papel}" stroke-width="7" paint-order="stroke"/>`;
    }

    const fim = corpo[n];
    const [cx, cy] = [fim.x, fim.y];
    tudo += cabeca(cx, cy, giroCabeca, escalaCabeca * encolhe, false, true);

    // crachá: a senha conta de quem ela é
    if (s.cracha) {
      const q = em(minhoca ? 0.9 : 0.89);
      const k = mistura(0.62, 1.05, g);
      const [ax, ay] = borda(q, 0.95), [bx, by] = borda(q, -0.95);
      const px = bx + 8 * k, py = by + 42 * k;
      tudo += `<path d="M${f(ax)} ${f(ay)}Q${f(q.x)} ${f(q.y + 12)} ${f(bx)} ${f(by)}L${f(px)} ${f(py - 20 * k)}" fill="none" stroke="${papel}" stroke-width="${f(10 * k)}"/><path d="M${f(ax)} ${f(ay)}Q${f(q.x)} ${f(q.y + 12)} ${f(bx)} ${f(by)}L${f(px)} ${f(py - 20 * k)}" fill="none" stroke="${TINTA}" stroke-width="${f(4 * k)}"/>`;
      const nome = Letras.placa("NOME");
      tudo += `<g transform="translate(${f(px)} ${f(py)}) rotate(5) scale(${k.toFixed(2)})"><path d="M-37 -22L36 -24L38 23L-36 25Z" fill="${papel}" stroke="${papel}" stroke-width="12"/><path d="M-37 -22L36 -24L38 23L-36 25Z" fill="${papel}" stroke="${TINTA}" stroke-width="5"/><g transform="translate(-28 -12) scale(${(56 / nome.largura).toFixed(3)})">${nome.corpo}</g></g>`;
    }

    // moscas: senha tão usada que já passou da validade
    if (s.moscas) {
      const mosca = (x, y, a, k) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${a}) scale(${k})"><ellipse rx="7" ry="5"/><circle cx="8" r="3.6"/><path d="M-2 -4Q-12 -20 -16 -10Q-14 -4 -2 -3ZM2 -4Q2 -22 9 -16Q11 -8 3 -3Z" fill="${papel}" stroke="${TINTA}" stroke-width="2"/></g><path d="M${f(x - 18 * k)} ${f(y + 4)}q${-14 * k} ${10 * k} ${-26 * k} ${-2 * k}t${-22 * k} ${6 * k}" fill="none" stroke="${TINTA}" stroke-width="2.2" stroke-dasharray="5 6"/>`;
      const alto = s.chapeu ? 90 : 62;
      tudo += mosca(cx - 44, cy - alto, -20, 1.15) + mosca(cx + 62, cy - alto - 26, 15, 1) + mosca(cx - 74, cy - alto - 34, 8, 0.9);
    }
    return tudo;
  }

  // ---------- cenário: o sertão do cordel ----------
  function cenario(s, papel) {
    const r = dado(7);
    let chao = `M12 ${CHAO}`;
    for (let x = 12; x <= 628; x += 22) chao += `L${x} ${f(CHAO + (r() - 0.5) * 4)}`;
    chao += `L628 588L12 588Z`;
    let cortes = "";
    for (let i = 0; i < 46; i++) cortes += goiva(24 + r() * 592, CHAO + 12 + r() * 50, (r() - 0.5) * 0.12, 20 + r() * 46, 1.6 + r() * 1.8);
    const braco = (d, w) => `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const veio = (d) => `<path d="${d}" fill="none" stroke="${papel}" stroke-width="2.4" stroke-dasharray="11 6"/>`;
    const mandacaru = `<g transform="translate(584 ${CHAO})">${braco("M0 0L0 -128", 24)}${braco("M0 -46L-30 -52L-32 -92", 17)}${braco("M0 -64L28 -70L30 -106", 16)}${veio("M-4 -4L-4 -130")}${veio("M5 -8L5 -126")}${veio("M-32 -58L-32 -94")}${veio("M30 -74L30 -108")}</g>`;
    // O sol sai de cena quando a asa do dragão abre.
    let sol = "";
    if (s.nivel < 4) {
      sol = `<circle cx="112" cy="116" r="42"/>`;
      let raios = "";
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const k = i % 2 ? 26 : 38;
        const p = (d, o) => [112 + Math.cos(a + o) * d, 116 + Math.sin(a + o) * d];
        raios += poli([p(50, -0.13), p(52 + k, 0), p(50, 0.13)]);
      }
      sol += `<path d="${raios}"/><path fill="${papel}" d="${[0, 1, 2, 3, 4].map((i) => goiva(112 + (i % 2 ? 5 : -4), 92 + i * 12, 0.05, 52 - Math.abs(2 - i) * 9, 2.4)).join("")}"/>`;
    }
    return `${sol}${mandacaru}<path d="${chao}"/><path d="${cortes}" fill="${papel}"/>`;
  }

  function ovo(papel, trinca = 0) {
    let c = "";
    const r = dado(19);
    for (let j = 0; j < 9; j++) {
      const y = 372 + j * 16;
      const meia = 68 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 440) / 84, 2)));
      const q = Math.round(meia / 13);
      for (let i = 0; i < q; i++) c += goiva(320 - meia * 0.72 + ((i + (j % 2) * 0.5) / Math.max(1, q)) * meia * 1.55, y + 4, 0.25 + (i / Math.max(1, q)) * 0.3, 14 + r() * 5, 3);
    }
    let racha = "";
    if (trinca > 0) racha = `<path d="M246 430L268 416L284 438L304 414L322 440L342 412L360 436L378 418L396 430" fill="none" stroke="${papel}" stroke-width="${f(3 + trinca * 9)}" stroke-linejoin="bevel"/>`;
    return `<path d="M320 348C368 348 400 412 400 456C400 500 366 524 320 524C274 524 240 500 240 456C240 412 272 348 320 348Z"/><path d="${c}" fill="${papel}"/>${racha}`;
  }

  // Borda da matriz de madeira, levemente torta.
  const MOLDURA = "M2 4L638 1L637 598L4 597ZM13 14L14 586L627 587L626 12Z";

  function cena(s, papel) {
    const filtro = `<defs><filter id="madeira" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
    // Os pequenos ganham uma lupa: continuam miúdos no quadro, mas dá para ver a cara deles.
    const lupa = s.ovo ? 1 : mistura(1.95, 1, suave(0, 0.42, s.g));
    const bicho = s.ovo ? ovo(papel, s.trinca || 0) : `<g transform="translate(${f(300 * (1 - lupa))} ${f(CHAO * (1 - lupa))}) scale(${lupa.toFixed(3)})">${desenhar(s, papel)}</g>`;
    return `${filtro}<g filter="url(#madeira)" fill="${TINTA}"><path d="${MOLDURA}" fill-rule="evenodd"/>${cenario(s.ovo ? { nivel: 0 } : s, papel)}${bicho}</g>`;
  }

  globalThis.Bicho = { cena };
})();
