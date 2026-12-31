import { validarDocumento } from "@/services/public/validar-documento";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{
    uuid: string;
  }>;
}

export default async function ValidarDocumentoPage({ params }: PageProps) {
  const { uuid } = await params;

  let documento;

  try {
    documento = await validarDocumento(uuid);
  } catch {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-6 py-5">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              Assinatura Eletrônica
            </h1>

            <p className="text-sm text-slate-500">
              Validação de autenticidade de documentos
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <div className="rounded-xl bg-white p-6 shadow">
          <div className="flex items-center gap-3">
            <div
              className="
              flex h-10 w-10
              items-center justify-center
              rounded-full
              bg-green-100
              text-green-600
            "
            >
              ✓
            </div>

            <div>
              <h1 className="text-xl font-semibold">Documento válido</h1>

              <p className="text-sm text-gray-500">
                Assinatura autenticada com sucesso
              </p>
            </div>
          </div>
        </div>

        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 font-semibold">Documento</h2>

          <div className="space-y-2 text-sm">
            <p>
              <b>Título:</b> {documento.documento.titulo}
            </p>

            <p>
              <b>Tipo:</b> {documento.documento.tipo}
            </p>

            <div className="mt-2 rounded-md bg-slate-100 p-3 font-mono text-xs break-all">
              <b>Hash do documento (SHA-256):</b>{" "}
              {documento.documento.hash_documento}
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 font-semibold">Assinatura</h2>

          <div className="space-y-2 text-sm">
            <p>
              <b>Matrícula:</b> {documento.assinatura.matricula}
            </p>

            <p>
              <b>Assinado em:</b> {documento.assinatura.assinado_em}
            </p>

            <div className="mt-2 rounded-md bg-slate-100 p-3 font-mono text-xs break-all">
              <b>Hash do documento assinado (SHA-256):</b>{" "}
              {documento.documento.hash_assinado}
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 font-semibold">Termo aceito</h2>

          <div className="mb-6 space-y-2 text-sm">
            <p>
              <b>Título:</b> {documento.termo.titulo}
            </p>

            <p>
              <b>Versão:</b> {documento.termo.versao}
            </p>

            <p>
              <b>Aceito em:</b> {documento.termo.aceito_em}
            </p>

            <div className="mt-2 rounded-md bg-slate-100 p-3 font-mono text-xs break-all">
              <b>Hash do termo (SHA-256):</b> {documento.termo.hash}
            </div>
          </div>

          <article
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{
              __html: documento.termo.conteudo,
            }}
          />
        </section>

        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 font-semibold">Evidências da assinatura</h2>

          <div className="space-y-2 text-sm">
            <p>
              <b>IP:</b> {documento.evidencias.ip}
            </p>

            <p>
              <b>Navegador:</b>{" "}
              {[
                documento.evidencias.dispositivo.navegador,
                documento.evidencias.dispositivo.navegador_versao,
              ]
                .filter(Boolean)
                .join(" ")}
            </p>

            <p>
              <b>Sistema operacional:</b>{" "}
              {[
                documento.evidencias.dispositivo.sistema_operacional,
                documento.evidencias.dispositivo.sistema_operacional_versao,
              ]
                .filter(Boolean)
                .join(" ")}
            </p>

            <p>
              <b>Dispositivo:</b>{" "}
              {[
                documento.evidencias.dispositivo.tipo,
                documento.evidencias.dispositivo.fabricante,
                documento.evidencias.dispositivo.modelo,
              ]
                .filter(Boolean)
                .join(" - ")}
            </p>

            <p>
              <b>Idioma:</b> {documento.evidencias.dispositivo.idioma}
            </p>

            <p>
              <b>Timezone:</b> {documento.evidencias.dispositivo.timezone}
            </p>

            <p>
              <b>Resolução:</b> {documento.evidencias.dispositivo.resolucao}
            </p>

            <p className="break-all">
              <b>User-Agent:</b> {documento.evidencias.dispositivo.user_agent}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
