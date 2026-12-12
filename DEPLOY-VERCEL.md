# Deploy Vercel — Melificação

## Configuração

- Repositório: `guilhermemichael/Melificacao`
- Branch de produção: `main`
- Framework Preset: **Other** (HTML/CSS/JavaScript estático)
- Root Directory: `.`
- Install Command: vazio (sem dependências)
- Build Command: `node scripts/build-vercel.mjs`
- Output Directory: `public`
- Environment Variables: nenhuma
- Funções, banco de dados e FFmpeg em produção: não necessários.

O `vercel.json` define as opções e o script copia exclusivamente os arquivos usados pelo site para `public/`. As oito unidades e seus 180 quadros cada são validados antes do build. As imagens alternativas, documentação e scripts de edição continuam íntegros no GitHub, mas não são publicados como assets web.

## Publicação pela integração Git (recomendada)

1. No painel Vercel, escolha Add New > Project e importe o repositório.
2. Confirme a branch de produção main e as configurações acima (o vercel.json já as declara).
3. Faça Deploy. Verifique a URL gerada e as rotas das oito unidades.

Evite enviar a pasta completa pelo CLI em um plano Hobby: o limite de upload de fonte via CLI é 100 MB. A integração Git é a opção adequada para este projeto de mídia grande.

## Teste local

```sh
node scripts/build-vercel.mjs
python -m http.server 8000 --directory public
```

Abra a página local em http://localhost:8000.

## Checklist pós-deploy

- Página inicial em `/` e movimento de rolagem bidirecional.
- `/units/videomel01/index.html` até `/units/videomel08/index.html`.
- Quadros JPG retornando HTTP 200.
- Os dois masters MP4, os oito vídeos e os oito ZIPs acessíveis.
- Layout sem cortes no celular.
- Controle de progresso e navegação por capítulo.
- Cache das mídias, respostas parciais HTTP para MP4 e ausência de erros no navegador.

A versão vertical é uma adaptação com margens pretas, não uma produção vertical nativa. O projeto preserva os materiais originais e não depende de APIs externas para executar a animação.

Documentação oficial: https://vercel.com/docs/project-configuration/vercel-json e https://vercel.com/docs/builds/configure-a-build.
