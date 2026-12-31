"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Eye } from "lucide-react";
import { toast } from "sonner";

type FormState = Record<string, string | string[]>;

type RespostaItem = {
  campo_id: number;
  valor_texto?: string;
  valor_opcao?: string | string[];
};

export default function PreencherClient({ data, id, matricula }: any) {
  const [form, setForm] = useState<FormState>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initialForm: Record<string, any> = {};
    data.campos.forEach((campo: any) => {
      // CHECKBOX (precisa virar array)
      if (campo.type === "checkbox") {
        if (campo.value) {
          initialForm[campo.name] = Array.isArray(campo.value)
            ? campo.value
            : [campo.value];
        }
      } else {
        // TEXT e RADIO
        if (campo.value !== undefined && campo.value !== null) {
          initialForm[campo.name] = campo.value;
        }
      }
    });

    setForm(initialForm);
  }, [data]);

  function handleChange(name: any, value: any) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleCheckbox(name: string, value: string) {
    setForm((prev) => {
      const current = Array.isArray(prev[name]) ? prev[name] : [];

      if (current.includes(value)) {
        return {
          ...prev,
          [name]: current.filter((v) => v !== value),
        };
      }

      return {
        ...prev,
        [name]: [...current, value],
      };
    });
  }

  async function handleSubmit(e: any) {
    e.preventDefault();

    if (loading) return; // evita double click

    setLoading(true);

    const respostas: RespostaItem[] = [];

    data.campos.forEach((campo: any) => {
      const value = form[campo.name];

      if (campo.type === "text") {
        respostas.push({
          campo_id: campo.campo_id,
          valor_texto: typeof value === "string" ? value : "",
        });
      } else if (campo.type === "radio") {
        respostas.push({
          campo_id: campo.campo_id,
          valor_opcao: typeof value === "string" ? value : "",
        });
      } else if (campo.type === "checkbox") {
        respostas.push({
          campo_id: campo.campo_id,
          valor_opcao: Array.isArray(value) ? value.join(",") : "",
        });
      }
    });

    try {
      const response = await fetch(
        `/api/documentos/${id}/respostas`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ respostas }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.message || "Erro ao salvar");
        return;
      }

      toast.success("Salvo com sucesso");

      // 👉 opção 1: resetar formulário
      // setForm({});

      // 👉 opção 2: redirecionar
      // window.location.href = "/";
    } catch (error) {
      console.error(error);
      toast.error("Erro na requisição");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 md:p-6 flex flex-col gap-4 md:gap-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <h1 className="text-lg md:text-xl font-semibold text-gray-800">
          {data.documento.titulo}
        </h1>

        <a
          href={`https://documentos.api.painel-telecom.com/public/api/assinatura-documentos/documentos/${id}/preview/${matricula}`}
          className="flex items-center justify-center gap-2 w-full md:w-auto p-3 text-sm md:text-base shadow-sm text-white rounded-xl bg-blue-600 active:scale-95 transition"
        >
          <Eye size={18} />
          Visualizar Prévia
        </a>
      </div>

      {/* FORM CARD */}
      <Card className="rounded-2xl shadow-sm border border-gray-200">
        <CardContent className="pt-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {data.campos.map((campo: any) => (
              <div key={campo.name} className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  {campo.label}
                </label>

                {/* TEXT */}
                {(campo.type === "text" || campo.type === "input") && (
                  <input
                    type="text"
                    value={form[campo.name] || ""}
                    readOnly={campo.preenchimento == "AUTO"}
                    onChange={(e: any) =>
                      handleChange(campo.name, e.target.value)
                    }
                    className="border p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                )}

                {/* RADIO (botão estilo pill) */}
                {campo.type === "radio" && (
                  <div className="flex flex-wrap gap-2">
                    {campo.options.map((opt: any) => {
                      const selected = form[campo.name] === opt.value;

                      return (
                        <button
                          type="button"
                          key={opt.value}
                          onClick={() => handleChange(campo.name, opt.value)}
                          className={`px-4 py-2 rounded-xl text-sm border transition
                        ${
                          selected
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700 border-gray-300"
                        }
                      `}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* CHECKBOX (multi seleção estilo botão) */}
                {campo.type === "checkbox" && (
                  <div className="flex flex-wrap gap-2">
                    {campo.options.map((opt: any) => {
                      const selected = (form[campo.name] || []).includes(
                        opt.value,
                      );

                      return (
                        <button
                          type="button"
                          key={opt.value}
                          onClick={() => handleCheckbox(campo.name, opt.value)}
                          className={`px-4 py-2 rounded-xl text-sm border transition
                        ${
                          selected
                            ? "bg-green-600 text-white border-green-600"
                            : "bg-white text-gray-700 border-gray-300"
                        }
                      `}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className={`p-4 rounded-xl text-sm md:text-base transition
                    ${
                      loading
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-green-600 active:scale-95"
                    }
                    text-white
                `}
            >
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
