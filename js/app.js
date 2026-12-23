// Junta tudo: capa, quiz, laboratório e sorteio do dragão.
// Nada do que a pessoa escreve é salvo, enviado, posto no endereço ou desenhado na gravura.
(function () {
  const $ = (s) => document.querySelector(s);
  const palco = $("#palco");
  const texto = $("#texto");
  const topo = $("#topo");
  const aviso = $("#aviso");
  const parado = matchMedia("(prefers-reduced-motion: reduce)");

  const PAPEIS = ["#f59dbb", "#f8a765", "#f7d04a", "#95cf9f", "#8cc3ea"];
  const PAPEL_OVO = "#f7d04a";

  const BICHOS = [
    { nome: "MINHOCA SEM DENTE", verso: "Essa aqui nasceu cansada,\nnão assusta nem mosquito.\nO ladrão passou por perto,\ndeu risada e achou bonito.\nNem precisou de chaveiro:\nabriu a porta no grito." },
    { nome: "LAGARTIXA DE PAREDE", verso: "Lagartixa de parede\ncorre mais do que aparece.\nPerde o rabo no sufoco,\nfica quieta e faz a prece:\no computador dá um sopro\ne a bichinha desfalece." },
    { nome: "CALANGO DESCONFIADO", verso: "O calango é desconfiado,\nbalança a cabeça e fica.\nDá trabalho pra quem caça,\nmorde um pouco e não se explica,\nmas quem tem um dia livre\npega o bicho e ainda estica." },
    { nome: "JACARÉ DE TOCAIA", verso: "Esse fica na tocaia\nsó com os olhos de fora.\nQuem botar a mão na água\nvai perder mais que uma hora.\nSó falta crescer a asa\npra virar dragão agora." },
    { nome: "DRAGÃO DO SERTÃO", verso: "Abram alas no terreiro\nque o dragão já levantou!\nCada escama foi sorteio\nque ninguém adivinhou.\nO computador teimoso\nficou velho e não entrou." },
  ];
  const HIDRA = { nome: "HIDRA DE UM CORAÇÃO SÓ", verso: "Cabeça tem pra dar briga,\ncoração tem um sozinho.\nQuem acerta numa porta\nabre todas no caminho:\ncaiu uma, caem as outras,\ndominó devagarinho." };

  const DEFEITOS = {
    cabecas: ["Várias cabeças, um coração", "Você usa a mesma senha em mais de um lugar. Se ela vazar em um, quem pegou entra em todos os outros."],
    nome: ["Crachá no pescoço", "Tem nome de gente, de bicho ou de time. É das primeiras coisas que um programa de ataque tenta."],
    data: ["Chapéu de festa", "Tem ano ou data. Cem anos têm só uns 36 mil dias, e um computador testa todos num instante."],
    disfarce: ["Óculos de bigode", "Trocar a por @ ou e por 3 é um disfarce que todo programa de ataque já conhece."],
    comum: ["Moscas em volta", "Tem um pedaço que está nas listas de senhas mais usadas."],
    sequencia: ["Moscas em volta", "Tem uma sequência manjada, tipo 123 ou qwerty."],
    repeticao: ["Olho girando", "Repetir a mesma coisa deixa a senha mais comprida, mas quase não dá trabalho a mais."],
    curta: ["Corpo miúdo", "Ela é curta. Cada caractere a mais multiplica o trabalho de quem ataca."],
  };
  DEFEITOS.dataQuiz = ["Chapéu de festa", "Tem data ou sequência. Um computador testa todas as datas de cem anos num instante."];

  // ---------- ajudantes ----------
  function el(tag, props = {}, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") e.className = v;
      else if (k === "onclick" || k === "oninput") e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...filhos.filter((f) => f !== null && f !== undefined));
    return e;
  }
  const botao = (rotulo, onclick, classe = "botao") => el("button", { type: "button", class: classe, onclick }, rotulo);

  function placa(nome, opcoes) {
    const { largura, altura, corpo } = Letras.placa(nome, { cor: "currentColor", ...opcoes });
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${Math.ceil(largura)} ${altura}`);
    svg.setAttribute("preserveAspectRatio", "xMinYMid meet");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("placa");
    svg.innerHTML = corpo;
    return svg;
  }
  const bonito = (nome) => nome.charAt(0) + nome.slice(1).toLowerCase();

  // ---------- palco ----------
  const limite = (v) => Math.min(1, Math.max(0, v));
  function ficha(g, extras = {}) {
    const nivel = Math.min(4, Math.floor(g * 5 + 1e-9));
    return {
      g, nivel, cabecas: 1,
      espinhos: nivel < 2 ? 0 : g, garras: g, dentes: g,
      chifres: nivel < 4 ? 0 : (g - 0.5) * 1.8,
      fogo: nivel === 4 ? Math.min(1, 0.7 + (g - 0.8) * 2) : 0,
      ...extras,
    };
  }

  let atual = { ovo: true };
  let relogio = 0;
  let papelAgora = PAPEIS[4];
  const papelDe = (s) => (s.ovo ? PAPEL_OVO : PAPEIS[s.nivel]);

  function pintar(s) {
    papelAgora = papelDe(s);
    document.documentElement.style.setProperty("--papel", papelAgora);
    document.querySelector('meta[name="theme-color"]').content = papelAgora;
    palco.innerHTML = Bicho.cena(s, papelAgora);
  }

  // Animação quadro a quadro, como se cada passo fosse uma gravura nova.
  function mostrar(alvo, { quadros = 5, passo = 65, extras = {} } = {}) {
    clearTimeout(relogio);
    const de = atual.ovo ? 0 : atual.g;
    atual = alvo;
    if (alvo.ovo || parado.matches || quadros < 2) return pintar(alvo);
    let i = 0;
    const tique = () => {
      i++;
      if (i >= quadros) return pintar(alvo);
      pintar(ficha(de + (alvo.g - de) * (i / quadros), { ...extras, cabecas: alvo.cabecas > 1 && i > quadros / 2 ? alvo.cabecas : 1 }));
      relogio = setTimeout(tique, passo);
    };
    tique();
  }

  function descrever(s, nome) {
    palco.setAttribute("aria-label", s.ovo ? "Um ovo em xilogravura, no sertão, esperando para chocar" : `Xilogravura: ${bonito(nome)}`);
  }

  // ---------- da medida para o monstro ----------
  function criar(medida, { senha = "", cabecas = 1 } = {}) {
    const g = Forca.crescimento(medida.log);
    const conta = (re) => (senha.match(re) || []).length;
    const base = ficha(g);
    const t = medida.tipos;
    return {
      ...base,
      cabecas,
      espinhos: limite(base.espinhos + conta(/[^\p{L}\p{N}\s-]/gu) * 0.14),
      dentes: limite(base.dentes + conta(/\d/g) * 0.05),
      garras: limite(base.garras + conta(/\d/g) * 0.05),
      chifres: limite(base.chifres + (base.nivel === 4 ? conta(/\p{Lu}/gu) * 0.12 : 0)),
      cracha: t.has("nome"),
      chapeu: t.has("data"),
      disfarce: t.has("disfarce"),
      moscas: t.has("comum") || t.has("sequencia"),
      espiral: t.has("repeticao"),
    };
  }

  function listaDefeitos(medida, cabecas, quiz) {
    const t = medida.tipos;
    const chaves = [];
    if (cabecas > 1) chaves.push("cabecas");
    if (t.has("nome")) chaves.push("nome");
    if (t.has("data")) chaves.push(quiz ? "dataQuiz" : "data");
    if (t.has("disfarce")) chaves.push("disfarce");
    if (t.has("sequencia")) chaves.push("sequencia");
    else if (t.has("comum")) chaves.push("comum");
    if (t.has("repeticao")) chaves.push("repeticao");
    if (medida.tamanho < 12) chaves.push("curta");
    return chaves.map((c) => DEFEITOS[c]);
  }

  function dica(medida, nivel, cabecas) {
    if (cabecas > 1) return "Comece por aqui: uma senha diferente para cada lugar. Um gerenciador de senhas lembra delas por você.";
    if (nivel === 4) return "Está ótima. Use em um lugar só e ligue a confirmação em duas etapas.";
    if (medida.palavras >= 3) return "Falta pouco: junte mais uma ou duas palavras sem ligação com as outras.";
    return "Para virar dragão, troque por seis palavras sorteadas, sem ligação entre elas.";
  }

  function resultado(medida, monstro, { quiz = false } = {}) {
    const quem = monstro.cabecas > 1 ? HIDRA : BICHOS[monstro.nivel];
    const rapido = Forca.porExtenso(Forca.segundos(medida.log, Forca.RAPIDO));
    const lento = Forca.porExtenso(Forca.segundos(medida.log, Forca.LENTO));
    const defeitos = listaDefeitos(medida, monstro.cabecas, quiz);
    const depois = rapido === lento
      ? "em média, e tanto faz se o site guarda bem as senhas."
      : `em média, se o site guardava mal as senhas. Se guardava bem, ${lento}.`;
    descrever(monstro, quem.nome);
    const bloco = el("section", { class: "resultado", "aria-label": "O monstro" },
      el("h2", { class: "nome" }, placa(quem.nome, { porLinha: 13 }), el("span", { class: "so-leitor" }, bonito(quem.nome))),
      el("p", { class: "tempo" }, "Um computador bom quebra em", el("b", {}, rapido), depois),
      el("p", { class: "verso" }, quem.verso),
      defeitos.length ? el("ul", { class: "defeitos" }, ...defeitos.map(([a, b]) => el("li", {}, el("strong", {}, a), b))) : null,
      el("p", { class: "dica" }, dica(medida, monstro.nivel, monstro.cabecas)),
    );
    return { bloco, quem, rapido };
  }

  // ---------- gravura para guardar e mandar no grupo ----------
  function salvarGravura(monstro, quem, rapido) {
    const papel = papelDe(monstro);
    const letra = "Rockwell, 'Rockwell Nova', 'Roboto Slab', 'Sitka Text', 'Bookman Old Style', 'Noto Serif', Georgia, serif";
    const L = 1080, A = 1470, M = 80;
    const encaixar = (p, y, larguraMax, alturaMax) => {
      const k = Math.min(larguraMax / p.largura, alturaMax / p.altura);
      return `<g transform="translate(${(L - p.largura * k) / 2} ${y}) scale(${k})">${p.corpo}</g>`;
    };
    const linhas = quem.verso.split("\n");
    const verso = linhas.map((t, i) => `<text x="${i < 3 ? M : L / 2 + 20}" y="${1212 + (i % 3) * 42}" font-size="31">${t}</text>`).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}" font-family="${letra}">
      <rect width="${L}" height="${A}" fill="${papel}"/>
      ${encaixar(Letras.placa("MONSTRO DA SENHA"), 48, L - 2 * M, 96)}
      <svg x="${M}" y="170" width="${L - 2 * M}" height="862" viewBox="0 0 640 600">${Bicho.cena(monstro, papel)}</svg>
      ${encaixar(Letras.placa(quem.nome), 1058, L - 2 * M, 92)}
      ${verso}
      <rect x="${M}" y="1336" width="${L - 2 * M}" height="5"/>
      <text x="${L / 2}" y="1402" font-size="38" font-weight="700" text-anchor="middle">Um computador bom quebra em ${rapido}.</text>
    </svg>`;
    return new Promise((ok, erro) => {
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      const img = new Image();
      img.onload = () => {
        const tela = document.createElement("canvas");
        tela.width = L;
        tela.height = A;
        tela.getContext("2d").drawImage(img, 0, 0, L, A);
        URL.revokeObjectURL(url);
        tela.toBlob((b) => (b ? ok(b) : erro(new Error("sem imagem"))), "image/png");
      };
      img.onerror = () => { URL.revokeObjectURL(url); erro(new Error("sem imagem")); };
      img.src = url;
    }).then((blob) => {
      const link = el("a", { download: `${bonito(quem.nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-")}.png`, href: URL.createObjectURL(blob) });
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    });
  }
  function botaoGravura(pega) {
    const b = botao("Salvar a gravura", async () => {
      const { monstro, quem, rapido } = pega();
      try {
        await salvarGravura(monstro, quem, rapido);
        b.textContent = "Gravura salva";
      } catch {
        b.textContent = "Não deu para salvar. Tire um print da tela.";
      }
      aviso.textContent = b.textContent;
      setTimeout(() => { b.textContent = "Salvar a gravura"; }, 2500);
    }, "botao vazado");
    return b;
  }

  // ---------- telas ----------
  function capa() {
    texto.classList.add("capa");
    texto.replaceChildren(
      el("h1", {}, placa("MONSTRO DA SENHA", { porLinha: 8 }), el("span", { class: "so-leitor" }, "Monstro da Senha")),
      el("p", { class: "chamada" }, "Toda senha tem um bicho morando dentro. Descubra se o da sua é minhoca ou dragão."),
      el("p", { class: "recado" }, el("strong", {}, "Não digite sua senha aqui. Nem em site nenhum."), "Você só conta como ela é, e o bicho aparece."),
      el("div", { class: "acoes" },
        botao("Descobrir meu monstro", () => ir("quiz")),
        botao("Brincar no laboratório", () => ir("laboratorio"), "botao vazado"),
        botao("Chocar um dragão", () => ir("dragao"), "botao vazado")),
    );
    atual = { ovo: true };
    palco.setAttribute("aria-label", "Xilogravura: uma minhoca cresce até virar um dragão que cospe fogo");
    mostrar(ficha(0.97), { quadros: 24, passo: 85 });
  }

  const PERGUNTAS = [
    { chave: "origem", titulo: "De onde saiu a sua senha?", opcoes: [["cabeca", "Inventei da minha cabeça"], ["troca", "É uma palavra com trocas, tipo s3nh@"], ["palavras", "Juntei várias palavras que não combinam"], ["sorteio", "Um programa sorteou para mim"]] },
    { chave: "tamanho", titulo: "Quantos caracteres ela tem?", opcoes: [["ate7", "Até 7"], ["de8a11", "De 8 a 11"], ["de12a15", "De 12 a 15"], ["de16a23", "De 16 a 23"], ["mais24", "24 ou mais"]] },
    { chave: "nome", titulo: "Tem nome de gente, de bicho ou de time?", opcoes: [["sim", "Tem"], ["nao", "Não tem"]], pula: (r) => r.origem === "sorteio" },
    { chave: "data", titulo: "Tem ano, data ou sequência, tipo 1998 ou 123?", opcoes: [["sim", "Tem"], ["nao", "Não tem"]], pula: (r) => r.origem === "sorteio" },
    { chave: "lugares", titulo: "Em quantos lugares você usa essa mesma senha?", opcoes: [["1", "Só em um"], ["3", "Em dois ou três"], ["5", "Em todo canto"]] },
  ];

  function quiz(respostas = {}, passo = 0) {
    const fila = PERGUNTAS.filter((p) => !p.pula || !p.pula(respostas));
    if (passo >= fila.length) return fimDoQuiz(respostas);
    const p = fila[passo];
    mostrar({ ovo: true, trinca: passo / fila.length });
    descrever({ ovo: true });
    const titulo = el("h1", { class: "pergunta", tabindex: "-1" }, p.titulo);
    texto.replaceChildren(
      el("p", {}, `Pergunta ${passo + 1} de ${fila.length}`),
      titulo,
      el("div", { class: "opcoes" }, ...p.opcoes.map(([valor, rotulo]) => botao(rotulo, () => quiz({ ...respostas, [p.chave]: valor }, passo + 1), "botao vazado"))),
      passo ? el("div", {}, botao("Voltar", () => quiz(respostas, passo - 1), "fio")) : el("p", {}, "Só descreva. A senha fica com você."),
    );
    if (passo) titulo.focus({ preventScroll: true });
  }

  function fimDoQuiz(r) {
    const medida = Forca.medirQuiz(r);
    const cabecas = Number(r.lugares);
    const monstro = criar(medida, { cabecas });
    const { bloco, quem, rapido } = resultado(medida, monstro, { quiz: true });
    texto.replaceChildren(bloco, el("div", { class: "acoes" },
      botao("Chocar um dragão", () => ir("dragao")),
      botaoGravura(() => ({ monstro, quem, rapido })),
      botao("Refazer o quiz", () => ir("quiz"), "fio")));
    mostrar(monstro, { quadros: 12, passo: 80 });
    aviso.textContent = `Nasceu: ${bonito(quem.nome)}. Um computador bom quebra em ${rapido}.`;
    subir();
  }

  const AMOSTRAS = ["123456", "flamengo2024", "S3nh@F0rte", "aaaaaaaaaaaa", "kX9$mQ2z"];
  let esperaAviso = 0;
  function laboratorio() {
    const saida = el("div", { class: "resultado" });
    let ultimo = null;
    const campo = el("input", {
      id: "invento", type: "text", maxlength: "64", autocomplete: "off", autocapitalize: "off", autocorrect: "off",
      spellcheck: "false", "data-1p-ignore": true, "data-lpignore": "true", "data-bwignore": true, "aria-describedby": "invento-ajuda",
      oninput: () => medir(),
    });
    const gravura = botaoGravura(() => ultimo);

    function medir() {
      const senha = campo.value;
      if (!senha) {
        ultimo = null;
        mostrar({ ovo: true });
        descrever({ ovo: true });
        saida.replaceChildren(el("p", {}, "Cada letra muda o bicho. O desafio é chegar no dragão."));
        return;
      }
      const medida = Forca.medir(senha);
      const monstro = criar(medida, { senha });
      const { bloco, quem, rapido } = resultado(medida, monstro);
      ultimo = { monstro, quem, rapido };
      saida.replaceChildren(bloco, el("div", { class: "acoes" }, gravura));
      mostrar(monstro, { quadros: 4, passo: 55 });
      clearTimeout(esperaAviso);
      esperaAviso = setTimeout(() => { aviso.textContent = `${bonito(quem.nome)}. ${rapido}.`; }, 900);
    }

    texto.replaceChildren(
      el("div", { class: "campo" },
        el("label", { for: "invento" }, "Invente uma senha de brincadeira"),
        campo,
        el("p", { id: "invento-ajuda" }, "A sua de verdade fica de fora.")),
      el("div", { class: "amostras" }, "Ou teste uma destas:", ...AMOSTRAS.map((a) => botao(a, () => { campo.value = a; medir(); }, "botao vazado"))),
      saida,
    );
    medir();
  }

  function dragao() {
    const saida = el("div", { class: "resultado" });
    const chocar = () => {
      const { senha, log } = Forca.chocarSenha();
      const monstro = ficha(0.96);
      const quem = BICHOS[4];
      const rapido = Forca.porExtenso(Forca.segundos(log, Forca.RAPIDO));
      const lento = Forca.porExtenso(Forca.segundos(log, Forca.LENTO));
      descrever(monstro, quem.nome);
      const copiar = botao("Copiar a senha", async () => {
        try {
          await navigator.clipboard.writeText(senha);
          copiar.textContent = "Senha copiada";
        } catch {
          copiar.textContent = "Não deu para copiar. Selecione a senha acima.";
        }
        aviso.textContent = copiar.textContent;
        setTimeout(() => { copiar.textContent = "Copiar a senha"; }, 2500);
      });
      saida.replaceChildren(
        el("p", { class: "senha", translate: "no" }, senha.replaceAll("-", "-\u200b").split("\u200b").reduce((f, parte) => { f.append(parte, el("wbr")); return f; }, document.createDocumentFragment())),
        el("div", { class: "acoes" }, copiar, botao("Chocar outro", chocar, "botao vazado")),
        el("p", { class: "tempo" }, "Um computador bom quebra em", el("b", {}, rapido), `em média, se o site guardava mal as senhas. Se guardava bem, ${lento}.`),
        el("p", {}, "Para decorar, imagine uma cena maluca com as seis palavras, na ordem. Se o site exigir número e maiúscula, ponha no fim: não estraga."),
        el("p", { class: "verso" }, quem.verso),
      );
      atual = { ovo: true };
      mostrar(monstro, { quadros: 14, passo: 75 });
      aviso.textContent = "Nasceu um dragão. A senha sorteada está na tela.";
    };
    mostrar({ ovo: true, trinca: 0.35 });
    descrever({ ovo: true });
    texto.replaceChildren(
      el("h1", { class: "pergunta", tabindex: "-1" }, "Dragão de verdade nasce de sorteio"),
      el("p", {}, `São seis palavras sorteadas entre ${PALAVRAS.length.toLocaleString("pt-BR")}. Fácil para você lembrar, difícil para um computador adivinhar.`),
      saida,
    );
    saida.append(
      el("div", { class: "acoes" }, botao("Chocar agora", chocar)),
      el("p", {}, "O sorteio acontece no seu aparelho. Na dúvida, desligue a internet antes de chocar."),
    );
  }

  // ---------- navegação ----------
  const TELAS = { capa, quiz: () => quiz(), laboratorio, dragao };
  const subir = () => scrollTo({ top: 0, behavior: "auto" });
  function ir(tela) {
    clearTimeout(relogio);
    clearTimeout(esperaAviso);
    texto.classList.remove("capa");
    document.body.classList.toggle("no-laboratorio", tela === "laboratorio");
    topo.hidden = tela === "capa";
    topo.querySelectorAll("nav button").forEach((b) => (b.dataset.ir === tela ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    TELAS[tela]();
    subir();
  }
  $(".marca").append(placa("MONSTRO DA SENHA"));
  topo.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir)));
  ir("capa");
})();
