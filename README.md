# MELIFICAÇÃO — A Arquitetura Líquida do Mel

Uma experiência visual interativa de rolagem que apresenta a jornada do néctar até o mel maduro por meio de vistas explodidas, mudanças de escala e um ciclo visual reversível. Estética científica publicitária: preto absoluto, cedro e dourado-âmbar.

## Executar

```bash
python -m http.server 8000
```

Abra http://localhost:8000. A página principal integra as oito unidades usando uma única timeline de 1.433 quadros (180 + 7 × 179), com carregamento sob demanda, limite de cache, navegação por capítulos, controle manual e suporte a movimento reduzido. A adaptação responsiva preserva o enquadramento horizontal sem cortar os objetos. Cada unidade continua disponível separadamente, com HTML e sequência de quadros originais.

## Cadeia de produção (Google Flow)

| Unidade | Keyframes | Transição |
|---|---|---|
| 01 | KF1 → KF2 | Abelha em vista explodida; destaque para o papo do mel |
| 02 | KF2 → KF3 | Mergulho no néctar e revelação da colmeia |
| 03 | KF3 → KF4 | Desmontagem arquitetônica da colmeia Langstroth |
| 04 | KF4 → KF5 | Alvéolos, maturação e operculação |
| 05 | KF5 → KF6 | Mergulho no mel e isolamento da gota |
| 06 | KF6 → KF7 | Constelação molecular artística |
| 07 | KF7 → KF8 | Reagrupamento líquido na colher de cedro |
| 08 | KF8 → KF1 | Retorno óptico à abelha; ciclo infinito |
| Opcional | KF8 → KF9 | Flor de néctar (imagem disponível; clipe não fornecido) |

### Três atos

1. **Anatomia:** coleta e transporte no papo do mel e ação da invertase.
2. **Arquitetura:** transferência do néctar, depósito nos alvéolos, ventilação, redução da umidade e operculação.
3. **Composição:** representação artística dos açúcares dissolvidos, água, pólen e enzimas; fechamento na colher.

O roteiro usa cerca de 80% de açúcares e 17–18% de água como referência ilustrativa, não como medição universal. Cristais, órbitas luminosas e proporções visuais são metáforas gráficas, não modelos moleculares em escala.

## Acervo preservado

- `assets/keyframes/desktop-16x9/`: 8 PNGs originais + KF9 opcional.
- `assets/clips-flow/desktop-16x9/`: 8 MP4 originais, 1920×1080, 24 FPS, 10 segundos cada.
- `assets/archives/`: todos os 8 ZIPs originais, sem alterações.
- `units/videomel01/` a `units/videomel08/`: exportações HTML independentes, intactas, incluindo os 1.440 JPEGs.
- `assets/alternatives/`: todas as 12 imagens geradas durante a exploração criativa, incluindo versões alternativas.
- `assets/manifest.json`: inventário SHA-256 dos 24 arquivos originais do pacote.
- `dist/`: versões condensadas, desktop e mobile adaptada.

## Direção técnica

| Propriedade | Master |
|---|---|
| Duração alvo | 15 s |
| Desktop | 1920×1080, 16:9 |
| Mobile adaptado | 1080×1920, 9:16, padding preto sem corte |
| FPS | 60, reamostrado a partir dos clipes nativos a 24 FPS |
| Codec | H.264 High, yuv420p, CRF 20 |
| GOP | 15, sem inserções por mudança de cena |
| Fast start | Sim |
| Áudio | Removido |
| Transições | Sequência original, sem novos cortes criativos |

A montagem é reproduzível com Python 3 e FFmpeg:

```bash
python scripts/build-video.py
```

O script remove um frame inicial dos clipes 02–08, acelera a cadeia e aplica uma desaceleração suave nos clipes 01, 03 e 06. O master mobile preserva os elementos completos; não substitui a futura produção vertical nativa. Os originais nunca são alterados.

## Direção de arte

Fundo #000000; luz de recorte âmbar dourada; subsurface scattering; óptica 100mm f/2.8 para macro e 85mm f/4 para a colmeia; centralização com espaços negativos para tipografia. Sem texto embutido, sem marca d'água adicionada, sem áudio na experiência scroll.

Ver [prompts de produção](prompts/production.md).

## Roadmap

- [x] Briefing, roteiro e style lock
- [x] Keyframes desktop e oito clipes Flow
- [x] Preservação das oito experiências originais
- [x] Timeline web integrada e masters condensados
- [ ] Produção nativa dos keyframes e clipes verticais
- [ ] Renderização Flow alternativa KF8 → KF9
- [ ] Publicação em hospedagem escolhida pelo proprietário

### Sound design opcional (vídeo linear)

Abelha: zumbido desacelerado e cliques sutis. Colmeia: deslize de madeira e fluxo de vento. Microscópico: subgrave líquido e tilintares cristalinos. A versão de rolagem permanece muda.


> **Estado da publicação:** documentação inicial. O acervo completo de mídia e a experiência integrada estão preservados no commit local `dbc6b3d9dd1eb92716ba129f648ec57e3c9570b0`, aguardando transferência ao repositório.
