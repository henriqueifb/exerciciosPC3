# VoyFin | EA2

API em JavaScript para viagens em grupo. Uma viagem contém participantes, despesas, eventos e acertos. A API valida a relação entre eles e calcula os saldos a cada leitura.

## Execução local

Use o Node.js 24 com npm. Abra um terminal nesta pasta e execute, em ordem, `npm ci`, `npm test` e `npm run dev`. Confira http://127.0.0.1:3001/api/saude e deixe o processo aberto. Sem configuração adicional, a API usa SQLite em `dados/voyfin.sqlite`. Os testes usam uma base temporária.

Para usar MongoDB, copie `.env.example` para `.env`, preencha MONGODB_URI com a conexão incluindo o banco e reinicie o servidor. Mantenha esse arquivo privado. Para executar os testes no MongoDB, use MONGO_TESTE com uma base de testes exclusiva.

## Onde estudar

- `src/models/Viagem.js` define as classes, verifica datas e impede remover pessoas com despesas ou acertos vinculados.
- `src/services/balanco.js` distribui centavos inteiros, soma a parte de cada pessoa e sugere quem paga a quem.
- `src/api.js` seleciona a operação, valida o acesso e devolve os dados para o React.
- `src/app.js` recebe as solicitações HTTP com Express, configura CORS e seleciona o banco.
- `src/daos` implementa as mesmas operações para MongoDB com Mongoose e para SQLite. O servidor troca o objeto que realiza as consultas sem alterar as regras das viagens.
- `test/voyfin.test.js` contém exemplos completos de chamadas HTTP e respostas esperadas.

## API

| Caminho | Operações |
| --- | --- |
| /api/saude | GET verifica a conexão com o banco |
| /api/viagens | GET lista as viagens do navegador e POST cria uma |
| /api/viagens/:id | GET consulta, PUT edita e DELETE exclui |
| /api/viagens/:id/participantes | GET lista e POST adiciona |
| /api/viagens/:id/despesas | GET lista e POST adiciona |
| /api/viagens/:id/eventos | GET lista e POST adiciona |
| /api/viagens/:id/pagamentos | GET lista e POST registra um acerto |
| /api/convites | POST consulta o convite e confirma a entrada |
| /api/exemplo | POST cria ou recupera a viagem fictícia |

Acrescente o identificador do item ao caminho de participantes, despesas ou eventos para consultar, editar ou excluir com GET, PUT ou DELETE. Para corrigir um acerto, desfaça com DELETE e registre de novo.

O navegador gera 32 bytes aleatórios e envia a chave hexadecimal em X-Voyfin-Chave. A rota de saúde é pública. Para alterar uma viagem existente, o cliente envia a versão recebida em If-Match. O servidor devolve 409 se alguém salvou outra versão. Datas usam AAAA-MM-DD. R$ 120,00 são 12000 centavos.

## Hospedagem

A versão Express inclui a entrada `api/index.js` e as rotas de `vercel.json`. Configure MONGODB_URI no servidor em produção e informe em FRONTEND_URL a origem do frontend, incluindo https. No frontend, configure VITE_API_URL com a origem da API sem o sufixo /api. A demonstração publicada usa a mesma lógica de `src/api.js` com um Worker e D1, um banco SQLite remoto. Use dados fictícios. A chave do navegador é a única forma de recuperar o acesso local.
