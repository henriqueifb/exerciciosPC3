# Exercício Integrador III

## 1. Qual é a responsabilidade de cada camada?

A **apresentação** mostra os formulários, a tabela e os detalhes. No cadastro, por exemplo, o React lê a profissão digitada e mostra uma mensagem se ela for inválida.

A **navegação** liga a URL à tela que deve aparecer. A rota `/editar/pf/123` indica que o formulário deve procurar a pessoa física de identificador `123`.

O **domínio** define os objetos e suas regras. A classe `Pessoa` guarda o nome e o e-mail, enquanto `PF` e `PJ` herdam esses dados e acrescentam os documentos e atributos específicos.

A **persistência** fica a cargo dos DAOs. Eles leem e gravam os dados no `localStorage`, geram identificadores e atualizam ou removem o registro solicitado.

## 2. Por que usar toPlain e o que acontece depois de JSON.parse?

O `JSON.stringify` não inclui os campos privados declarados com `#`. Se eu serializar diretamente uma instância de PF deste projeto, o resultado será `{}`. O método `toPlain` chama os getters e monta um objeto comum com os valores, inclusive os dos telefones, do endereço e dos documentos.

Ao ler o JSON, `JSON.parse` recupera os valores, mas não recria a instância nem seus métodos. A tela de detalhes lê `p.profissao` diretamente. Para validar uma edição, o formulário cria uma nova instância de PF e usa `setProfissao` outra vez.

## 3. Como o mesmo formulário sabe se vai criar ou editar?

O componente `PessoaFormOO` usa `useParams()` para ler `tipo` e `id`. Em `/cadastrar`, o identificador está ausente. O formulário começa vazio e chama `dao.salvar(pessoa)`. Em `/editar/:tipo/:id`, o identificador está presente. O componente procura o registro no DAO do tipo informado, converte as datas para objetos do dayjs e preenche os campos com `form.setFieldsValue()`. Ao salvar, chama `dao.atualizar(id, pessoa)` e mantém o identificador original.

## 4. Qual é a diferença entre filter e find?

Se houver duas pessoas chamadas Ana, o filtro por “ana” deve exibir as duas. O método `filter()` devolve um novo array com todos os resultados, inclusive um array vazio se nenhum nome corresponder. Na tela de detalhes, só interessa a pessoa do ID da URL. O método `find()` para na primeira correspondência e devolve aquele objeto, ou `undefined` se não encontrar o registro.

## 5. Como um atributo novo percorre a aplicação?

Quando a pessoa digita “Arquiteta” no campo Profissão de `PFForm.jsx`, o Ant Design guarda o texto em `values.profissao`. Ao enviar o formulário, `onFinish` cria uma PF e chama `setProfissao`. Se o valor passar pela validação, a classe o guarda em `#profissao`.

O `PFDAOLocal` chama `getProfissao()` em `toPlain`. O DAO converte a lista em JSON e grava na chave `pessoasFisicas`. A listagem mostra a profissão em uma coluna. Ao abrir o registro, `VisualizaPessoa` busca a pessoa pelo ID e exibe a profissão em `Descriptions`. Na edição, o valor volta ao formulário.

Para a PJ, a data de abertura percorre o mesmo caminho. A diferença é que a tela usa dia, mês e ano, enquanto o objeto armazena uma string no formato AAAA-MM-DD. O formulário usa dayjs na conversão de ida e volta.

## 6. Para que serve o Outlet no MainLayout?

O `Outlet` indica onde o React Router deve montar o componente da rota filha. Ao passar de `/cadastrar` para `/listar`, por exemplo, ele troca o formulário pela lista dentro da área de conteúdo. O cabeçalho, o menu e o rodapé continuam no mesmo layout, sem recarregar a página inteira.
