# VoyFin | EA3

Interface em React para organizar viagens, montar o roteiro e dividir despesas. O projeto de Engenharia de Software 1 criado no Base44 orientou as funcionalidades e a identidade visual. Esta implementação usa a API do VoyFin.

## Execução

1. Inicie a API do repositório do backend na porta 3001.
2. Use Node.js 24 e execute `npm ci` e `npm run dev` nesta pasta.
3. Abra o endereço indicado pelo Vite. Na configuração local, o Vite encaminha as chamadas de /api ao backend.

Para gerar os arquivos da interface, use `npm run build`. Para a publicação separada, defina VITE_API_URL com a origem do backend sem o sufixo /api antes de compilar. Publique a pasta dist gerada e cadastre a origem pública da interface em FRONTEND_URL no servidor. Nenhuma credencial do banco deve estar no frontend.

## Onde estudar

- `src/App.jsx` controla a viagem aberta, a aba, os formulários e a integração com a API.
- `src/daos/ViagemDAO.js` concentra as solicitações HTTP em fetch.
- `src/components/Formulario.jsx` trata eventos, entradas, seleção de participantes e datas brasileiras com Ant Design.
- `src/pages` reúne os cartões de viagens, o resumo e as telas de consulta e edição.

A primeira visita cria uma cópia de uma viagem fictícia. O navegador mantém uma chave aleatória, o nome informado e a preferência de inicialização. As viagens ficam no servidor. Limpar os dados do site ou usar outro navegador perde o acesso à cópia anterior. Quem possui um convite pode entrar e ver os dados do grupo. Use dados fictícios.

## Recursos visuais

Ícones do Lucide, fonte Plus Jakarta Sans e fotos do Unsplash selecionadas a partir do protótipo original.

- [rio.jpg](https://images.unsplash.com/photo-1483729558449-99ef09a8c325)
- [praia.jpg](https://images.unsplash.com/photo-1519046904884-53103b34b206)
- [lago.jpg](https://images.unsplash.com/photo-1501785888041-af3ef285b470)
- [montanha.jpg](https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1)
- [balao.jpg](https://images.unsplash.com/photo-1530789253388-582c481c54b0)
- [cidade.jpg](https://images.unsplash.com/photo-1555881400-74d7acaacd8b)
- [japao.jpg](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e)
- [mar.jpg](https://images.unsplash.com/photo-1507525428034-b723cf961d3e)
