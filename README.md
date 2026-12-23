# Monstro da Senha

**Toda senha tem um bicho morando dentro.** Este site mostra se o da sua é uma minhoca sem dente ou um dragão que cospe fogo, em xilogravura de cordel, e sem nunca pedir a sua senha.

**[Abrir o Monstro da Senha](https://jnetosantana.github.io/monstro-da-senha/)**

<p align="center"><img src="docs/evolucao.svg" width="480" alt="Animação em xilogravura: uma minhoca vira lagartixa, calango, jacaré e, por fim, um dragão que cospe fogo"></p>

## Por que o site não pede a senha

Porque ninguém deveria digitar a senha de verdade em um site qualquer, nem neste. Então a brincadeira funciona de três jeitos:

- **Quiz:** você só descreve a senha (de onde saiu, o tamanho, se tem nome ou data, onde repete) e o monstro nasce dos defeitos dela.
- **Laboratório:** você inventa uma senha de brincadeira e vê o bicho mudar a cada letra.
- **Dragão:** o site sorteia seis palavras e entrega uma senha forte e fácil de decorar.

## Cada defeito vira um acessório

<p align="center"><img src="docs/defeitos.svg" alt="Três gravuras: uma minhoca de chapéu de festa e crachá, um calango de óculos com bigode falso e um jacaré de três cabeças com um coração só"></p>

| Na senha | No monstro |
| --- | --- |
| Nome de gente, de bicho ou de time | Crachá no pescoço |
| Ano ou data | Chapéu de festa |
| Trocar `a` por `@`, `e` por `3` | Óculos com bigode falso |
| Pedaço das listas de senhas mais usadas | Moscas em volta |
| Mesma letra repetida | Olho girando |
| Mesma senha em vários lugares | Várias cabeças e um coração só |

## Como funciona

- **Sem servidor e sem bibliotecas.** É HTML, CSS e JavaScript puro. Baixe e abra o `index.html`.
- **Nada sai do aparelho.** O código não salva nem envia o que você digita, e a página leva uma política de segurança (CSP com `connect-src 'none'`) que faz o navegador recusar conexões para fora. Isso ajuda, mas não substitui a regra de não digitar a senha real.
- **A força vem de um atacante esperto, não do tamanho.** O [`js/forca.js`](js/forca.js) procura nomes, times, datas, sequências, teclado e trocas de letra, dá um preço a cada pedaço e fica com o caminho mais barato. Por isso `flamengo2024` cai na hora.
- **O sorteio é justo.** Usa `crypto.getRandomValues` e descarta os números que favoreceriam algumas palavras. São 1.632 palavras: seis delas dão cerca de 64 bits.
- **Os monstros são desenhados por código.** O [`js/bicho.js`](js/bicho.js) tem um corpo só, que cresce sem parar de minhoca a dragão. O alfabeto do título também foi desenhado letra por letra, em [`js/letras.js`](js/letras.js).

O tempo para quebrar é uma estimativa. Ele supõe 10 bilhões de tentativas por segundo contra um site que guardava mal as senhas, e 10 mil por segundo contra um site cuidadoso.

## Rodar os testes

Precisa do Node.js 22 ou mais novo, só para os testes e para gerar as imagens deste README.

```
node --test
node ferramentas/gerar-imagens.js
```
