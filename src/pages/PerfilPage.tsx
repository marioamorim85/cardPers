import { useNavigate } from "react-router-dom";
import Etiqueta from "../components/Etiqueta";
import Seccao from "../components/Seccao";
import { perfil } from "../data/perfil";
// import { projetos } from "../data/projetos";
import { type Projeto } from "../data/projetos";
import React, { useEffect, useState } from "react";
import { getUtilizadores, getProjetos, type Utilizador } from "../services/api";

type Filtro = `todos` | `concluidos` | `emCurso`;

// // Declarar os dados de cada utilizador que vamos usar da API
// type Utilizador = {
//   id: number;
//   name: string;
//   email: string;
//   company: {
//   name: string;
//   }
// }

// const URL_API = "https://jsonplaceholder.typicode.com/users";

function PerfilPage() {
  const navigate = useNavigate();

  const [filtro, setFiltro] = useState<Filtro>("todos");

  // Guarda a lista recebida da API
  const [dados, setDados] = useState<Utilizador[]>([]);

  // Começa a true porque vamos carregar os dados ao abrir a página
  const [aCarregar, setAcarregar] = useState(true);

  // Guarda uma mensafem caso o pedido falhe
  const [erro, setErro] = useState("");

  // A lista começa vazia e será preenchida pela API
  const [listaProjetos, setListaProjetos] = useState<Projeto[]>([]);
  const [aCarregarProjetos, setACarregarProjetos] = useState(true);
  const [erroProjetos, setErroProjetos] = useState("");
  const [pedidoProjeto, setPedidoProjeto] = useState(0);

  // Este efeito corre quando a página é apresentada
  useEffect(() => {
    // Muda o título da página
    document.title = `Perfil de ${perfil.nome}`;
    console.log("O efeito correu");
    console.log("O Filtro actual é", filtro);
  }, [filtro]); // array vazio que diz que o effeito corre apenas uma vez


  // Este efeito pede os utilizados quando a página é apresentada
  useEffect(() => {
    // Permite cancelar o pedido se sairmos da página
    const controlador = new AbortController();

    // Pede os dados da API
    async function pedirDados() {
      try {
          // Delega o pedido ao serviço e guarda os dados recebidos
          const utilizadores = await getUtilizadores(controlador.signal);
          setDados(utilizadores);

      } catch (falha) {
        // Não mostra erro se o pedido foi cancelado ao sair da página
        if (!controlador.signal.aborted)
          setErro(
            falha instanceof Error
              ? falha.message
              :"Não foi possível carregar os utilizadores"
        );
      } finally {
        // Terminar o carregamento, excepto se o pedido foi cancelado
        if (!controlador.signal.aborted) {
          setAcarregar(false)
        }
      }
    }

    pedirDados();

    // Cancela o pedido quando o componente é removido
    return () => controlador.abort();
  }, []);

  // Carregar os projetos ao abrir a página
  useEffect(() => {
    // Permite cancelar o pedido se sairmos da página
    const controlador = new AbortController();

    // Pede os dados da API
    async function pedirProjetos() {
      setACarregarProjetos(true);
      setErroProjetos("");
      try {
          // Delega o pedido ao serviço e guarda os dados recebidos
          const projetosRecebidos = await getProjetos(controlador.signal);
          setListaProjetos(projetosRecebidos);

      } catch (falha) {
        // Não mostra erro se o pedido foi cancelado ao sair da página
        if (!controlador.signal.aborted)
          setErroProjetos(
            falha instanceof Error
              ? falha.message
              :"Não foi possível carregar os projetos"
        );
      } finally {
        // Terminar o carregamento, excepto se o pedido foi cancelado
        if (!controlador.signal.aborted) {
          setACarregarProjetos(false)
        }
      }
    }

    pedirProjetos();

    // Cancela o pedido quando o componente é removido
    return () => controlador.abort();
  }, [pedidoProjeto]);
  

  // O estado da pesquisa, começa em string vazia
  // porque no início o utilizador ainda não escreveu nada

  const [pesquisa, setPesquisa] = useState("");
  // A lista deixa de ser o ficheiro e passa a ser o estado
  // const [listaProjetos, setListaProjetos] = useState<Projeto[]>(projetos);

  

  // Mensagem de sucesso
  const [mensagem, setMensagem] = useState("");

  // Um estado por campo do formulário
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [tecnologias, setTecnologias] = useState("");
  const [concluido, setConcluido] = useState(false);

  // Um único filter com as duas condições
  const projetosVisiveis = listaProjetos.filter((projeto) => {
    //confirmar se o projecto corresponde à categoria selecionada
    const passarFiltro = 
      filtro === "todos" ||
      (filtro === "concluidos" && projeto.concluido) ||
      (filtro === "emCurso" && !projeto.concluido);

    // Confirma se o nome contém a pesquisa, sem distingui maúsculas
    const passaPesquisa = projeto.nome.toLowerCase()
          .includes(pesquisa.toLowerCase())

    // O projecto precisa corresponder aos dois critérios
    return passarFiltro && passaPesquisa;
  });

  // Função para adicionar um novo projeto
  function adicionarProjeto(evento: React.FormEvent) {
    // Trava o comportamento do HTML, que era recarregar a página
    evento.preventDefault();

    // Campo obrigatório: sem nome não se cria nada
    if (nome.trim() === "") return;

    // ID novo: o maior que existe mais um
    const idNovo = Math.max(0, ...listaProjetos.map((p) => p.id)) + 1;
    
    // o input é um string. O Projecto quer um array
    const listaTecnologias = tecnologias
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t !== "");
    
    const projetoNovo: Projeto = {
      id: idNovo,
      nome: nome.trim(),
      descricao: descricao.trim(),
      tecnologias: listaTecnologias,
      concluido: concluido,
    }

    // Array novo com o que lá estava mais o novo
    // Nunca listaProjetos.push: muda o array no sitio
    // e o React não dá por nada
    setListaProjetos([...listaProjetos, projetoNovo]);

    // Limpar o formulário
    setNome("");
    setDescricao("");
    setTecnologias("");
    setConcluido(false);

    // Guarda a mensagem. Usa o nome antes de o estado ser limpo
    setMensagem(`Projeto "${projetoNovo.nome}" adicionado com sucesso`)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-slate-800">{perfil.nome}</h1>

        <p className="mt-2 text-lg text-slate-500">
          Desenvolvimento de Software · 2.º ano
        </p>

        {/* <div className="mt-8">

          <h2 className="text-xl font-bold text-slate-700">
            Sobre mim
          </h2>

          <p className="mt-3 leading-7 text-slate-600">
            Sou estudante de Desenvolvimento de Software e tenho
            interesse em desenvolvimento Web, React, Inteligência
            Artificial e experiência de utilizador.
          </p>

        </div> */}

        <div className="mt-8">
          <Seccao titulo="Sobre mim">
            <p className="mt-3 leading-7 text-slate-600">
              Sou estudante de Desenvolvimento de Software e tenho interesse em
              desenvolvimento Web, React, Inteligência Artificial e experiência
              de utilizador.
            </p>
          </Seccao>
        </div>

        <div className="mt-8">
          <Seccao titulo="Interesses">
            <div className="mt-4 flex gap-3">
              {perfil.interesses.map((interesse) => (
                <Etiqueta key={interesse} texto={interesse} />
              ))}
            </div>
          </Seccao>
        </div>

        <div className="mt-8">
          <Seccao titulo="Utilizadores da API">

            {/* Enquanto esperamos pela resposta */}
            {aCarregar && <p>A carregar utilizadores...</p>}

            {/* Se o pedido falhou, mostra a mensagem de erro */}
            {!aCarregar && erro !== "" && (
              <p role="alert" className="text-red-700">
                Erro: {erro}
              </p>
            )}

            {/* Se terminou sem erro, mostra a lista */}
            {!aCarregar && erro === "" && (
              <ul className="space-y-3">
                {dados.map((utilizador) => (
                  <li
                    key={utilizador.id}
                    className="rounded-lg border border-slate-200 p-3"
                  >
                    <p className="font-bold">{utilizador.name}</p>
                    <p>{utilizador.email}</p>
                    <p>Empresa: {utilizador.company.name}</p>
                  </li>
                ))}
              </ul>
            )}

          </Seccao>
        </div>

        <div className="mt-8">
          <Seccao titulo={`Projetos (${projetosVisiveis.length})`}>

            {/* O campo de pesquisa, por cima dos botões */}
            <input
                type="text"
                // value liga o ecrã ao estado: o estado manda no que se vê
                value={pesquisa}
                // onChange liga o ecrâ de valta ao estado:
                // a cada tecla, evento.target.value traz o texto completo na caixa
                onChange={(evento)=> setPesquisa(evento.target.value)}
                placeholder="Pesquisar projecto..."
                className="mb-4 w-full rounded-lg border border-slate-300 px-4
                            py-2 text-slate-700 placeholder:text-slate-400
                            focus:border-slate-500 focus:outline-none" 
            />

            {/* onSubmit no form, nao onClick no botão */}

            <form 
              onSubmit = {adicionarProjeto}
              className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <h3 className="mb-3 font-bold text-slate-700">Novo projecto</h3>

              <input 
                type="text"
                value={nome}
                onChange={(evento) => {
                  setNome(evento.target.value);
                  setMensagem("");
                }} 
                placeholder="Nome do projeto"
                className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              />

              <input 
                type="text"
                value={descricao}
                onChange={(evento) => setDescricao(evento.target.value)} 
                placeholder="Descrição"
                className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              />

              <input 
                type="text"
                value={tecnologias}
                onChange={(evento) => setTecnologias(evento.target.value)} 
                placeholder="Tecnologias, seraradas por vírgula"
                className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              />

              <label className="mb-3 flex items-center gap-2 text-slate-700">
                <input 
                  type="checkbox" 
                  checked={concluido}
                  onChange={(evento) => setConcluido(evento.target.checked)}
                  className="h-4 w-4"
                />
                Já está concluído
              </label>

              {/* Só aparece quando a mensagem não está vazia */}
              {mensagem !== "" &&
                <p role="status" className="mb-3 rounded-lg bg-green-100
                px-3 py-2 text-green-800">
                  {mensagem}
                </p>
              }

              <button
                type="submit"
                disabled={nome.trim() === ""}
                className="rounded-lg bg-slate-700 px-5 py-2 font-semibold text-white
                          hover:bg-slate-800 disabled:cursor-not-allowed:opacity-40" 
              >
                Adicionar
              </button>
            </form>


            <div className="mb-4 flex flex-wrap gap-2">
              <button
                onClick={() => setFiltro("todos")}
                aria-pressed={filtro === "todos"}
                className={`rounded-lg px-4 py-2 font-semibold ${
                  filtro === "todos"
                    ? "bg-slate-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Todos
              </button>

              <button
                onClick={() => setFiltro("concluidos")}
                aria-pressed={filtro === "concluidos"}
                className={`rounded-lg px-4 py-2 font-semibold ${
                  filtro === "concluidos"
                    ? "bg-slate-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Concluídos
              </button>

              <button
                onClick={() => setFiltro("emCurso")}
                aria-pressed={filtro === "emCurso"}
                className={`rounded-lg px-4 py-2 font-semibold ${
                  filtro === "emCurso"
                    ? "bg-slate-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Em curso
              </button>
            </div>

            {/* Incrementar o contador faz o efeito pedir os projetos novamete */}
            <button
              type = "button"
              onClick={() => setPedidoProjeto((atual) => atual + 1)}
              disabled={aCarregarProjetos}
            >
              {aCarregarProjetos ? "A carregar projetos..." : "Recarregar projetos"}
            </button>

            {/* Mostra carregamento, erro ou a lista de projetos */}
            {aCarregarProjetos ? (
              <p role="status">A carregar projetos...</p>
            ) : erroProjetos !== "" ? (
              <p role="status">Erro: {erroProjetos} </p>
            ) : (

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {projetosVisiveis.length > 0 ? (
                projetosVisiveis.map((projeto) => (
                  <article
                    key={projeto.id}
                    className="flex flex-col rounded-xl border border-slate-200 p-4"
                  >
                    <h3 className="font-bold text-slate-800">{projeto.nome}</h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {projeto.descricao}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-2 pt-3">
                      {projeto.tecnologias.map((tecnologia) => (
                        <Etiqueta key={tecnologia} texto={tecnologia} />
                      ))}

                      {projeto.concluido ? (
                        <Etiqueta texto="Concluído" destaque />
                      ) : (
                        <Etiqueta texto="Em curso" emCurso/>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <p className="text-slate-600 sm:col-span-2">
                  Não há projetos para este filtro.
                </p>
              )}
            </div>
            )}
          </Seccao>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="mt-8 rounded-lg bg-slate-700 px-5 py-3 font-semibold text-white hover:bg-slate-800"
        >
          ← Voltar
        </button>
      </div>
    </main>
  );
}

export default PerfilPage;
