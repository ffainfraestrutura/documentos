import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import path from "path";
import { getStoragePath } from "@/lib/storage";

interface AssinaturaPageData {
  nome: string;
  cpf: string;
  cidade: string;
  estado: string;
  assinadoEm: string;
  rubricaUrl: string;
  assinaturaPath: string;
  tituloSecao?: string;
}

export async function mergePdfWithSignaturePage(
  sourcePdfPath: string,
  assinatura: AssinaturaPageData,
  repLegal?: AssinaturaPageData | null
): Promise<Buffer> {
  const sourceBytes = await fs.readFile(sourcePdfPath);
  const sourceDoc = await PDFDocument.load(sourceBytes);
  const pdfDoc = await PDFDocument.create();

  const pages = await pdfDoc.copyPages(sourceDoc, sourceDoc.getPageIndices());
  pages.forEach((page) => pdfDoc.addPage(page));

  await addSignaturePage(pdfDoc, assinatura);

  if (repLegal) {
    await addSignaturePage(pdfDoc, repLegal);
  }

  return Buffer.from(await pdfDoc.save());
}

async function addSignaturePage(
  pdfDoc: PDFDocument,
  data: AssinaturaPageData
): Promise<void> {
  const page = pdfDoc.addPage([595, 842]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  let y = height - 60;

  page.drawText("ASSINATURA", { x: 40, y, size: 14, font: fontBold });
  y -= 30;

  const texto =
    "Pelo presente, eu, abaixo identificado(a), assumo todas as responsabilidades descritas neste documento e reconheço ter compreendido integralmente seu conteúdo.";
  page.drawText(texto, { x: 40, y, size: 10, font, maxWidth: width - 80, lineHeight: 14 });
  y -= 60;

  const titulo = data.tituloSecao ?? "Assinatura do Colaborador";
  const tituloWidth = fontBold.widthOfTextAtSize(titulo, 12);
  page.drawText(titulo, { x: (width - tituloWidth) / 2, y, size: 12, font: fontBold });
  y -= 80;

  try {
    const rubricaRes = await fetch(data.rubricaUrl);
    if (rubricaRes.ok) {
      const rubricaBytes = Buffer.from(await rubricaRes.arrayBuffer());
      const rubricaImg = await pdfDoc.embedPng(rubricaBytes);
      const rubricaDims = rubricaImg.scale(0.5);
      page.drawImage(rubricaImg, {
        x: (width - rubricaDims.width) / 2,
        y: y - rubricaDims.height,
        width: rubricaDims.width,
        height: rubricaDims.height,
      });
      y -= rubricaDims.height + 20;
    }
  } catch {
    // rubrica opcional
  }

  const centerText = (text: string, size: number, bold = false) => {
    const f = bold ? fontBold : font;
    const tw = f.widthOfTextAtSize(text, size);
    page.drawText(text, { x: (width - tw) / 2, y, size, font: f });
    y -= size + 6;
  };

  centerText(data.nome.toUpperCase(), 10, true);
  centerText(`CPF: ${data.cpf}`, 9);
  centerText(`${data.cidade.toUpperCase()} - ${data.estado.toUpperCase()}`, 9);
  centerText(`Assinado em: ${data.assinadoEm}`, 9);
  y -= 20;

  try {
    const assinaturaFullPath = getStoragePath(data.assinaturaPath);
    const assinaturaBytes = await fs.readFile(assinaturaFullPath);
    let assinaturaImg;
    if (data.assinaturaPath.toLowerCase().endsWith(".png")) {
      assinaturaImg = await pdfDoc.embedPng(assinaturaBytes);
    } else {
      assinaturaImg = await pdfDoc.embedJpg(assinaturaBytes);
    }
    const dims = assinaturaImg.scale(0.4);
    page.drawImage(assinaturaImg, {
      x: (width - dims.width) / 2,
      y: y - dims.height,
      width: dims.width,
      height: dims.height,
    });
  } catch {
    centerText("[Assinatura não encontrada]", 8);
  }
}

export async function downloadRubrica(matricula: string): Promise<string> {
  const cacheDir = path.join(process.cwd(), "storage", "app", "rubricas");
  await fs.mkdir(cacheDir, { recursive: true });
  const localPath = path.join(cacheDir, `${matricula}.png`);

  try {
    const stat = await fs.stat(localPath);
    if (stat.size > 0) return localPath;
  } catch {
    // download
  }

  const url =
    process.env.RUBRICA_BASE_URL ??
    `http://10.17.0.5/assinaturas/docs/colass/${encodeURIComponent(matricula)}.png`;

  const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
  if (!response.ok) {
    throw new Error("Erro ao baixar rubrica remota");
  }
  await fs.writeFile(localPath, Buffer.from(await response.arrayBuffer()));
  return localPath;
}

export function formatAssinadoEm(dateStr: string): string {
  const d = new Date(dateStr);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} às ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export async function copyPdfPages(sourcePath: string): Promise<PDFDocument> {
  const bytes = await fs.readFile(sourcePath);
  const source = await PDFDocument.load(bytes);
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(source, source.getPageIndices());
  pages.forEach((p) => doc.addPage(p));
  return doc;
}

export async function saveTempFile(buffer: Buffer, ext: string): Promise<string> {
  const tempDir = path.join(process.cwd(), "storage", "app", "temp");
  await fs.mkdir(tempDir, { recursive: true });
  const filePath = path.join(tempDir, `temp_${Date.now()}.${ext}`);
  await fs.writeFile(filePath, buffer);
  return filePath;
}

export async function cleanupTemp(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore
  }
}

export async function embedSignaturePageSimple(
  pdfBytes: Buffer,
  options: {
    nome: string;
    cpf: string;
    cidade: string;
    estado: string;
    assinadoEm: string;
    rubricaLocalPath?: string;
    assinaturaPath?: string;
  }
): Promise<Buffer> {
  const doc = await PDFDocument.load(pdfBytes);
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  let y = height - 50;

  page.drawText("ASSINATURA", { x: 40, y, size: 12, font: fontBold, color: rgb(0, 0, 0) });
  y -= 40;
  page.drawText(options.nome.toUpperCase(), { x: 40, y, size: 10, font: fontBold });
  y -= 16;
  page.drawText(`CPF: ${options.cpf}`, { x: 40, y, size: 9, font });
  y -= 14;
  page.drawText(`${options.cidade} - ${options.estado}`, { x: 40, y, size: 9, font });
  y -= 14;
  page.drawText(`Assinado em: ${options.assinadoEm}`, { x: 40, y, size: 9, font });

  if (options.rubricaLocalPath) {
    try {
      const rubricaBytes = await fs.readFile(options.rubricaLocalPath);
      const img = await doc.embedPng(rubricaBytes);
      const dims = img.scale(0.4);
      page.drawImage(img, { x: (width - dims.width) / 2, y: 120, width: dims.width, height: dims.height });
    } catch {
      // optional
    }
  }

  if (options.assinaturaPath) {
    try {
      const sigBytes = await fs.readFile(getStoragePath(options.assinaturaPath));
      const img = options.assinaturaPath.endsWith(".png")
        ? await doc.embedPng(sigBytes)
        : await doc.embedJpg(sigBytes);
      const dims = img.scale(0.35);
      page.drawImage(img, { x: (width - dims.width) / 2, y: 40, width: dims.width, height: dims.height });
    } catch {
      // optional
    }
  }

  return Buffer.from(await doc.save());
}
