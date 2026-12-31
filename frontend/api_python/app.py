from flask import Flask, request, jsonify, send_file
from docx2python import docx2python
import re
import tempfile
import os
import time
import uuid
import zipfile
import shutil
from lxml import etree as ET
from copy import deepcopy
from docx import Document
from docx.shared import Inches
import base64
import tempfile
from PIL import Image
import io
import logging
logging.basicConfig(level=logging.DEBUG)

app = Flask(__name__)

LOOP_START_PATTERN = re.compile(r"%tr\s+for\s+\w+\s+in\s+(\w+)\s+%")
LOOP_END_PATTERN = re.compile(r"%tr\s+endfor\s+%")
LOOP_PATTERN = re.compile(r'\{%tr\s+for\s+(\w+)\s+in\s+(\w+)\s*%\}(.*?)\{%tr\s+endfor\s*%\}', re.DOTALL)
TR_RE = re.compile(r'(<w:tr(?:[ >]).*?</w:tr>)', re.DOTALL)
TAG_PATTERN = re.compile(r"\{\{(.*?)\}\}", re.DOTALL)
API_KEY = "EGdsR15pgiccK0AOkgjMUuDxbGHu3xFgpGMEmlVFqqTcJXafNOa3RCsLDXhkDvx4"

# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------

@app.before_request
def check_api_key():
    if request.path in ['/', '/health']:
        return
    key = request.headers.get('X-API-KEY')
    if key != API_KEY:
        return jsonify({"error": "Unauthorized"}), 401

# ---------------------------------------------------------------------------
# Tag parsing
# ---------------------------------------------------------------------------

def parse_tag_content(content):
    parts = [p.strip() for p in content.split('|')]
    data = {}
    if not parts:
        return data
    first_part = parts[0].split(':', 1)
    if len(first_part) == 1:
        return {"type": "text", "name": first_part[0].strip(), "preenchimento": "AUTO"}
    
    tipo_bruto = first_part[0].strip().lower()
    data["name"] = first_part[1].strip()
    
    # Se na tag vier 'associador' ou 'adm'
    if tipo_bruto in ['associador', 'adm', 'gestor']:
        data["preenchimento"] = "ASSOCIADOR"
        data["type"] = "text"
    else:
        data["preenchimento"] = "MANUAL" # Mantém MANUAL para o funcionário
        data["type"] = "text" if tipo_bruto == "input" else tipo_bruto

    for p in parts[1:]:
        kv = p.split(':', 1)
        if len(kv) == 2:
            data[kv[0].strip()] = kv[1].strip()
    return data

ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

def get_row_text(tr):
    """Extrai texto de todas as células da linha, preservando ordem"""
    texts = []
    for cell in tr.findall('.//w:tc', ns):
        cell_text = ''.join(t.text for t in cell.findall('.//w:t', ns) if t.text)
        texts.append(cell_text)
    return '|'.join(texts)  # Usa separador para distinguir células

def has_loop_tag(tr):
    """Verifica se a linha contém tags de loop"""
    for cell in tr.findall('.//w:tc', ns):
        for t in cell.findall('.//w:t', ns):
            if t.text and ('{%tr' in t.text or '{{%tr' in t.text):
                return True
    return False

def get_loop_info(tr):
    """Extrai informações do loop da linha"""
    full_text = ''.join(
        t.text for t in tr.findall('.//w:t', ns) if t.text
    )
    
    # Procura padrão de início e fim do loop
    start_pattern = re.compile(r'\{\{\%?tr\s+for\s+(\w+)\s+in\s+(\w+)\s*\%\}\}')
    end_pattern = re.compile(r'\{\{\%?tr\s+endfor\s*\%\}\}')
    
    start_match = start_pattern.search(full_text)
    end_match = end_pattern.search(full_text)
    
    if start_match or end_match:
        return {
            'var': start_match.group(1) if start_match else None,
            'list_name': start_match.group(2) if start_match else None,
            'has_start': True if start_match else False,
            'has_end': True if end_match else False
        }
    return None

def replace_placeholders(text, item_var, item_data):
    """Substitui placeholders como {{ t.cod }} pelos valores"""
    result = text
    for k, v in item_data.items():
        # Vários formatos possíveis
        patterns = [
            f"{{{{ {item_var}.{k} }}}}",
            f"{{{{{item_var}.{k}}}}}",
            f"{{{{ {item_var}.{k}}}}}",
            f"{{{{{item_var}.{k} }}}}",
            f"{{{{ {k} }}}}",  # sem a variável
            f"{{{{{k}}}}}",    # {{cod}}
        ]
        for pattern in patterns:
            if pattern in result:
                result = result.replace(pattern, str(v))
    return result

def process_loops(xml_str, payload_data):
    """Processa loops {%tr for ... %} no XML do Word"""
    parser = ET.XMLParser(remove_blank_text=False)
    root = ET.fromstring(xml_str.encode('utf-8'), parser)
    
    # Encontra a tabela
    table = root.find('.//w:tbl', ns)
    if table is None:
        return xml_str
    
    rows = table.findall('./w:tr', ns)
    new_rows = []
    
    i = 0
    while i < len(rows):
        tr = rows[i]
        
        # Verifica se esta linha contém início de loop
        loop_info = get_loop_info(tr)
        if loop_info and loop_info['has_start']:
            # Encontra a linha de fim do loop
            end_idx = -1
            for j in range(i, len(rows)):
                if get_loop_info(rows[j]) and get_loop_info(rows[j])['has_end']:
                    end_idx = j
                    break
                    
            if end_idx == -1:
                # Não encontrou fim, mantém linha original
                new_rows.append(tr)
                i += 1
                continue
            
            # Pega o conteúdo entre start e end (as linhas que serão repetidas)
            content_rows = rows[i + 1:end_idx]
            
            # Pega a lista de dados
            list_name = loop_info['list_name']
            var_name = loop_info['var']
            items = payload_data.get("array", {}).get(list_name, [])
            if items:
                # Para cada item, clona as linhas de conteúdo
                for item in items:
                    for content_row in content_rows:
                        # Clona a linha
                        new_row = deepcopy(content_row)
                        
                        # Substitui placeholders em todas as células
                        for cell in new_row.findall('.//w:tc', ns):
                            for t_elem in cell.findall('.//w:t', ns):
                                if t_elem.text:
                                    t_elem.text = replace_placeholders(
                                        t_elem.text, var_name, item
                                    )
                        
                        new_rows.append(new_row)
            # Pula as linhas do loop (start + content + end)
            i = end_idx + 1
        else:
            # Linha normal, sem loop
            # Ainda pode ter placeholders de totais (vltotida, etc)
            if tr not in new_rows:  # Evita duplicação
                new_rows.append(tr)
            i += 1
    
    # Remove todas as linhas antigas e adiciona as novas
    for tr in rows:
        table.remove(tr)
    
    for tr in new_rows:
        table.append(tr)
    
    # Segunda passada: substitui placeholders de total nas linhas restantes
    for tr in table.findall('.//w:tr', ns):
        for cell in tr.findall('.//w:tc', ns):
            for t_elem in cell.findall('.//w:t', ns):
                if t_elem.text:
                    # Substitui placeholders de total
                    text = t_elem.text
                    for key, value in payload_data.items():
                        if key != 'lists':  # Evita a lista
                            placeholder = f"{{{{ {key} }}}}"
                            placeholder2 = f"{{{{{key}}}}}"
                            if placeholder in text:
                                text = text.replace(placeholder, str(value))
                            if placeholder2 in text:
                                text = text.replace(placeholder2, str(value))
                    t_elem.text = text
    
    return ET.tostring(
            root,
            encoding='unicode',
            pretty_print=False
        )
    
def extract_fields(text):
    matches = list(TAG_PATTERN.finditer(text))

    fields = {}
    i = 0
    
    while i < len(matches):
        raw_content = matches[i].group(1).strip()
        print(matches)
        print(raw_content)
        # =========================
        # LOOP ARRAY
        # =========================
        loop_match = LOOP_START_PATTERN.match(raw_content)

        if loop_match:
            array_name = loop_match.group(1)

            columns = {}

            i += 1

            while i < len(matches):
                inner_raw = matches[i].group(1).strip()

                # fim do loop
                if LOOP_END_PATTERN.match(inner_raw):
                    break

                tag_data = parse_tag_content(inner_raw)

                col_name = tag_data.get("name", "")

                if col_name:
                    # remove prefixo t.
                    clean_name = col_name.replace("t.", "")

                    columns[clean_name] = {
                        "name": clean_name,
                        "type": tag_data.get("type", "text"),
                        "label": tag_data.get("label", clean_name),
                        "obrigatorio": tag_data.get("required") == "1",
                        "preenchimento": tag_data.get("preenchimento"),
                        "options": []
                    }

                i += 1

            fields[array_name] = {
                "label": array_name,
                "name": array_name,
                "obrigatorio": False,
                "options": [],
                "preenchimento": "AUTO",
                "type": "array",
                "columns": columns
            }

        else:
            # =========================
            # CAMPOS NORMAIS
            # =========================
            tag_data = parse_tag_content(raw_content)

            name = tag_data.get("name", "")
            tipo = tag_data.get("type", "text")

            if name:
                if name not in fields:
                    if name == "ftfuncionario":
                        tipo = "photo"
                    fields[name] = {
                        "name": name,
                        "type": "radio" if tipo == "choice" else tipo,
                        "label": tag_data.get("label", name),
                        "obrigatorio": tag_data.get("required") == "1",
                        "preenchimento": tag_data.get("preenchimento"),
                        "options": [],
                        "columns" : None
                    }

                if tipo in ['choice', 'radio', 'checkbox']:
                    fields[name]["options"].append({
                        "value": tag_data.get("val", ""),
                        "label": tag_data.get("label", "")
                    })

                    if tipo == 'choice':
                        fields[name]["type"] = 'radio'

        i += 1

    return list(fields.values())
# ---------------------------------------------------------------------------
# Replacement map builder
# ---------------------------------------------------------------------------

def build_replacements(payload, docx_path):
    """
    Returns { "{{ full tag as it appears }}" : "replacement value" }
    Keys are matched against the reassembled run text per paragraph.
    """
    replacements = {}
    text_respostas = payload.get("text", {})
    choice_respostas = payload.get("choices", {})

    # normalização (RECOMENDADO)
    text_respostas = {
        k.strip().lower(): ("" if v is None else v)
        for k, v in text_respostas.items()
    }

    choice_respostas = {
        k.strip().lower(): ("" if v is None else v)
        for k, v in choice_respostas.items()
    }
    
    with docx2python(docx_path) as doc:
        full_text = doc.text

    for m in TAG_PATTERN.finditer(full_text):
        inner = m.group(1)
        full_tag = m.group(0)
        tag_info = parse_tag_content(inner)
        field_name = tag_info.get("name")
        if field_name:
            field_name = field_name.strip().lower()
        tipo = tag_info.get("type")

        if tipo == "text":
            replacements[full_tag] = text_respostas.get(field_name, "")
        elif tipo in ["radio", "choice"]:
            val_tag = tag_info.get("val", "")
            resp_user = choice_respostas.get(field_name) or ""
            replacements[full_tag] = "X" if str(resp_user).strip().lower() == str(val_tag).strip().lower() else " "

    return replacements

# ---------------------------------------------------------------------------
# XML-level substitution — smart per-run strategy
# ---------------------------------------------------------------------------

WR_RE = re.compile(r'(<w:r(?:\s[^>]*)?>)(.*?)(</w:r>)', re.DOTALL)
WT_RE = re.compile(r'<w:t(?:\s[^>]*)?>.*?</w:t>', re.DOTALL)
WT_TEXT_RE = re.compile(r'<w:t(?:\s[^>]*)?>(.*?)</w:t>', re.DOTALL)
WP_RE = re.compile(r'(<w:p(?:[ >]).*?</w:p>)', re.DOTALL)


def _escape_xml(text):
    return (str(text)
            .replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))

def _get_run_text(inner):
    return "".join(m.group(1) for m in WT_TEXT_RE.finditer(inner))

def _set_run_text(inner, new_text):
    """Replace all <w:t> in a run's inner XML with one new <w:t>, keeping <w:rPr>."""
    cleaned = WT_RE.sub('', inner)
    return cleaned + f'<w:t xml:space="preserve">{_escape_xml(new_text)}</w:t>'

def _clear_run_text(inner):
    return WT_RE.sub('', inner)


def process_paragraph(para_xml, replacements):
    """
    Smart replacement that:
    - Replaces tags fully contained within a single run in-place
      (preserving ALL other runs untouched)
    - For tags fragmented across multiple runs: merges those specific runs'
      text, replaces, puts result in the first of them, empties the rest
    - Never touches runs that don't contain any part of a tag
    """
    run_matches = list(WR_RE.finditer(para_xml))
    if not run_matches:
        return para_xml

    # Mutable state: [open_tag, current_text, close_tag, original_inner_xml]
    run_parts = [
        [m.group(1), _get_run_text(m.group(2)), m.group(3), m.group(2)]
        for m in run_matches
    ]

    changed = False

    for full_tag, replacement in replacements.items():
        full_text = "".join(p[1] for p in run_parts)
        if full_tag not in full_text:
            continue
        changed = True

        # Locate which runs the tag spans
        tag_start = full_text.index(full_tag)
        tag_end = tag_start + len(full_tag)

        start_run = end_run = None
        cumulative = 0
        for i, p in enumerate(run_parts):
            run_end = cumulative + len(p[1])
            if start_run is None and run_end > tag_start:
                start_run = i
            if run_end >= tag_end:
                end_run = i
                break
            cumulative = run_end

        if start_run is None or end_run is None:
            continue

        if start_run == end_run:
            # Tag is within a single run — replace directly, run stays intact
            run_parts[start_run][1] = run_parts[start_run][1].replace(full_tag, str(replacement))
        else:
            # Tag spans multiple runs — merge, replace, put in first, clear rest
            merged = "".join(p[1] for p in run_parts[start_run:end_run + 1])
            merged = merged.replace(full_tag, str(replacement))
            run_parts[start_run][1] = merged
            for i in range(start_run + 1, end_run + 1):
                run_parts[i][1] = ""

    if not changed:
        return para_xml

    # Reconstruct: replace each <w:r> in reverse order (preserves string offsets)
    result = para_xml
    for i in range(len(run_matches) - 1, -1, -1):
        m = run_matches[i]
        open_tag, new_text, close_tag, orig_inner = run_parts[i]
        if new_text or _get_run_text(orig_inner):
            # Run had text (or was cleared): rewrite its <w:t>
            new_inner = _set_run_text(orig_inner, new_text) if new_text else _clear_run_text(orig_inner)
        else:
            new_inner = orig_inner  # Run had no text originally, leave it alone
        result = result[:m.start()] + open_tag + new_inner + close_tag + result[m.end():]

    return result


def replace_tags_in_xml(xml_str, replacements):
    return WP_RE.sub(lambda m: process_paragraph(m.group(0), replacements), xml_str)

def replace_photo(doc, tag, base64_image):
    """Substitui a tag pela imagem em todo o documento (incluindo tabelas)"""
    
    if not base64_image:
        return
        
    # Decodifica a imagem base64
    image_bytes = base64.b64decode(base64_image)
    # Salva temporariamente a imagem
    img = Image.open(io.BytesIO(image_bytes))

    ext = "." + img.format.lower()

    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=ext)
    img.save(tmp.name)
    tmp.close()

    # Função auxiliar para processar e substituir em um parágrafo
    def process_paragraph(paragraph):
        if tag in paragraph.text:
            # Limpa o texto da tag
            paragraph.text = paragraph.text.replace(tag, "")
            # Adiciona a imagem
            run = paragraph.add_run()
            run.add_picture(tmp.name, width=Inches(1))
            return True
        return False
    
    # Procura em todos os parágrafos do documento principal
    for paragraph in doc.paragraphs:
        if process_paragraph(paragraph):
            break
    
    # Procura em todas as tabelas
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    if process_paragraph(paragraph):
                        break
                # Também procura em parágrafos aninhados (ex: dentro de células complexas)
                for nested_table in cell.tables:
                    for nested_row in nested_table.rows:
                        for nested_cell in nested_row.cells:
                            for paragraph in nested_cell.paragraphs:
                                if process_paragraph(paragraph):
                                    break
    
    # Limpa o arquivo temporário
    try:
        os.unlink(tmp.name)
    except:
        pass
    
def render_docx(input_path, payload, output_path):
    tmp_dir = tempfile.mkdtemp()
    temp_docx = None
    
    try:
        # ==================================================
        # EXTRAI DOCX
        # ==================================================
        with zipfile.ZipFile(input_path, 'r') as z:
            z.extractall(tmp_dir)

        word_dir = os.path.join(tmp_dir, 'word')
        targets = ['document.xml']

        if os.path.isdir(word_dir):
            for fname in os.listdir(word_dir):
                if fname.startswith(('header', 'footer')):
                    targets.append(fname)

        # ==================================================
        # PROCESSA XML (loops e placeholders de texto)
        # ==================================================
        for fname in targets:
            fpath = os.path.join(word_dir, fname)
            if not os.path.exists(fpath):
                continue

            with open(fpath, 'r', encoding='utf-8') as f:
                content = f.read()

            content = process_loops(content, payload)

            replacements = build_replacements(payload, input_path)
            
            # Remove a tag de foto das substituições de texto
            replacements.pop("{{ftfuncionario}}", None)
            replacements.pop("{{ ftfuncionario }}", None)

            content = replace_tags_in_xml(content, replacements)

            with open(fpath, 'w', encoding='utf-8') as f:
                f.write(content)

        # ==================================================
        # MONTA DOCX TEMPORÁRIO
        # ==================================================
        temp_docx = os.path.join(
            tempfile.gettempdir(),
            f"{uuid.uuid4()}_temp.docx"
        )

        with zipfile.ZipFile(temp_docx, 'w', zipfile.ZIP_DEFLATED) as zout:
            for root, dirs, files in os.walk(tmp_dir):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, tmp_dir)
                    zout.write(file_path, arcname)

        # ==================================================
        # INSERE IMAGENS (AGORA NO DOCUMENTO CORRETO)
        # ==================================================
        doc = Document(temp_docx)
        
        # Busca a foto no payload - ajuste o caminho conforme sua estrutura
        foto = None
        if "text" in payload and "ftfuncionario" in payload["text"]:
            foto = payload["text"]["ftfuncionario"]
        elif "ftfuncionario" in payload:
            foto = payload["ftfuncionario"]
        
        if foto:
            replace_photo(doc, "{{ftfuncionario}}", foto)
            # Também tenta sem as chaves duplas (caso a tag esteja sem)
            replace_photo(doc, "ftfuncionario", foto)

        doc.save(output_path)

    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        if temp_docx and os.path.exists(temp_docx):
            safe_remove(temp_docx)
# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def safe_remove(path):
    for _ in range(5):
        try:
            if os.path.exists(path):
                os.remove(path)
            return
        except PermissionError:
            time.sleep(0.2)
        except FileNotFoundError:
            return

def extract_text(result):
    lines = []
    for section in result.body:
        for paragraph in section:
            for line in paragraph:
                if isinstance(line, list):
                    for item in line:
                        if item:
                            lines.append(item)
                else:
                    if line:
                        lines.append(line)
    return "\n".join(lines)

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route('/parse-template', methods=['POST'])
def parse_template():
    if 'file' not in request.files:
        return jsonify({"error": "Arquivo não enviado"}), 400
    file = request.files['file']
    if not file.filename.endswith('.docx'):
        return jsonify({"error": "Arquivo deve ser .docx"}), 400
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".docx")
    file.save(tmp.name)
    temp_path = tmp.name
    tmp.close()
    try:
        result = docx2python(temp_path)
        text = extract_text(result)
        fields = extract_fields(text)
        return jsonify(fields)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        safe_remove(temp_path)


@app.route('/render-template', methods=['POST'])
def render_template_route():
    if 'file' not in request.files:
        return jsonify({"error": "Arquivo não enviado"}), 400
    
    file = request.files['file']
    data = request.form.get('data')
    
    # 🔥 Verifica se há uma imagem separada
    foto_file = request.files.get('foto')
    
    try:
        import json
        payload = json.loads(data)
        
        # Se tiver imagem separada, adiciona ao payload
        if foto_file:
            foto_base64 = base64.b64encode(foto_file.read()).decode('utf-8')
            if 'text' not in payload:
                payload['text'] = {}
            payload['text']['ftfuncionario'] = foto_base64
            
        app.logger.debug(f"Payload recebido: {payload.keys()}")
    except json.JSONDecodeError as e:
        return jsonify({"error": f"Erro ao parsear JSON: {str(e)}", "msg": data}), 400
    except Exception as e:
        return jsonify({"error": f"Erro inesperado: {str(e)}"}), 400
    tmp_input = tempfile.NamedTemporaryFile(delete=False, suffix=".docx")
    file.save(tmp_input.name)
    input_path = tmp_input.name
    tmp_input.close()
    output_path = os.path.join(tempfile.gettempdir(), f"{uuid.uuid4()}.docx")
    try:
        render_docx(input_path, payload, output_path)
        return send_file(output_path, as_attachment=True, download_name="documento.docx")
    except Exception as e:
        app.logger.error(f"Erro no render: {str(e)}")
        import traceback
        app.logger.error(traceback.format_exc())
        return jsonify({"error": str(e)}), 500
    finally:
        safe_remove(input_path)


@app.route('/', methods=['GET'])
def home():
    return jsonify({"status": "ok", "service": "docx-parser", "version": "2.2"})


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "uptime": "ok"})