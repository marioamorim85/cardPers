// Declarar os dados de cada utilizador que vamos usar da API
export type Utilizador = {
  id: number;
  name: string;
  email: string;
  company: {
    name: string;
  }
}

const URL_API = "https://jsonplaceholder.typicode.com/users";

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