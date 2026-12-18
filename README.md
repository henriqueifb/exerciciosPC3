# Exercício Integrador III

Programação de Computadores 3 · Henrique de Lima Mascarenhas Santos

O Diretório permite cadastrar, listar, consultar, editar e excluir pessoas físicas e jurídicas. A interface usa React, Vite, Ant Design e React Router. Os dados ficam no navegador que fez o cadastro.

[Respostas às seis questões teóricas](./Questoes_Teoricas.md)

## Como executar

Use o Node.js 22 ou 24 com o npm. No terminal, entre na pasta do exercício e execute os comandos abaixo.

```bash
npm ci
npm run dev
```

Abra o endereço mostrado pelo Vite. A página inicial redireciona para `/cadastrar`. Para compilar, execute `npm run build`. Para conferir a versão compilada, execute `npm run preview`.

## Organização

| Parte | Responsabilidade |
| --- | --- |
| [Classes](./src/objetos/pessoas) | Pessoa, PF, PJ, Endereco, Telefone, Titulo e IE com atributos privados e validações. |
| [Persistência](./src/objetos/dao) | Cada DAO especializa a conversão em objeto simples. A classe comum implementa as operações em localStorage. |
| [Formulários](./src/components/cadastrapessoa) | Cadastro e edição, busca no ViaCEP, lista de telefones e documentos. |
| [Consulta](./src/components/listapessoas/ListaPessoas.jsx) | Filtro, paginação, ações e coluna extra para cada tipo. |
| [Detalhes](./src/components/visualizapessoa/VisualizaPessoa.jsx) | Exibe os dados completos pelo tipo e ID. |
| [Navegação](./src/routes/AppRoutes.jsx) | Rotas aninhadas no [layout](./src/layout/MainLayout.jsx) com menu móvel. |

| Tipo | Chave no localStorage | Atributos integrados | Coluna extra |
| --- | --- | --- | --- |
| PF | pessoasFisicas | dataNascimento e profissao | Profissão |
| PJ | pessoasJuridicas | razaoSocial e dataAbertura | Data de abertura |

As datas aparecem como DD/MM/AAAA e são armazenadas como AAAA-MM-DD. A busca por CEP preenche a rua, o bairro, a cidade e a UF. A região é calculada a partir da UF. Se a consulta falhar, é possível preencher os campos manualmente.

## Testes

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

O primeiro comando verifica o domínio e os DAOs. Os dois seguintes preparam o navegador e executam os testes de interface. Por padrão, os testes de interface usam uma resposta de CEP fixa. Para consultar o ViaCEP real durante o teste de cadastro, defina a variável de ambiente `VIACEP_REAL` como `1` antes de executar `npm run test:e2e`. A aplicação em uso normal consulta o serviço real.

## Conferência manual

1. Cadastre duas pessoas físicas e duas empresas. Use somente dados fictícios. Para testar a busca, informe o CEP 01001-000. Adicione dois telefones por registro.
2. Confira no armazenamento local do navegador o ID de cada registro, os campos novos e os objetos de endereço, telefones e documentos. Recarregue a tela.
3. Em **Lista de pessoas**, alterne os tipos, filtre um nome e abra o ícone de visualização. A busca ignora maiúsculas e acentos.
4. Edite a profissão e a data de nascimento de uma pessoa. Em uma empresa, altere a razão social e a data de abertura. Verifique o resultado nos detalhes e a manutenção do ID.
5. Cancele uma exclusão e confirme que o registro continua na lista. Confirme a exclusão em seguida e verifique a remoção na chave correspondente.

A atividade valida a estrutura dos documentos e a repetição de CPF ou CNPJ dentro de cada lista. Não consulta registros oficiais. Limpar os dados do site apaga os cadastros locais.
