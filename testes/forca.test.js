// Rode com: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../js/palavras.js");
require("../js/forca.js");

const nivelDe = (senha) => Forca.nivel(Forca.medir(senha).log);

test("senhas famosas viram minhoca", () => {
  for (const s of ["123456", "flamengo2024", "senha@123", "Senha123", "qwerty", "aaaaaaaa", "Joao1998", "s3nh@", "gatogatogato"]) {
    assert.equal(nivelDe(s), 0, `${s} deu log ${Forca.medir(s).log}`);
  }
});

test("letras e símbolos sorteados ficam fortes conforme o tamanho", () => {
  assert.equal(nivelDe("kX9$mQ2z"), 3);
  assert.equal(nivelDe("kX9$mQ2zR!7w"), 4);
});

test("palavra comprida sozinha não vira dragão", () => {
  assert.ok(nivelDe("paralelepipedo") <= 2);
  assert.ok(nivelDe("otorrinolaringologista") <= 3);
});

test("seis palavras sorteadas viram dragão, também quando digitadas no laboratório", () => {
  for (let i = 0; i < 200; i++) {
    const { senha, log } = Forca.chocarSenha();
    assert.equal(senha.split("-").length, 6);
    assert.equal(Forca.nivel(log), 4);
    assert.ok(nivelDe(senha) >= 3, `${senha} deu ${Forca.medir(senha).log}`);
  }
});

test("reconhece os defeitos", () => {
  const tem = (s, t) => assert.ok(Forca.medir(s).tipos.has(t), `${s} devia ter ${t}: ${[...Forca.medir(s).tipos]}`);
  tem("flamengo2024", "nome");
  tem("flamengo2024", "data");
  tem("xk3nh@s3nh@", "disfarce");
  tem("bolo1234", "sequencia");
  tem("zzzzzz", "repeticao");
  tem("maria25121990", "data");
});

test("crescer a senha com letras novas nunca quebra a conta", () => {
  for (const s of ["", "a", "ç", "🐉", "senha🐉ção", "x".repeat(500)]) {
    const m = Forca.medir(s);
    assert.ok(Number.isFinite(m.log) && m.log >= 0, s);
  }
});

test("o quiz dá minhoca para senha fraca e dragão para sorteio comprido", () => {
  assert.equal(Forca.nivel(Forca.medirQuiz({ origem: "cabeca", tamanho: "ate7", nome: "sim", data: "sim" }).log), 0);
  assert.equal(Forca.nivel(Forca.medirQuiz({ origem: "sorteio", tamanho: "de16a23" }).log), 4);
});

test("o sorteio usa a lista toda e não sai do limite", () => {
  const vistos = new Set();
  for (let i = 0; i < 20000; i++) {
    const n = Forca.sortearIndice(PALAVRAS.length);
    assert.ok(n >= 0 && n < PALAVRAS.length);
    vistos.add(n);
  }
  assert.ok(vistos.size > PALAVRAS.length * 0.99);
  assert.equal(new Set(PALAVRAS).size, PALAVRAS.length);
});

test("tempo por extenso", () => {
  assert.equal(Forca.porExtenso(0.2), "menos de 1 segundo");
  assert.equal(Forca.porExtenso(1), "1 segundo");
  assert.equal(Forca.porExtenso(7200), "2 horas");
  assert.equal(Forca.porExtenso(86400 * 365.25 * 30), "30 anos");
  assert.equal(Forca.porExtenso(86400 * 365.25 * 3e7), "30 milhões de anos");
});

test("palavra disfarçada com símbolos não engana", () => {
  assert.ok(nivelDe("Tr0ub4dor&3") <= 2, String(Forca.medir("Tr0ub4dor&3").log));
});

test("no quiz, um defeito nunca deixa a senha mais forte", () => {
  for (const origem of ["cabeca", "troca", "palavras"]) {
    for (const tamanho of ["ate7", "de8a11", "de12a15", "de16a23", "mais24"]) {
      const limpa = Forca.medirQuiz({ origem, tamanho, nome: "nao", data: "nao" }).log;
      for (const [nome, data] of [["sim", "nao"], ["nao", "sim"], ["sim", "sim"]]) {
        assert.ok(Forca.medirQuiz({ origem, tamanho, nome, data }).log <= limpa, `${origem} ${tamanho} ${nome} ${data}`);
      }
    }
  }
});
