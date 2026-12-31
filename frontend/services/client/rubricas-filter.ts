export type Registro = {
  matricula: string;
  nome: string;
  ccusto: string;
  assinado: string;
  checked: number;
  checked_by: string
};

export type RubricaFilters = {
  matricula: string;
  nome: string;
  assinado: "todos" | "sim" | "nao";
};

export class RubricaFilterService {
  private static normalize(value: unknown): string {
    return String(value ?? "").trim();
  }

  static filtrar(registros: Registro[], filtros: RubricaFilters): Registro[] {
    return registros.filter((item) => {
      const matchMatricula =
        filtros.matricula === "" ||
        this.normalize(item.matricula).includes(
          this.normalize(filtros.matricula),
        );

      const matchNome =
        filtros.nome === "" ||
        item.nome.toLowerCase().includes(filtros.nome.toLowerCase());

      const matchAssinado =
        filtros.assinado === "todos" ||
        (filtros.assinado === "sim" && item.assinado) ||
        (filtros.assinado === "nao" && !item.assinado);

      return matchMatricula && matchNome && matchAssinado;
    });
  }
}
