// Calcula quantas tentativas um atacante esperto precisaria para acertar uma senha.
//
// A ideia: ninguém tenta "aaaa, aaab, aaac...". Primeiro vêm as senhas mais usadas, nomes,
// times, datas e sequências. Então o código procura esses pedaços dentro da senha, dá um
// preço para cada um e fica com a combinação mais barata.
//
// Tudo é medido em log10: 6 quer dizer 1 milhão de tentativas, 9 quer dizer 1 bilhão.
(function () {
  const COMUNS = `
123456 123456789 12345678 12345 1234567 senha 1234567890 password qwerty 102030 123123 111111 000000
1234 admin abc123 654321 123321 brasil 666666 senha123 mudar123 101010 112233 121212 gabriel
flamengo 159753 987654321 159357 555555 qwerty123 1q2w3e4r 1q2w3e 123mudar mudar inicial senha@123
teste teste123 admin123 vitoria familia deusefiel jesus jesuscristo teamo euteamo felicidade amor
princesa estrela saudade sucesso liberdade segredo querida querido minhasenha senhas senha1 senha1234
abcd1234 a1b2c3 a1b2c3d4 q1w2e3r4 qwe123 asd123 zxc123 iloveyou welcome letmein monkey dragon
sunshine master login acesso usuario visitante convidado sistema suporte padrao trocar trocar123
mamae papai minhavida deuseamor deus euamo amovoce tequiero secreta secreto coisalinda gatinha gatinho
forte super naruto goku pokemon minecraft roblox freefire batman superman corno pirulito batatinha
chocolate cachorro gato internet computador celular google facebook instagram whatsapp netflix
`.trim().split(/\s+/);

  const TIMES = `
flamengo corinthians palmeiras santos saopaulo vasco gremio internacional inter cruzeiro atletico galo
fluminense botafogo bahia vitoria sport santacruz nautico fortaleza ceara goias coritiba athletico
chapecoense avai figueirense guarani pontepreta juventude remo paysandu bragantino mengao mengo timao
verdao tricolor vascao fogao colorado peixe porco brasil selecao barcelona realmadrid
`.trim().split(/\s+/);

  const NOMES = `
maria jose ana joao antonio francisco carlos paulo pedro lucas luiz luis marcos gabriel rafael daniel
marcelo bruno eduardo felipe raimundo rodrigo manoel manuel mateus matheus andre fernando fabio leonardo
gustavo guilherme leandro tiago thiago anderson ricardo marcio jorge sebastiao alexandre roberto edson
diego vitor victor sergio claudio adriano arthur artur davi miguel heitor bernardo samuel theo enzo nicolas
lorenzo joaquim benjamin henrique caio igor ivan renan renato rogerio wesley wellington wagner william
douglas danilo cesar otavio murilo julio juliano jonas isaac hugo gilberto geraldo emerson everton cristiano
francisca antonia adriana juliana marcia fernanda patricia aline sandra camila amanda bruna jessica leticia
julia luciana vanessa mariana gabriela vera vitoria larissa claudia beatriz rita luana sonia renata eliane
josefa simone natalia cristina carla debora rosangela jaqueline rosa daniela aparecida marlene terezinha
raimunda andreia fabiana lucia raquel angela rafaela joana luzia elaine daniele regina isabela isabella
helena alice laura sofia sophia valentina heloisa luiza manuela cecilia lorena livia giovanna yasmin
clara bianca carolina monica silvia viviane tatiana priscila paula denise silva souza santos oliveira
pereira lima carvalho ferreira rodrigues almeida costa gomes ribeiro martins alves barbosa rocha dias
rex thor mel nina luna bob billy lola meg pipoca belinha princesa bidu
`.trim().split(/\s+/);

  const TECLADO = [
    "qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890",
    "1q2w3e4r5t6y7u8i9o0p", "q1w2e3r4t5y6u7i8o9p0", "qazwsxedcrfvtgb", "1qaz2wsx3edc4rfv",
  ];
  const TECLADO_IDA_E_VOLTA = TECLADO.concat(TECLADO.map((l) => [...l].reverse().join("")));

  const TROCAS = { "@": "a", 4: "a", 3: "e", 1: "i", "!": "i", 0: "o", 5: "s", $: "s", 7: "t", 8: "b", 9: "g" };

  const log10 = Math.log10;
  const DICIONARIO = new Map();
  const guardar = (palavra, custo, tipo) => {
    const atual = DICIONARIO.get(palavra);
    if (!atual || custo < atual.custo) DICIONARIO.set(palavra, { custo, tipo });
  };
  PALAVRAS.forEach((p) => guardar(p, log10(PALAVRAS.length), "palavra"));
  NOMES.forEach((p) => guardar(p, log10(NOMES.length), "nome"));
  TIMES.forEach((p) => guardar(p, log10(TIMES.length), "nome"));
  COMUNS.forEach((p, i) => guardar(p, log10(i + 2), TIMES.includes(p) || NOMES.includes(p) ? "nome" : "comum"));
  const MAIOR = Math.max(...[...DICIONARIO.keys()].map((p) => p.length));

  // Cada caractere vira exatamente um caractere simples, para as posições continuarem batendo.
  const simplificar = (c) => {
    const s = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return s.length === 1 ? s : "\u0001";
  };

  const ehLetra = (c) => c >= "a" && c <= "z";
  const ehDigito = (c) => c >= "0" && c <= "9";

  function custoMaiusculas(trecho) {
    const maiusculas = trecho.filter((c) => c !== c.toLowerCase()).length;
    if (!maiusculas) return 0;
    const soPrimeira = maiusculas === 1 && trecho[0] !== trecho[0].toLowerCase();
    return soPrimeira || maiusculas === trecho.length ? 0.3 : 1;
  }

  // Letras que "dá para falar" (tipo "paralelepipedo") saem mais baratas que letras sem sentido,
  // porque o atacante tem dicionários bem maiores que o deste site.
  function pronunciavel(t) {
    if (t.length < 4 || /[kwy]/.test(t) || /[^aeiou]{4}/.test(t)) return false;
    const vogais = t.replace(/[^aeiou]/g, "").length / t.length;
    return vogais >= 0.32 && vogais <= 0.7;
  }

  function custoPorCaractere(chars, simples) {
    let conjunto = 0;
    if (chars.some((c) => /[a-z]/.test(c))) conjunto += 26;
    if (chars.some((c) => /[A-Z]/.test(c))) conjunto += 26;
    if (chars.some((c) => /[0-9]/.test(c))) conjunto += 10;
    if (chars.some((c) => /[^a-zA-Z0-9]/.test(c))) conjunto += 33;
    const cheio = log10(Math.max(conjunto, 10));
    const custos = chars.map(() => cheio);

    // Troca no meio da palavra (tr0ub4dor) conta como letra: disfarce custa pouco para quem ataca.
    const semDisfarce = simples.replace(/(?<=[a-z])[@$!0134578](?=[a-z])/g, (c) => TROCAS[c]);
    for (let i = 0; i < semDisfarce.length; ) {
      let j = i;
      while (j < semDisfarce.length && ehLetra(semDisfarce[j])) j++;
      if (j > i) {
        const trecho = semDisfarce.slice(i, j);
        if (pronunciavel(trecho)) {
          const disfarce = trecho === simples.slice(i, j) ? 0 : 0.6;
          const total = Math.min(trecho.length, 4.5 + 0.25 * trecho.length) + disfarce;
          for (let k = i; k < j; k++) custos[k] = total / trecho.length;
        }
      }
      i = Math.max(j, i + 1);
    }

    // O mesmo separador repetido (gato-bolo-lua) só surpreende na primeira vez.
    const vistos = new Set();
    simples.split("").forEach((c, i) => {
      if (ehLetra(c) || ehDigito(c)) return;
      if (vistos.has(c)) custos[i] = 0.1;
      vistos.add(c);
    });
    return custos;
  }

  function acharPedacos(chars, simples) {
    const n = simples.length;
    const achados = [];
    const por = (i, j, custo, ...tipos) => achados.push({ i, j, custo, tipos });
    const semTroca = simples.split("").map((c) => TROCAS[c] || c).join("");

    for (let i = 0; i < n; i++) {
      for (let j = i + 3; j <= Math.min(n, i + MAIOR); j++) {
        const direto = DICIONARIO.get(simples.slice(i, j));
        const extra = custoMaiusculas(chars.slice(i, j));
        if (direto) {
          const soNumeros = direto.tipo === "comum" && /^\d+$/.test(simples.slice(i, j));
          por(i, j, direto.custo + extra, direto.tipo, ...(soNumeros ? ["sequencia"] : []));
        }
        else {
          const trecho = simples.slice(i, j);
          const trocado = /[a-z]/.test(trecho) && DICIONARIO.get(semTroca.slice(i, j));
          if (trocado) por(i, j, trocado.custo + extra + 0.6, trocado.tipo, "disfarce");
        }
      }

      // Sequências: 1234, abcd, 4321.
      for (const passo of [1, -1]) {
        let j = i + 1;
        while (j < n && simples.charCodeAt(j) - simples.charCodeAt(j - 1) === passo) j++;
        if (j - i >= 3 && (ehLetra(simples[i]) || ehDigito(simples[i]))) por(i, j, 1 + log10(j - i), "sequencia");
      }
      for (const linha of TECLADO_IDA_E_VOLTA) {
        let j = i + 4;
        while (j <= n && linha.includes(simples.slice(i, j))) j++;
        if (j - 1 - i >= 4) por(i, j - 1, 1.6 + log10(j - 1 - i), "sequencia");
      }

      // Repetição: aaaa, 7777.
      let r = i + 1;
      while (r < n && simples[r] === simples[i]) r++;
      if (r - i >= 3) por(i, r, 1.5 + log10(r - i), "repeticao");

      // Anos e datas.
      const resto = simples.slice(i);
      if (/^(19[3-9]\d|20[0-3]\d)/.test(resto)) por(i, i + 4, 2, "data");
      const dia = "(0[1-9]|[12]\\d|3[01])", mes = "(0[1-9]|1[0-2])", ano = "(19[3-9]\\d|20[0-3]\\d)";
      if (new RegExp(`^${dia}${mes}${ano}`).test(resto)) por(i, i + 8, 4.5, "data");
      if (new RegExp(`^${dia}${mes}\\d\\d`).test(resto)) por(i, i + 6, 4.5, "data");
      if (new RegExp(`^${dia}${mes}(?!\\d)`).test(resto)) por(i, i + 4, 2.6, "data");
      if (new RegExp(`^${dia}[/.-]${mes}[/.-]${ano}`).test(resto)) por(i, i + 10, 5, "data");
    }
    return achados;
  }

  function medir(senha) {
    const chars = Array.from(senha).slice(0, 80);
    const n = chars.length;
    if (!n) return { log: 0, tamanho: 0, tipos: new Set(), palavras: 0 };
    const simples = chars.map(simplificar).join("");

    const porFim = Array.from({ length: n + 1 }, () => []);
    acharPedacos(chars, simples).forEach((p) => porFim[p.j].push(p));
    const custos = custoPorCaractere(chars, simples);

    const melhor = [{ custo: 0, volta: null }];
    for (let j = 1; j <= n; j++) {
      let atual = { custo: melhor[j - 1].custo + custos[j - 1], volta: { i: j - 1, tipos: [] } };
      for (const p of porFim[j]) {
        const custo = melhor[p.i].custo + p.custo + (p.i ? 0.2 : 0);
        if (custo < atual.custo) atual = { custo, volta: p };
      }
      melhor[j] = atual;
    }

    const tipos = new Set();
    let palavras = 0;
    for (let j = n; j > 0; j = melhor[j].volta.i) {
      melhor[j].volta.tipos.forEach((t) => tipos.add(t));
      if (melhor[j].volta.tipos.includes("palavra")) palavras++;
    }

    let log = melhor[n].custo;
    // Bloco repetido inteiro: gatogatogato custa quase o mesmo que gato.
    const bloco = simples.match(/^(.{2,}?)\1+$/);
    if (bloco) {
      const vezes = n / bloco[1].length;
      const barato = medir(chars.slice(0, bloco[1].length).join("")).log + log10(vezes) + 0.3;
      if (barato < log) { log = barato; tipos.add("repeticao"); }
    }
    return { log: Math.max(log, 0.3), tamanho: n, tipos, palavras };
  }

  // Estimativa do quiz: o site só conhece a descrição, nunca a senha.
  const TAMANHOS = { ate7: 6, de8a11: 9, de12a15: 13, de16a23: 19, mais24: 28 };
  // Senha inventada por gente: depois de uns 8 caracteres, cada letra nova surpreende menos.
  const inventada = (n) => (n <= 8 ? 1.05 * Math.max(n, 0) : 8.4 + 0.5 * (n - 8));

  function medirQuiz(r) {
    const tamanho = TAMANHOS[r.tamanho] || 9;
    const palavras = r.origem === "palavras" ? Math.max(1, Math.round(tamanho / 5.6)) : 0;
    if (r.origem === "sorteio") return { log: Math.min(tamanho * 1.9, 22), tamanho, tipos: new Set(), palavras };

    const defeitos = [];
    if (r.origem === "troca") defeitos.push({ tipo: "disfarce", custo: 4, letras: 6 });
    if (r.nome === "sim") defeitos.push({ tipo: "nome", custo: 2.6, letras: 6 });
    if (r.data === "sim") defeitos.push({ tipo: "data", custo: 2.2, letras: 4 });

    const limpa = palavras ? palavras * 3.4 : inventada(tamanho);
    // Soma um defeito por vez. Nenhum pode deixar a senha mais forte do que ela seria sem ele.
    let log = limpa, custo = 0, sobra = tamanho;
    for (const d of defeitos) {
      custo += d.custo;
      sobra -= d.letras;
      log = Math.min(log - 0.5, custo + (palavras ? (Math.max(sobra, 0) / 5.6) * 3.4 : inventada(sobra)));
    }
    return { log: Math.max(log, 0.5), tamanho, tipos: new Set(defeitos.map((d) => d.tipo)), palavras };
  }

  // Os cinco bichos, do mais fraco ao mais forte. "ate" é o teto em log10 de tentativas.
  const DEGRAUS = [0, 7, 11, 15, 18.7, 26];
  function nivel(log) {
    let i = 0;
    while (i < 4 && log >= DEGRAUS[i + 1]) i++;
    return i;
  }
  // Tamanho do bicho, de 0 a 1, contínuo: cada letra faz diferença.
  function crescimento(log) {
    const i = nivel(log);
    const t = Math.min(1, (log - DEGRAUS[i]) / (DEGRAUS[i + 1] - DEGRAUS[i]));
    return (i + t) / 5;
  }

  const RAPIDO = 1e10; // site que guardou mal as senhas: 10 bilhões de tentativas por segundo
  const LENTO = 1e4; // site que guardou bem: 10 mil por segundo
  const segundos = (log, porSegundo) => Math.pow(10, log) / 2 / porSegundo;

  function porExtenso(s) {
    const plural = (n, um, varios) => `${n.toLocaleString("pt-BR")} ${n === 1 ? um : varios}`;
    const arredonda = (n) => (n < 10 ? Math.round(n) : Number(n.toPrecision(2)));
    if (s < 1) return "menos de 1 segundo";
    if (s < 59.5) return plural(arredonda(s), "segundo", "segundos");
    if (s < 3570) return plural(arredonda(s / 60), "minuto", "minutos");
    if (s < 84600) return plural(arredonda(s / 3600), "hora", "horas");
    const dias = s / 86400;
    if (dias < 30) return plural(arredonda(dias), "dia", "dias");
    if (dias < 350) return plural(Math.max(1, Math.round(dias / 30.4)), "mês", "meses");
    const anos = dias / 365.25;
    if (anos < 1000) return plural(Math.max(1, arredonda(anos)), "ano", "anos");
    if (anos < 1e6) return `${arredonda(anos / 1e3).toLocaleString("pt-BR")} mil anos`;
    if (anos < 1e9) return plural(arredonda(anos / 1e6), "milhão de anos", "milhões de anos");
    if (anos < 1.38e10) return plural(arredonda(anos / 1e9), "bilhão de anos", "bilhões de anos");
    return "mais que a idade do universo";
  }

  // Sorteio sem viés: descarta os números que fariam umas palavras saírem mais que outras.
  function sortearIndice(total) {
    const teto = Math.floor(0x100000000 / total) * total;
    const caixa = new Uint32Array(1);
    do crypto.getRandomValues(caixa); while (caixa[0] >= teto);
    return caixa[0] % total;
  }
  function chocarSenha(quantas = 6) {
    const palavras = Array.from({ length: quantas }, () => PALAVRAS[sortearIndice(PALAVRAS.length)]);
    return { senha: palavras.join("-"), log: quantas * log10(PALAVRAS.length), quantas };
  }

  globalThis.Forca = { medir, medirQuiz, nivel, crescimento, segundos, porExtenso, chocarSenha, sortearIndice, RAPIDO, LENTO };
})();
