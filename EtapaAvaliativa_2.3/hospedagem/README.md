# Adaptador da demonstração pública

A demonstração usa um Worker e o banco D1. Os arquivos desta pasta são uma cópia dos auxiliares da implantação. As operações do backend estão em src/api.js e os cálculos em src/services/balanco.js, os mesmos usados pelo Express.

Para estudo local, a execução pela raiz do backend é suficiente. Os arquivos abaixo são úteis para entender como foi publicada a versão conjunta.

- scripts/worker.js recebe as requisições e entrega os arquivos do React e as respostas da API.
- scripts/build.js reúne os arquivos gerados pelo Vite no Worker.
- drizzle/0001_viagens.sql cria a tabela de viagens.
- scripts/verificar.js testa a compilação com uma implementação local da interface do D1.
- scripts/preview.js inicia a prévia conjunta.

Os auxiliares esperam a estrutura da compilação conjunta. Para reproduzi-la, em uma pasta de trabalho com as pastas backend e frontend lado a lado, copie desta pasta as pastas scripts e drizzle e o arquivo package.json para o mesmo nível de backend e frontend. Use o arquivo .openai/hosting.json do seu próprio projeto Sites com o vínculo d1 chamado DB. Os identificadores do projeto hospedado foram omitidos. Instale as dependências de cada pasta com npm ci, execute npm run build na pasta de trabalho e depois node scripts/verificar.js. Em um Worker separado, a migração SQL precisa ter sido aplicada no banco antes das requisições.

A publicação da API Express com MongoDB dispensa estes auxiliares.
