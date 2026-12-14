# Inteligência do Bloom

Este Worker é independente do aplicativo publicado pelo GitHub Pages. Ele recebe uma pergunta curta e devolve uma resposta em português. Nenhuma foto ou lista de produtos faz parte da solicitação.

## Publicação pela Cloudflare

1. Em **Workers & Pages**, escolha **Create application**, conecte o GitHub e selecione o repositório Bloom.
2. Use o nome **bloom-ia**, a branch **main** e o diretório raiz **ia**. Deixe o comando de build vazio e use `npx wrangler deploy` para a publicação. Não é necessário compilar o React.
3. Após a primeira publicação, em **Settings → Variables and Secrets**, adicione dois valores do tipo **Secret** no Worker de produção. Use `OPENAI_API_KEY` para a chave da API da OpenAI e `BLOOM_CODIGO` para um código longo, aleatório e exclusivo criado por você. Publique as alterações. Até a configuração estar completa, o teste não chama a OpenAI.
4. Copie o endereço HTTPS de produção em **Settings → Domains & Routes**. Na tela **Inteligência**, cole esse endereço e informe apenas o código do Bloom. Toque em **Testar**.
5. Para trocar de modelo, edite `OPENAI_MODEL` em `ia/wrangler.toml`. Nunca coloque os segredos nesse arquivo, nos arquivos do aplicativo ou em variáveis de build.

## Privacidade e teste

O endereço e o código ficam no armazenamento local do navegador ao testar. Use **Limpar configuração** para removê-los. Use um dispositivo de confiança. O código segue para o Worker via HTTPS. A chave da OpenAI permanece no Worker e só é usada para autenticar a chamada à API. A requisição usa `store: false`.

O único endpoint é `POST /teste`, com JSON no formato `{"pergunta":"Como organizar o armário?"}` e resposta `{"resposta":"..."}`. A pergunta deve ter de 1 a 300 caracteres. O cabeçalho `X-Bloom-Codigo` leva o código codificado por `encodeURIComponent`.

A origem permitida é `https://agathaandradeoffice-sketch.github.io`. A origem abrange todos os caminhos desse domínio. O código também é obrigatório porque a restrição de origem do navegador não autentica clientes externos.

Na raiz do repositório, use `node --test ia/worker.test.mjs` com Node 24. Os testes usam dados fictícios e não consomem créditos.
