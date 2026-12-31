import { queryAlterdata } from "@/lib/db/alterdata";

const MAPA_CAMPOS: Record<string, string> = {
  nmfuncionario: "func.nmfuncionario",
  nrcpf: "func.nrcpf",
  nrctps: "func.nrctps",
  nrseriectps: "func.nrseriectps",
  cdufctps: "func.cdufctps",
  nmbairro: "func.nmbairro",
  nmcidade: "func.nmcidade",
  nmendereco: "func.nmendereco",
  nmcomplemento: "func.nmcomplemento",
  vlsalariobase: "func.vlsalariobase",
  cdchamada: "func.cdchamada",
  nrfolhalivroficharegistro: "func.nrfolhalivroficharegistro",
  dtvctoexperiencia: "func.dtvctoexperiencia",
  dtprorrogacaoexperiencia: "func.dtprorrogacaoexperiencia",
  nrenderecofunc: "func.nrendereco",
  dtadmissaodmy: "to_char(func.dtadmissao, 'DD/MM/YYYY')",
  dtadmissaomy: "to_char(func.dtadmissao, 'MM/YYYY')",
  nridentidade: "func.nridentidade",
  nmorgaoexpedidor: "func.nmorgaoexpedidor",
  dtexpedicao: "to_char(func.dtexpedicao, 'DD/MM/YYYY')",
  idfuncionario: "func.idfuncionario",
  tpestadocivil: "func.tpestadocivil",
  nrtituloeleitor: "func.nrtituloeleitor",
  nrzonaeleitoral: "func.nrzonaeleitoral",
  nmmae: "func.nmmae",
  nmpai: "func.nmpai",
  dtpisdmy: "to_char(func.dtpis, 'DD/MM/YYYY')",
  nrpispasep: "func.nrpispasep",
  nmmunnascimento: "func.nmmunnascimento",
  dtnascimentodmy: "to_char(func.dtnascimento, 'DD/MM/YYYY')",
  tpinstrucao: "func.tpinstrucao",
  nrcep: "func.nrcep",
  nrcarteirahabilitacao: "func.nrcarteirahabilitacao",
  nrcertificadoreservista: "func.nrcertificadoreservista",
  matricula_esocial: "func.matricula_esocial",
  tpformapgto: "func.tpformapgto",
  nmempresa: "empresa.nmempresa",
  dsendereco: "empresa.dsendereco",
  cdcnae: "empresa.cdcnae",
  dsatividade: "empresa.dsatividade",
  nrcgc: "empresa.nrcgc",
  idempresa: "empresa.cdempresa",
  nrenderecoemp: "empresa.nrendereco",
  nmestadoemp: "empresa.nmestado",
  nmcidadeemp: "empresa.nmcidade",
  nmbairroemp: "empresa.nmbairro",
  nmfuncao: "funcoes.nmfuncao",
  nrcbonovo: "funcoes.nrcbonovo",
  dsdescansosemanal: "horario.dshorario",
  dsdiastrabalho: "horario.dsdiastrabalho",
  hrentrada: "to_char(horario.hrentrada::time, 'HH24:MI')",
  hrsaidaalmoco: "to_char(horario.hrsaidaalmoco::time, 'HH24:MI')",
  hrvoltaalmoco: "to_char(horario.hrvoltaalmoco::time, 'HH24:MI')",
  hrsaida: "to_char(horario.hrsaida::time, 'HH24:MI')",
};

const MAPA_GRAU_INSTRUCAO: Record<number, string> = {
  1: "Analfabeto, inclusive o que, embora tenha recebido instrução, não se alfabetizou.",
  2: "Até o 5º ano incompleto do ensino fundamental (antiga 4ª série) que se tenha alfabetizado sem ter frequentado escola regular.",
  3: "5º ano completo do ensino fundamental.",
  4: "Do 6º ao 9º ano do ensino fundamental incompleto (antiga 5ª à 8ª série).",
  5: "Ensino fundamental completo.",
  6: "Ensino médio incompleto.",
  7: "Ensino médio completo.",
  8: "Educação superior incompleta.",
  9: "Educação superior completa.",
  10: "Pós Graduação/Especialização.",
  11: "Mestrado.",
  12: "Doutorado.",
  13: "Pós Doutorado.",
};

const MAPA_ESTADOS: Record<string, string> = {
  AC: "Acre", AL: "Alagoas", AP: "Amapá", AM: "Amazonas", BA: "Bahia",
  CE: "Ceará", DF: "Distrito Federal", ES: "Espírito Santo", GO: "Goiás",
  MA: "Maranhão", MT: "Mato Grosso", MS: "Mato Grosso do Sul", MG: "Minas Gerais",
  PA: "Pará", PB: "Paraíba", PR: "Paraná", PE: "Pernambuco", PI: "Piauí",
  RJ: "Rio de Janeiro", RN: "Rio Grande do Norte", RS: "Rio Grande do Sul",
  RO: "Rondônia", RR: "Roraima", SC: "Santa Catarina", SP: "São Paulo",
  SE: "Sergipe", TO: "Tocantins",
};

function valorPorExtenso(valor: number): string {
  const inteiro = Math.floor(valor);
  const centavos = Math.round((valor - inteiro) * 100);
  let texto = `${inteiro} reais`;
  if (centavos > 0) texto += ` e ${centavos} centavos`;
  return texto.toUpperCase();
}

function buildSelectList(campos: string[]): string[] {
  const selectList: string[] = [];
  for (const campo of campos) {
    const origem = MAPA_CAMPOS[campo];
    if (!origem) continue;
    if (campo === "tpestadocivil") {
      selectList.push(`CASE
        WHEN func.tpestadocivil = 'S' THEN 'Solteiro'
        WHEN func.tpestadocivil = 'C' THEN 'Casado'
        WHEN func.tpestadocivil = 'D' THEN 'Divorciado'
        WHEN func.tpestadocivil = 'V' THEN 'Viúvo'
        WHEN func.tpestadocivil = 'P' THEN 'Separado'
        WHEN func.tpestadocivil = 'U' THEN 'União Estável'
        WHEN func.tpestadocivil = 'O' THEN 'Outros'
      END as tpestadocivil`);
    } else if (origem.includes("(") || origem.includes("to_char")) {
      selectList.push(`${origem} as ${campo}`);
    } else if (origem.startsWith("func.")) {
      selectList.push(`${origem} as ${campo}`);
    } else if (origem.startsWith("funcoes.")) {
      selectList.push(`${origem} as ${campo}`);
    } else if (origem.startsWith("horario.")) {
      selectList.push(`${origem} as ${campo}`);
    }
  }
  if (!campos.includes("cdchamada")) selectList.push("func.cdchamada as cdchamada");
  if (!campos.includes("idfuncionario")) selectList.push("func.idfuncionario as idfuncionario");
  if (campos.includes("vlsalariobase")) {
    selectList.push("func.vlsalariobase as vlsalariobase_num");
    selectList.push("TO_CHAR(func.vlsalariobase, 'FM999G999G999D00') as vlsalariobase");
  }
  return selectList;
}

export async function getAlterdataInfo(
  cpf: string,
  campos: string[] | null = null
): Promise<Record<string, unknown> | null> {
  const camposRequeridos = campos ?? Object.keys(MAPA_CAMPOS);
  const filtered = camposRequeridos.filter((c) => MAPA_CAMPOS[c] || c.startsWith("array"));
  if (filtered.length === 0) return null;

  const selectList = buildSelectList(filtered);
  if (selectList.length === 0) return null;

  const empresas = await queryAlterdata<{ cdempresa: number; cduf: string; [k: string]: unknown }>(
    `SELECT *, LPAD(cdempresa::text, 5, '0') as idempresa FROM wphd.empresa`
  );

  let ultimoRegistro: Record<string, unknown> | null = null;

  for (const empresa of empresas) {
    const nomeTabela = `f${empresa.idempresa}`;
    const tableCheck = await queryAlterdata(
      `SELECT to_regclass($1) as exists`,
      [`wdp.${nomeTabela}`]
    );
    if (!tableCheck[0]?.exists) continue;

    const sql = `
      SELECT ${selectList.join(", ")}
      FROM wdp.${nomeTabela} as func
      JOIN wdp.funcoesb as funcoes ON func.idfuncao = funcoes.idfuncao
      JOIN wdp.horario as horario ON func.idhorario = horario.idhorario
      WHERE func.nrcpf = $1
      ORDER BY func.cdchamada DESC
      LIMIT 1
    `;
    const registro = await queryAlterdata<Record<string, unknown>>(sql, [cpf]);
    if (!registro[0]) continue;

    const dados = { ...registro[0] };
    for (const campo of filtered) {
      const origem = MAPA_CAMPOS[campo];
      if (origem?.startsWith("empresa.")) {
        const key = origem.replace("empresa.", "");
        if (key === "nmestadoemp") {
          dados[campo] = MAPA_ESTADOS[empresa.cduf as string];
        } else {
          dados[campo] = empresa[key];
        }
        dados.idempresa = empresa.idempresa;
      }
    }

    if (
      !ultimoRegistro ||
      Number(dados.cdchamada) > Number(ultimoRegistro.cdchamada)
    ) {
      ultimoRegistro = dados;
    }
  }

  if (!ultimoRegistro) return null;

  if (filtered.includes("vlsalariobase_num") || filtered.includes("vlsalariobase_extenso")) {
    const num = Number(ultimoRegistro.vlsalariobase_num);
    if (!isNaN(num)) ultimoRegistro.vlsalariobase_extenso = valorPorExtenso(num);
  }

  if (ultimoRegistro.tpinstrucao != null) {
    ultimoRegistro.tpinstrucao =
      MAPA_GRAU_INSTRUCAO[Number(ultimoRegistro.tpinstrucao)] ?? ultimoRegistro.tpinstrucao;
  }

  return ultimoRegistro;
}

export async function callPythonParseTemplate(fileBuffer: Buffer): Promise<
  Array<{
    name: string;
    type: string;
    label: string;
    obrigatorio: boolean;
    preenchimento: string;
    columns: unknown;
    options?: Array<{ value: string; label: string }>;
  }>
> {
  const formData = new FormData();
  formData.append("file", new Blob([fileBuffer]), "template.docx");

  const response = await fetch(`${process.env.PYTHON_API}/parse-template`, {
    method: "POST",
    headers: { "X-API-KEY": process.env.PYTHON_API_KEY ?? "" },
    body: formData,
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`${process.env.PYTHON_API}/parse-template`);
  }
  return response.json();
}

export async function callPythonRenderTemplate(
  fileBuffer: Buffer,
  payload: Record<string, unknown>
): Promise<Buffer> {
  const formData = new FormData();
  formData.append("file", new Blob([fileBuffer]), "template.docx");
  formData.append("data", JSON.stringify(payload));

  const response = await fetch(`${process.env.PYTHON_API}/render-template`, {
    method: "POST",
    headers: { "X-API-KEY": process.env.PYTHON_API_KEY ?? "" },
    body: formData,
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    throw new Error(`Erro na API de renderização: ${await response.text()}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

export async function convertDocxToPdf(docxPath: string): Promise<string> {
  const { execSync } = await import("child_process");
  const pdfPath = docxPath.replace(/\.docx$/i, ".pdf");
  const profile = process.platform === "win32"
    ? `file:///${process.env.TEMP ?? "C:/temp"}/libreoffice_profile`
    : "file:///tmp/libreoffice_fixed_profile";
  const cmd = `libreoffice26.2 -env:UserInstallation=${profile} --headless --convert-to pdf --outdir "${pathDirname(docxPath)}" "${docxPath}"`;
  execSync(cmd, { stdio: "pipe" });
  if (!await fileExistsSync(pdfPath)) {
    throw new Error("Erro na conversão LibreOffice");
  }
  return pdfPath;
}

function pathDirname(p: string): string {
  const idx = Math.max(p.lastIndexOf("/"), p.lastIndexOf("\\"));
  return idx >= 0 ? p.slice(0, idx) : p;
}

async function fileExistsSync(p: string): Promise<boolean> {
  const fs = await import("fs/promises");
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}
