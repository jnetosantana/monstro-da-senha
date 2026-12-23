// Gera as imagens do README com o mesmo código que desenha o site.
// Rode com: node ferramentas/gerar-imagens.js
const fs = require("node:fs");
const path = require("node:path");
for (const a of ["palavras", "forca", "letras", "bicho"]) require(`../js/${a}.js`);

const PAPEIS = ["#f59dbb", "#f8a765", "#f7d04a", "#95cf9f", "#8cc3ea"];
const pasta = path.join(__dirname, "..", "docs");
const ficha = (g, extras = {}) => {
  const nivel = Math.min(4, Math.floor(g * 5 + 1e-9));
  return { g, nivel, cabecas: 1, espinhos: nivel < 2 ? 0 : g, garras: g, dentes: g, chifres: nivel < 4 ? 0 : (g - 0.5) * 1.8, fogo: nivel === 4 ? Math.min(1, 0.7 + (g - 0.8) * 2) : 0, ...extras };
};
const enxuto = (svg) => svg.replace(/(\d+\.\d)0+(?=\D)/g, "$1").replace(/\.0(?=\D)/g, "");

// 1. A evolução, em quadros, como o site mostra na capa.
const quadros = [0.08, 0.17, 0.3, 0.42, 0.56, 0.7, 0.785, 0.84, 0.97];
const passo = 0.45, espera = 2.6;
const total = passo * (quadros.length - 1) + espera;
const estilo = quadros.map((_, i) => {
  const ini = ((i * passo) / total) * 100;
  const fim = i === quadros.length - 1 ? 100 : (((i + 1) * passo) / total) * 100;
  const antes = i ? `0%,${(ini - 0.01).toFixed(2)}%{visibility:hidden}` : "";
  const depois = fim < 100 ? `${(fim + 0.01).toFixed(2)}%,100%{visibility:hidden}` : "";
  return `@keyframes q${i}{${antes}${ini.toFixed(2)}%,${fim.toFixed(2)}%{visibility:visible}${depois}}.q${i}{visibility:${i === quadros.length - 1 ? "visible" : "hidden"};animation:q${i} ${total}s step-end infinite}`;
}).join("") + "@media(prefers-reduced-motion:reduce){g{animation:none!important}}";
const corpo = quadros.map((g, i) => {
  const s = ficha(g);
  return `<g class="q${i}"><rect width="640" height="600" fill="${PAPEIS[s.nivel]}"/>${Bicho.cena(s, PAPEIS[s.nivel]).replaceAll("madeira", `m${i}`)}</g>`;
}).join("");
fs.writeFileSync(path.join(pasta, "evolucao.svg"), enxuto(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 600"><style>${estilo}</style>${corpo}</svg>`));

// 2. Os defeitos, lado a lado.
const casos = [ficha(0.12, { chapeu: 1, cracha: 1 }), ficha(0.5, { disfarce: 1 }), ficha(0.7, { cabecas: 3 })];
const lado = casos.map((s, i) => `<svg x="${i * 660}" width="640" height="600" viewBox="0 0 640 600"><rect width="640" height="600" fill="${PAPEIS[s.nivel]}"/>${Bicho.cena(s, PAPEIS[s.nivel]).replaceAll("madeira", `d${i}`)}</svg>`).join("");
fs.writeFileSync(path.join(pasta, "defeitos.svg"), enxuto(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1960 600">${lado}</svg>`));

for (const f of fs.readdirSync(pasta)) console.log(f, Math.round(fs.statSync(path.join(pasta, f)).size / 1024) + " KB");
