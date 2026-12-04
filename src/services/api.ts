import type { Projeto } from "../data/projetos"

// Declarar os dados de cada utilizador que vamos usar da API
export type Utilizador = {
  id: number;
  name: string;
  email: string;
  company: {
    name: string;
  }
}

// Só precisamos destes campos da resposta da API

type TarefaApi = {
    id: number;
    title: string;
    completed: boolean;
};

// Api de users
const URL_API = "https://jsonplaceholder.typicode.com/users";

// Api de projectos
const URL_PROJETOS = "https://jsonplaceholder.typicode.com/todos?_limit=10";

// O serviço trata da comunicação com a Api, mas nao do estado React
export async function getUtilizadores(
    signal: AbortSignal,
): Promise<Utilizador[]> {
    const resposta = await fetch(URL_API, {signal})

    // O fetch não lança erro automaticamente para respostas 404 ou 500
    if (!resposta.ok) {
        throw new Error(`Erro no pedido: ${resposta.status}`)
    }

    const utilizadores: Utilizador[] = await resposta.json()
    return utilizadores
}

// Vai à API buscar e converter as taregas para o tipo Projeto da aplicação
export async function getProjetos(
    signal: AbortSignal,
): Promise<Projeto[]> {
    const resposta = await fetch(URL_PROJETOS, {signal})

    // O fetch não lança erro automaticamente para respostas 404 ou 500
    if (!resposta.ok) {
        throw new Error(`Erro no pedido: ${resposta.status}`)
    }

    const tarefas: TarefaApi[] = await resposta.json()
    return tarefas.map((tarefa) => ({
        id: tarefa.id,
        nome: tarefa.title,
        descricao: "Tarefa importada da API JSONPlaceholder",
        tecnologias: ["API", "JSONPlaceholder"],
        concluido: tarefa.completed,
    }))
}