// Alfabeto "entalhado na madeira", desenhado letra por letra para o título e os nomes dos bichos.
// Cada letra tem 100 de altura e é feita de recortes simples, como numa matriz de xilogravura.
(function () {
  const T = 27; // grossura da haste

  const haste = (x) => [[x - 3, 0], [x + T + 3, 0], [x + T, 16], [x + T, 84], [x + T + 3, 100], [x - 3, 100], [x, 84], [x, 16]];
  const barra = (x0, x1, y, h = 22) => [[x0, y], [x1 - 2, y - 1], [x1 + 1, y + h + 1], [x0, y + h]];
  const inclinada = (x0, x1, l = T, y0 = 0, y1 = 100) => [[x0, y0], [x0 + l, y0], [x1 + l, y1], [x1, y1]];
  // Anel de cantos cortados: o furo é desenhado ao contrário para ficar vazado.
  const anel = (x, y, w, h, t, c) => {
    const o = (a, b, l, m, k) => [[a + k, b], [a + l - k, b], [a + l, b + k], [a + l, b + m - k], [a + l - k, b + m], [a + k, b + m], [a, b + m - k], [a, b + k]];
    return { fora: o(x, y, w, h, c), dentro: o(x + t, y + t - 2, w - 2 * t, h - 2 * t + 4, Math.min(7, (w - 2 * t) / 3)) };
  };

  const C = [[16, 0], [56, 0], [71, 15], [71, 37], [45, 37], [45, 23], [27, 23], [27, 77], [45, 77], [45, 63], [71, 63], [71, 85], [56, 100], [16, 100], [0, 84], [0, 16]];
  const A = [inclinada(29, 0), inclinada(29, 58), barra(20, 62, 60, 18)];
  const E = [haste(0), barra(10, 62, 0), barra(10, 53, 39, 20), barra(10, 64, 78)];
  const O = [anel(0, 0, 76, 100, 26, 18)];

  const LETRAS = {
    A: [85, A],
    Ã: [85, [...A, [[14, -13], [20, -29], [38, -26], [56, -33], [72, -31], [66, -15], [47, -11], [30, -10]]]],
    B: [70, [haste(0), anel(0, 0, 65, 56, 22, 12), anel(0, 44, 70, 56, 22, 12)]],
    C: [71, [C]],
    Ç: [71, [C, [[28, 96], [46, 96], [42, 122], [22, 122], [28, 110]]]],
    D: [72, [{ fora: [[-3, 0], [50, 0], [72, 22], [72, 78], [50, 100], [-3, 100]], dentro: [[27, 23], [39, 23], [45, 31], [45, 69], [39, 77], [27, 77]] }]],
    E: [64, E],
    É: [64, [...E, [[18, -10], [36, -34], [58, -30], [40, -10]]]],
    F: [60, [haste(0), barra(10, 62, 0), barra(10, 52, 42, 20)]],
    G: [72, [C, [[38, 47], [72, 47], [72, 84], [45, 77], [45, 65], [38, 65]]]],
    H: [78, [haste(0), haste(51), barra(20, 58, 39)]],
    I: [27, [haste(0)]],
    J: [62, [[[33, 0], [65, 0], [62, 16], [62, 84], [46, 100], [14, 100], [0, 86], [0, 62], [25, 62], [25, 77], [35, 77], [35, 16]]]],
    L: [60, [haste(0), barra(10, 60, 78)]],
    M: [96, [haste(0), haste(69), [[0, 0], [30, 0], [48, 40], [66, 0], [96, 0], [58, 80], [38, 80]]]],
    N: [80, [haste(0), haste(53), [[0, 0], [30, 0], [80, 100], [50, 100]]]],
    O: [76, O],
    Ó: [76, [...O, [[24, -10], [42, -34], [64, -30], [46, -10]]]],
    P: [68, [haste(0), anel(0, 0, 68, 62, 24, 13)]],
    Q: [76, [...O, [[40, 66], [58, 62], [84, 104], [58, 108]]]],
    R: [72, [haste(0), anel(0, 0, 68, 60, 23, 13), [[26, 52], [52, 52], [75, 100], [45, 100]]]],
    S: [69, [[[16, 0], [54, 0], [69, 15], [69, 33], [43, 33], [43, 22], [27, 22], [27, 35], [54, 39], [69, 54], [69, 85], [54, 100], [14, 100], [0, 86], [0, 66], [26, 66], [26, 78], [43, 78], [43, 63], [14, 59], [0, 45], [0, 15]]]],
    T: [72, [haste(22), barra(0, 72, 0, 23)]],
    U: [74, [[[-3, 0], [29, 0], [27, 16], [27, 77], [47, 77], [47, 16], [45, 0], [77, 0], [74, 16], [74, 84], [58, 100], [16, 100], [0, 84], [0, 16]]]],
    V: [78, [[[-2, 0], [28, 0], [39, 60], [50, 0], [80, 0], [54, 100], [24, 100]]]],
    X: [80, [inclinada(0, 50, 30), inclinada(50, 0, 30)]],
    Z: [66, [barra(0, 66, 0), barra(0, 66, 78), inclinada(38, 0, 28, 10, 90)]],
  };

  // Tremidinha fixa: a mesma palavra sai sempre igual.
  function tremer(semente) {
    let s = semente >>> 0;
    return (forca) => {
      s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
      return ((s / 4294967296) * 2 - 1) * forca;
    };
  }

  function letreiro(texto, { tremor = 1.5 } = {}) {
    let x = 4;
    let d = "";
    const r = tremer(texto.length * 7919 + 13);
    // Todo recorte cheio gira para o mesmo lado e todo furo para o outro, senão as sobreposições vazam.
    const area = (p) => p.reduce((s, [a, b], i) => { const [c, e] = p[(i + 1) % p.length]; return s + a * e - c * b; }, 0);
    const risco = (contorno, dx, dy, furo = false) => {
      const pontos = area(contorno) > 0 === furo ? [...contorno].reverse() : contorno;
      return "M" + pontos.map(([a, b]) => `${(a + dx + r(tremor)).toFixed(1)} ${(b + dy + r(tremor)).toFixed(1)}`).join("L") + "Z";
    };
    for (const letra of texto) {
      if (letra === " ") { x += 38; continue; }
      const [largura, partes] = LETRAS[letra];
      const sobe = r(2.5);
      for (const p of partes) {
        d += p.fora ? risco(p.fora, x, sobe) + risco(p.dentro, x, sobe, true) : risco(p, x, sobe);
      }
      x += largura + 11;
    }
    return { largura: x - 7, d };
  }

  // Quebra o nome em linhas para ele caber grande sem encolher demais.
  function placa(texto, { porLinha = 99, cor = "#000", alinhar = "esquerda" } = {}) {
    const linhas = [""];
    for (const p of texto.split(" ")) {
      const ultima = linhas[linhas.length - 1];
      if (ultima && (ultima + " " + p).length > porLinha) linhas.push(p);
      else linhas[linhas.length - 1] = ultima ? `${ultima} ${p}` : p;
    }
    const prontas = linhas.map((l) => letreiro(l));
    const largura = Math.max(...prontas.map((l) => l.largura));
    const acento = /[ÃÉÓ]/.test(linhas[0]) ? 36 : 5;
    const passo = linhas.slice(1).some((l) => /[ÃÉÓ]/.test(l)) ? 148 : 122;
    const altura = acento + passo * (linhas.length - 1) + 106;
    // As partes que se cruzam (haste e barra) são todas pintadas; só os furos dos anéis ficam vazados.
    const corpo = prontas
      .map((l, i) => `<path transform="translate(${alinhar === "meio" ? ((largura - l.largura) / 2).toFixed(1) : 0} ${acento + i * passo})" fill="${cor}" d="${l.d}"/>`)
      .join("");
    return { largura, altura, corpo };
  }

  globalThis.Letras = { placa };
})();
