<?php

namespace App\Http\Controllers\AssinaturaDocumentos;

use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;
use App\Models\AssinaturaDocumentos\Documento;
use App\Models\AssinaturaDocumentos\Assinatura;
use App\Models\AssinaturaDocumentos\UsuarioGrupo;
use App\Models\AssinaturaDocumentos\UsuarioDocumento;
use App\Models\Funcionario;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use setasign\Fpdi\Fpdi;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use NumberFormatter;

class DocumentoController extends Controller
{
    use AuthorizesRequests;
    private $mapaCampos = [
        // FUNC (campos que existem na tabela funcionário)
        'nmfuncionario' => 'func.nmfuncionario',
        'nrcpf' => 'func.nrcpf',
        'nrctps' => 'func.nrctps',
        'nrseriectps' => 'func.nrseriectps',
        'cdufctps' => 'func.cdufctps',
        'nmbairro' => 'func.nmbairro',
        'nmcidade' => 'func.nmcidade',
        'nmendereco' => 'func.nmendereco',
        'nmcomplemento' => 'func.nmcomplemento',
        'vlsalariobase' => 'func.vlsalariobase',
        'cdchamada' => 'func.cdchamada',
        'nrfolhalivroficharegistro' => 'func.nrfolhalivroficharegistro',
        'dtvctoexperiencia' => 'func.dtvctoexperiencia',
        'dtprorrogacaoexperiencia' => 'func.dtprorrogacaoexperiencia ',
        'nrenderecofunc' => 'func.nrendereco',
        'dtadmissaodmy' => 'func.to_char(func.dtadmissao, \'DD/MM/YYYY\')',
        'dtadmissaomy' => 'func.to_char(func.dtadmissao, \'MM/YYYY\')',
        'nridentidade' => 'func.nridentidade',
        'nmorgaoexpedidor' => 'func.nmorgaoexpedidor',
        'dtexpedicao' => 'func.to_char(func.dtexpedicao, \'DD/MM/YYYY\')',
        'idfuncionario' => 'func.idfuncionario',
        'tpestadocivil' => 'func.tpestadocivil',
        'nrtituloeleitor' => 'func.nrtituloeleitor',
        'nrzonaeleitoral' => 'func.nrzonaeleitoral',
        'nmmae' => 'func.nmmae',
        'nmpai' => 'func.nmpai',
        'dtpisdmy' => 'func.to_char(func.dtpis, \'DD/MM/YYYY\')',
        'nrpispasep' => 'func.nrpispasep',
        'nmmunnascimento' => 'func.nmmunnascimento',
        'dtnascimentodmy' => 'func.to_char(func.dtnascimento, \'DD/MM/YYYY\')',
        'tpinstrucao' => 'func.tpinstrucao',
        'nrcep' => 'func.nrcep',
        'nrcarteirahabilitacao' => 'func.nrcarteirahabilitacao',
        'nrcertificadoreservista' => 'func.nrcertificadoreservista',
        'matricula_esocial' => 'func.matricula_esocial',
        'tpformapgto' => 'func.tpformapgto',
        // 'nrcgc' => 'func.nrcgc',  // 🔥 COMENTADO - não existe na tabela func
        // 'cdcnae' => 'func.cdcnae', // 🔥 COMENTADO - não existe na tabela func

        // EMPRESA (campo da tabela empresa)
        'nmempresa' => 'empresa.nmempresa',
        'dsendereco' => 'empresa.dsendereco',
        'cdcnae' => 'empresa.cdcnae',
        'dsatividade' => 'empresa.dsatividade',
        'nrcgc' => 'empresa.nrcgc',
        'idempresa' => 'empresa.cdempresa',
        'nrenderecoemp' => 'empresa.nrendereco',
        'nmestadoemp' => 'empresa.nmestado',
        'nmcidadeemp' => 'empresa.nmcidade',
        'nmbairroemp' => 'empresa.nmbairro',
        'nmestadoemp' => 'empresa.nmestadoemp',
        // FUNÇÃO (campos da tabela funcoes)
        'nmfuncao' => 'funcoes.nmfuncao',
        'nrcbonovo' => 'funcoes.nrcbonovo',

        'dsdescansosemanal' => 'horario.dsdescansosemanal',
        'dsdiastrabalho' => 'horario.dsdiastrabalho',
        'hrentrada' => 'horario.to_char(NULLIF(TRIM(horario.hrentrada), \'\')::time, \'HH24:MI\')',
        'hrsaidaalmoco' => 'horario.to_char(NULLIF(TRIM(horario.hrsaidaalmoco), \'\')::time, \'HH24:MI\')',
        'hrvoltaalmoco' => 'horario.to_char(NULLIF(TRIM(horario.hrvoltaalmoco), \'\')::time, \'HH24:MI\')',
        'hrsaida' => 'horario.to_char(NULLIF(TRIM(horario.hrsaida), \'\')::time, \'HH24:MI\')',

        'dthoje' => 'virtual.dthoje',
        'dthoje_extenso' => 'virtual.dthoje_extenso',
        'dshorariotrabalho' => 'virtual.dshorariotrabalho',
    ];

    private $mapaGrauInstrucao = [
        1 => "Analfabeto, inclusive o que, embora tenha recebido instrução, não se alfabetizou.",
        2 => "Até o 5º ano incompleto do ensino fundamental (antiga 4ª série) que se tenha alfabetizado sem ter frequentado escola regular.",
        3 => "5º ano completo do ensino fundamental.",
        4 => "Do 6º ao 9º ano do ensino fundamental incompleto (antiga 5ª à 8ª série).",
        5 => "Ensino fundamental completo.",
        6 => "Ensino médio incompleto.",
        7 => "Ensino médio completo.",
        8 => "Educação superior incompleta.",
        9 => "Educação superior completa.",
        10 => "Pós Graduação/Especialização.",
        11 => "Mestrado.",
        12 => "Doutorado.",
        13 => "Pós Doutorado."
    ];

    private $mapaEstados = [
        'AC' => 'Acre',
        'AL' => 'Alagoas',
        'AP' => 'Amapá',
        'AM' => 'Amazonas',
        'BA' => 'Bahia',
        'CE' => 'Ceará',
        'DF' => 'Distrito Federal',
        'ES' => 'Espírito Santo',
        'GO' => 'Goiás',
        'MA' => 'Maranhão',
        'MT' => 'Mato Grosso',
        'MS' => 'Mato Grosso do Sul',
        'MG' => 'Minas Gerais',
        'PA' => 'Pará',
        'PB' => 'Paraíba',
        'PR' => 'Paraná',
        'PE' => 'Pernambuco',
        'PI' => 'Piauí',
        'RJ' => 'Rio de Janeiro',
        'RN' => 'Rio Grande do Norte',
        'RS' => 'Rio Grande do Sul',
        'RO' => 'Rondônia',
        'RR' => 'Roraima',
        'SC' => 'Santa Catarina',
        'SP' => 'São Paulo',
        'SE' => 'Sergipe',
        'TO' => 'Tocantins',
    ];
        
    private function gerarDescricaoHorarioTrabalho($registro): string
    {
        $dsDescanso = $registro->dsdescansosemanal ?? null;
        $dsDiasTrabalho = $registro->dsdiastrabalho ?? null;
        
        $hrentrada = $registro->hrentrada ?? null;
        $hrsaidaalmoco = $registro->hrsaidaalmoco ?? null;
        $hrvoltaalmoco = $registro->hrvoltaalmoco ?? null;
        $hrsaida = $registro->hrsaida ?? null;

        // Verifica se tem intervalo de almoço
        $temAlmoco = !empty($hrsaidaalmoco) && !empty($hrvoltaalmoco);
        
        // Formata o período (entrada - saída)
        $periodoCompleto = "{$hrentrada} às {$hrsaidaalmoco} e {$hrvoltaalmoco} às {$hrsaida}";
        $periodoSemAlmoco = "{$hrentrada} às {$hrsaida}";

        // Verifica se trabalha sábado (código 7 = Sábado na sua lógica de dsdescansosemanal)
        // Na sua lógica: dsdescansosemanal contém os dias de DESCANSO
        // Se NÃO contém '7' significa que trabalha sábado
        $trabalhaSabado = $dsDescanso !== null && strpos($dsDescanso, '7') === false;
        $trabalhaDomingo = $dsDescanso !== null && strpos($dsDescanso, '1') === false;

        // CASO 1: Trabalha Sábado E tem intervalo de almoço
        if ($trabalhaSabado && $temAlmoco) {
            return "Segunda, Terça, Quarta, Quinta, Sexta: {$periodoCompleto} e Sábado: {$hrentrada} às {$hrsaidaalmoco} e Domingo: Folga Semanal";
        }

        // CASO 2: Trabalha Sábado SEM intervalo de almoço
        if ($trabalhaSabado && !$temAlmoco) {
            return "Segunda a Sábado: {$periodoSemAlmoco}, Domingo: Folga Semanal";
        }

        // CASO 3: Não trabalha sábado E tem intervalo de almoço
        if (!$trabalhaSabado && $temAlmoco) {
            return "Segunda a Sexta: {$periodoCompleto}, Sábado/Domingo: Folga Semanal";
        }

        // CASO 4: Não trabalha sábado SEM intervalo de almoço
        if (!$trabalhaSabado && !$temAlmoco) {
            return "Segunda a Sexta: {$periodoSemAlmoco}, Sábado/Domingo: Folga Semanal";
        }

        return '';
    }

    private function getDataAtualExtenso(?\DateTimeInterface $data = null): string
    {
        $meses = [
            1  => 'Janeiro',
            2  => 'Fevereiro',
            3  => 'Março',
            4  => 'Abril',
            5  => 'Maio',
            6  => 'Junho',
            7  => 'Julho',
            8  => 'Agosto',
            9  => 'Setembro',
            10 => 'Outubro',
            11 => 'Novembro',
            12 => 'Dezembro',
        ];

        $dt = $data ?: new \DateTime();

        return sprintf(
            '%s de %s de %s',
            $dt->format('d'),
            $meses[(int) $dt->format('m')],
            $dt->format('Y')
        );
    }

    private function baixarRubrica(string $matricula): string
    {
        $path = Storage::disk('public')->path('assinaturas/' . $matricula . '.png');
        if (!is_file($path) || filesize($path) === 0) {
            throw new \Exception("Rubrica não encontrada para matrícula: {$matricula}");
        }
        return $path;
    }

    private function convertDocxToPdf($docxPath)
    {
        $hash = md5_file($docxPath);

        $cacheDir = storage_path('app/pdf_cache');

        if (!is_dir($cacheDir)) {
            mkdir($cacheDir, 0755, true);
        }

        // PDF final da request atual
        $pdfPath = str_replace('.docx', '.pdf', $docxPath);

        // PDF persistente cacheado
        $cachedPdfPath = $cacheDir . '/' . $hash . '.pdf';

        // 🔥 cache hit
        if (file_exists($cachedPdfPath)) {

            copy($cachedPdfPath, $pdfPath);

            Log::info('LIBREOFFICE CACHE HIT', [
                'hash' => $hash
            ]);

            return $pdfPath;
        }

        // 🔥 perfil reutilizável
        $fixedProfile = '/tmp/libreoffice_fixed_profile';

        if (!is_dir($fixedProfile)) {
            mkdir($fixedProfile, 0755, true);
        }

        $cmd = "libreoffice "
            . "-env:UserInstallation=file://{$fixedProfile} "
            . "--headless "
            . "--convert-to pdf "
            . "--outdir "
            . escapeshellarg(dirname($docxPath))
            . " "
            . escapeshellarg($docxPath);

        $start = microtime(true);

        exec($cmd, $output, $returnCode);

        $tempo = round((microtime(true) - $start) * 1000, 2);

        if ($returnCode !== 0 || !file_exists($pdfPath)) {

            Log::error('ERRO LIBREOFFICE', [
                'cmd' => $cmd,
                'output' => $output,
                'returnCode' => $returnCode
            ]);

            throw new \Exception('Erro na conversão LibreOffice');
        }

        // 🔥 salva cache persistente
        copy($pdfPath, $cachedPdfPath);

        Log::info('LIBREOFFICE CONVERTIDO', [
            'tempo_ms' => $tempo,
            'cache_salvo' => $cachedPdfPath
        ]);

        return $pdfPath;
    }


    /**
     * Busca informações do funcionário no sistema Alterdata
     * 
     * @param string $cpf CPF do funcionário
     * @param array|null $campos Lista de campos específicos a buscar (ex: ['nmfuncionario', 'nrcpf', 'vlsalariobase'])
     * @return object|null
     */
    private function getAlterdataInfo($cpf, $campos = null)
    {

        // Se não especificou campos, busca todos do mapa
        if ($campos === null) {
            $campos = array_keys($this->mapaCampos);
        }

        // Filtra apenas campos que existem no mapa
        $camposRequeridos = array_intersect($campos, array_keys($this->mapaCampos));

        if (in_array('vlsalariobase_num', $campos) || in_array('vlsalariobase_extenso', $campos)) {
            $camposRequeridos[] = 'vlsalariobase';
        }
        // Sempre inclui cdchamada na consulta (necessário para lógica)
        if (!in_array('cdchamada', $camposRequeridos)) {
            $camposRequeridos[] = 'cdchamada';
        }

        if (!in_array('idfuncionario', $camposRequeridos)) {
            $camposRequeridos[] = 'idfuncionario';
        }

        // Se após filtro não tem campos, retorna null
        if (empty($camposRequeridos)) {
            return null;
        }

        // 🔥 SEPARA OS CAMPOS POR ORIGEM
        $camposFunc = [];
        $camposFuncoes = [];
        $camposEmpresa = [];
        $camposHorario = [];

        foreach ($camposRequeridos as $campo) {
            if (!isset($this->mapaCampos[$campo])) {
                continue;
            }

            $origem = $this->mapaCampos[$campo];

            if (strpos($origem, 'func.') === 0) {
                $camposFunc[] = $campo;
            } elseif (strpos($origem, 'funcoes.') === 0) {
                $camposFuncoes[] = $campo;
            } elseif (strpos($origem, 'empresa.') === 0) {
                $nmvariavel = str_replace('empresa.', '', $origem);
                $camposEmpresa[$campo] = $nmvariavel;
            } elseif (strpos($origem, 'horario.') === 0) {
                $camposHorario[] = $campo;
            }
        }

        // 🔥 Constrói a lista de SELECT (apenas os campos que existem)
        $selectList = [];

        foreach ($camposFunc as $campo) {

            $campoOrigem = str_replace('func.', '', $this->mapaCampos[$campo]);

            // CASE estado civil
            if ($campoOrigem == 'tpestadocivil') {

                $selectList[] = DB::raw("
                    CASE
                        WHEN func.tpestadocivil = 'S' THEN 'Solteiro'
                        WHEN func.tpestadocivil = 'C' THEN 'Casado'
                        WHEN func.tpestadocivil = 'D' THEN 'Divorciado'
                        WHEN func.tpestadocivil = 'V' THEN 'Viúvo'
                        WHEN func.tpestadocivil = 'P' THEN 'Separado'
                        WHEN func.tpestadocivil = 'U' THEN 'União Estável'
                        WHEN func.tpestadocivil = 'O' THEN 'Outros'
                    END as tpestadocivil
                ");

                continue;
            }

            // Detecta funções SQL
            if (
                str_contains(strtolower($campoOrigem), 'to_char(') ||
                str_contains(strtolower($campoOrigem), 'case ') ||
                str_contains(strtolower($campoOrigem), '(')
            ) {

                $selectList[] = DB::raw("{$campoOrigem} as {$campo}");
                continue;
            }

            // Campo normal
            $selectList[] = "func.{$campoOrigem} as {$campo}";
        }

        foreach ($camposHorario as $campo) {

            $origemCompleta = $this->mapaCampos[$campo];

            $campoOrigem = preg_replace('/^horario\./', '', $origemCompleta, 1);

            // CASE estado civil
            if ($campoOrigem == 'dsdescansosemanal') {

                $selectList[] = DB::raw("
                    CASE
                        WHEN horario.dsdescansosemanal = '0' THEN 'Sem Descanso'
                        WHEN horario.dsdescansosemanal = '8' THEN 'Escala'
                        ELSE TRIM(BOTH ' / ' FROM CONCAT(
                            CASE WHEN horario.dsdescansosemanal LIKE '%1%' THEN 'Dom / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal LIKE '%2%' THEN 'Seg / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal LIKE '%3%' THEN 'Ter / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal LIKE '%4%' THEN 'Qua / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal LIKE '%5%' THEN 'Qui / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal LIKE '%6%' THEN 'Sex / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal LIKE '%7%' THEN 'Sáb / ' ELSE '' END
                        ))
                    END AS dsdescansosemanal
                ");

                continue;
            }

            if ($campoOrigem == 'dsdiastrabalho') {

                $selectList[] = DB::raw("
                    CASE
                        WHEN horario.dsdescansosemanal = '0' THEN 'Dom / Seg / Ter / Qua / Qui / Sex / Sáb'
                        WHEN horario.dsdescansosemanal = '8' THEN 'Escala'
                        ELSE TRIM(BOTH ' / ' FROM CONCAT(
                            CASE WHEN horario.dsdescansosemanal NOT LIKE '%1%' THEN 'Dom / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal NOT LIKE '%2%' THEN 'Seg / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal NOT LIKE '%3%' THEN 'Ter / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal NOT LIKE '%4%' THEN 'Qua / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal NOT LIKE '%5%' THEN 'Qui / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal NOT LIKE '%6%' THEN 'Sex / ' ELSE '' END,
                            CASE WHEN horario.dsdescansosemanal NOT LIKE '%7%' THEN 'Sáb / ' ELSE '' END
                        ))
                    END AS dsdiastrabalho
                ");

                continue;
            }

            // Detecta funções SQL
            if (
                str_contains(strtolower($campoOrigem), 'to_char(') ||
                str_contains(strtolower($campoOrigem), 'case ') ||
                str_contains(strtolower($campoOrigem), '(')
            ) {

                $selectList[] = DB::raw("{$campoOrigem} as {$campo}");
                continue;
            }

            // Campo normal
            $selectList[] = "horario.{$campoOrigem} as {$campo}";
        }

        foreach ($camposFuncoes as $campo) {
            $campoOrigem = str_replace('funcoes.', '', $this->mapaCampos[$campo]);
            $selectList[] = "funcoes.{$campoOrigem} as {$campo}";
        }

        // Sempre adiciona cdchamada se não estiver na lista
        if (!in_array('cdchamada', $camposFunc)) {
            $selectList[] = "func.cdchamada as cdchamada";
        }

        // Adiciona campos de salário se necessário
        if (in_array('vlsalariobase', $camposFunc)) {
            $selectList[] = DB::raw("func.vlsalariobase as vlsalariobase_num");
            $selectList[] = DB::raw("TO_CHAR(func.vlsalariobase, 'FM999G999G999D00') as vlsalariobase");
        }

        // Busca empresas
        $empresas = DB::connection('alterdata')
            ->table('wphd.empresa')
            ->select('*', DB::raw("LPAD(cdempresa::text, 5, '0') as idempresa"))
            ->get();

        $ultimoRegistro = null;

        foreach ($empresas as $empresa) {
            $nomeTabela = 'f' . $empresa->idempresa;

            if (!DB::connection('alterdata')->getSchemaBuilder()->hasTable('wdp.' . $nomeTabela)) {
                continue;
            }

            // 🔥 Executa a query apenas se houver campos para selecionar
            if (empty($selectList)) {
                continue;
            }

            $query = DB::connection('alterdata')
                ->table("wdp.{$nomeTabela} as func")
                ->join('wdp.funcoesb as funcoes', 'func.idfuncao', '=', 'funcoes.idfuncao')
                ->join('wdp.horario as horario', 'func.idhorario', '=', 'horario.idhorario')
                ->where('func.nrcpf', $cpf)
                ->select($selectList);

            $registro = $query->orderByDesc('func.cdchamada')->first();

            if ($registro && (!$ultimoRegistro || $registro->cdchamada > $ultimoRegistro->cdchamada)) {

                // 🔥 Adiciona campos da empresa
                $dadosCompletos = (array) $registro;
                foreach ($camposEmpresa as $campo => $campoOrigem) {
                    if ($campoOrigem == 'nmestadoemp') {
                        $dadosCompletos[$campo] = $this->mapaEstados[$empresa->cduf];
                        continue;
                    }

                    $dadosCompletos['idempresa'] = $empresa->idempresa;
                    $dadosCompletos[$campo] = $empresa->$campoOrigem;
                }

                $ultimoRegistro = (object) $dadosCompletos;
            }
        }

        if (in_array('arraytransportes', $campos)) {

            $sql = "
                WITH dados AS (

                    SELECT DISTINCT ON (
                        pass.idfuncionario,
                        formpass.sttipo,
                        infpass.idpassagemb
                    )

                        pass.*,
                        formpass.*,
                        infpass.*

                    FROM wdp.p{$ultimoRegistro->idempresa} pass

                    JOIN wdp.frmpasq formpass
                        ON pass.idformacaopassagens = formpass.idformacaopassagem

                    JOIN (
                        SELECT
                            passb.*,
                            passv.*,
                            passb.idpassagem AS idpassagemb

                        FROM wdp.passagb passb

                        JOIN (
                            SELECT DISTINCT ON (idpassagem)
                                *
                            FROM wdp.passagv
                            ORDER BY
                                idpassagem,
                                dtinicial DESC
                        ) passv
                            ON passv.idpassagem = passb.idpassagem

                    ) infpass
                        ON infpass.idpassagemb = formpass.idpassagem

                    WHERE pass.idfuncionario = ?

                    ORDER BY
                        pass.idfuncionario,
                        formpass.sttipo,
                        infpass.idpassagemb,
                        formpass.dtinicial DESC
                )

                SELECT
                    idfuncionario,
                    sttipo,

                    CASE
                        WHEN tpconducao = 'O' THEN '01'
                        WHEN tpconducao = 'M' THEN '02'
                        WHEN tpconducao = 'B' THEN '03'
                        WHEN tpconducao = 'T' THEN '04'
                    END as cdconducao,

                    CASE
                        WHEN tpconducao = 'O' THEN 'Ônibus'
                        WHEN tpconducao = 'T' THEN 'Trem'
                        WHEN tpconducao = 'M' THEN 'Metrô'
                        WHEN tpconducao = 'B' THEN 'Barca'
                    END as tpconducao,

                    SUM(vlpreco) as vlpassagem

                FROM dados

                GROUP BY
                    idfuncionario,
                    sttipo,
                    tpconducao

                ORDER BY
                    idfuncionario
            ";
            $transportes = DB::connection('alterdata')
                ->select($sql, [$ultimoRegistro->idfuncionario]);

            $arrayTransportes = [];

            $arrayIda = [];
            $arrayVolta = [];

            $totalIda = 0;
            $totalVolta = 0;

            foreach ($transportes as $transporte) {

                $valorFormatado = 'R$ ' . number_format(
                    $transporte->vlpassagem,
                    2,
                    ',',
                    '.'
                );

                $item = [
                    "cod" => $transporte->cdconducao,
                    "trans" => $transporte->tpconducao,
                    "prec" => $valorFormatado,
                ];

                // C = Casa -> Trabalho (Ida)
                if ($transporte->sttipo == 'C') {
                    $arrayIda[] = $item;
                    $totalIda += $transporte->vlpassagem;
                }

                // T = Trabalho -> Casa (Volta)
                if ($transporte->sttipo == 'T') {
                    $arrayVolta[] = $item;
                    $totalVolta += $transporte->vlpassagem;
                }
            }

            $arrayTransportes = [];

            $max = max(count($arrayIda), count($arrayVolta));

            for ($i = 0; $i < $max; $i++) {

                $ida = $arrayIda[$i] ?? null;
                $volta = $arrayVolta[$i] ?? null;

                $arrayTransportes[] = [

                    "i_cod" => $ida['cod'] ?? "",
                    "i_trans" => $ida['trans'] ?? "",
                    "i_prec" => $ida['prec'] ?? "",

                    "v_cod" => $volta['cod'] ?? "",
                    "v_trans" => $volta['trans'] ?? "",
                    "v_prec" => $volta['prec'] ?? "",
                ];
            }

            $ultimoRegistro->arraytransportes = $arrayTransportes;

            $ultimoRegistro->vltotida =
                'R$ ' . number_format($totalIda, 2, ',', '.');

            $ultimoRegistro->vltotvolta =
                'R$ ' . number_format($totalVolta, 2, ',', '.');
        }

        if (in_array('arraydependentes', $campos)) {

            $sql = "SELECT nmdependente, 
                    to_char(dtnascimento, 'DD/MM/YYYY') as dtnascimento, 
                    nrcpf,
                    CASE
                    WHEN tprelacao = '1' THEN 'Mãe'
                    WHEN tprelacao = '2' THEN 'Esposo(A)'
                    WHEN tprelacao = '3' THEN 'Filho(A)'
                    WHEN tprelacao = '4' THEN 'Outros'
                    WHEN tprelacao = '5' THEN 'Pensão'
                    WHEN tprelacao = '6' THEN 'Pai'
                    END as tprelacao
                    FROM wdp.d{$ultimoRegistro->idempresa}
                    WHERE idfuncionario = ?";

            $dependentes = DB::connection('alterdata')
                ->select($sql, [$ultimoRegistro->idfuncionario]);

            $arrayDependentes = [];

            foreach ($dependentes as $dependente) {

                $item = [
                    "nmdependente" => $dependente->nmdependente,
                    "dtnascimento" => $dependente->dtnascimento,
                    "nrcpf" => $dependente->nrcpf,
                    "tprelacao" => $dependente->tprelacao
                ];

                $arrayDependentes[] = $item;
            }

            $ultimoRegistro->arrayDependentes = $arrayDependentes;
        }

        if (in_array('ftfuncionario', $campos)) {

            $sql = "
                SELECT encode(foto, 'base64') as ftfuncionario
                FROM wdp.foto_funcionario
                WHERE idfuncionario = ?
            ";

            $ftfuncionario = DB::connection('alterdata')
                ->select($sql, [$ultimoRegistro->idfuncionario]);

            $ultimoRegistro->ftfuncionario = $ftfuncionario[0]->ftfuncionario ?? null;
        }

        if (in_array('dthoje', $campos) || in_array('dthoje_extenso', $campos)) {
            $dataExtenso = $this->getDataAtualExtenso();
            $ultimoRegistro->dthoje = $dataExtenso;
            $ultimoRegistro->dthoje_extenso = $dataExtenso;
        }

        if (in_array('dshorariotrabalho', $campos) && $ultimoRegistro) {
            // Garante que os campos necessários foram carregados
            $camposNecessarios = ['dsdescansosemanal', 'hrentrada', 'hrsaidaalmoco', 'hrvoltaalmoco', 'hrsaida'];
            $faltantes = array_diff($camposNecessarios, array_keys((array) $ultimoRegistro));
            
            if (!empty($faltantes)) {
                // Busca os campos faltantes
                $dadosExtras = $this->getAlterdataInfo($cpf, $camposNecessarios);
                if ($dadosExtras) {
                    foreach ($camposNecessarios as $c) {
                        if (!isset($ultimoRegistro->$c) && isset($dadosExtras->$c)) {
                            $ultimoRegistro->$c = $dadosExtras->$c;
                        }
                    }
                }
            }
            
            $ultimoRegistro->dshorariotrabalho = 
                $this->gerarDescricaoHorarioTrabalho($ultimoRegistro);
        }

        if (isset($ultimoRegistro->tpinstrucao)) {
            $ultimoRegistro->tpinstrucao = $this->mapaGrauInstrucao[$ultimoRegistro->tpinstrucao];
        }
        return $ultimoRegistro;
    }

    function valorPorExtenso($valor)
    {
        $formatter = new NumberFormatter('pt_BR', NumberFormatter::SPELLOUT);

        $inteiro = floor($valor);
        $centavos = round(($valor - $inteiro) * 100);

        $texto = $formatter->format($inteiro) . ' reais';

        if ($centavos > 0) {
            $texto .= ' e ' . $formatter->format($centavos) . ' centavos';
        }

        return mb_strtoupper($texto);
    }

    public function store(Request $request)
    {
        $request->validate([
            'titulo' => 'required',
            'grupo_id' => 'required|integer|exists:tbgrupo,id',
            'documento' => 'required|file|mimes:pdf,docx|max:10240',
            'assinatura_rep_legal' => 'nullable|integer',
            'matricula_rep_legal' => 'nullable|string'
        ]);

        $this->authorize('create', [Documento::class, $request->grupo_id]);

        $user = Auth::user();

        if (!$user) {
            abort(401);
        }

        DB::beginTransaction();

        try {
            $file = $request->file('documento');
            $extension = $file->extension();

            $hash = hash_file('sha256', $file->getRealPath());

            $path = $file->storeAs(
                'documentos',
                uniqid() . '.' . $extension,
                'public'
            );

            $documento = Documento::create([
                'titulo' => $request->titulo,
                'descricao' => $request->descricao,
                'grupo_id' => $request->grupo_id,
                'documento' => $path,
                'hash_sha256' => $hash,
                'tipo' => strtoupper($extension),
                'created_by' => $user->matricula,
                'status' => 'ATIVO',
                'assinatura_rep_legal' => $request->input('assinatura_rep_legal', 0),
                'matricula_rep_legal' => $request->input('matricula_rep_legal'),
            ]);

            if ($extension === 'docx') {

                $response = Http::withHeaders([
                    'X-API-KEY' => env('PYTHON_API_KEY')
                ])->timeout(10)
                    ->attach(
                        'file',
                        Storage::disk('public')->get($path),
                        'template.docx'
                    )
                    ->post(env('PYTHON_API') . '/parse-template');

                if (!$response->successful()) {
                    throw new \Exception(env('PYTHON_API') . '/parse-template');
                }

                $fields = $response->json();

                // Opcional: Permite sobrescrever o tipo de preenchimento dos campos via Payload
                $overridesPreenchimento = $request->input('preenchimento_campos', []);

                foreach ($fields as $index => $field) {

                    $nomeCampo = $field['name'];
                    
                    // Prioridade: Override da Requisição > Python > Padrão 'MANUAL'
                    $tipoPreenchimento = $overridesPreenchimento[$nomeCampo] 
                        ?? $field['preenchimento'] 
                        ?? 'MANUAL';

                    $campoId = DB::table('tbdocumento_campo')->insertGetId([
                        'documento_id' => $documento->id,
                        'nome' => $nomeCampo,
                        'tipo' => $field['type'],
                        'label' => $field['label'],
                        'obrigatorio' => !empty($field['obrigatorio']) ? 1 : 0,
                        'ordem' => $index,
                        'preenchimento' => $tipoPreenchimento, // 'AUTO', 'MANUAL' (Funcionário) ou 'ASSOCIADOR'
                        'colunas' => isset($field['columns']) ? json_encode($field['columns']) : null,
                    ]);

                    if (!empty($field['options'])) {
                        foreach ($field['options'] as $opt) {
                            DB::table('tbdocumento_campo_opcao')->insert([
                                'campo_id' => $campoId,
                                'valor' => $opt['value'],
                                'label' => $opt['label'],
                            ]);
                        }
                    }
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'data' => $documento
            ], 201);

        } catch (\Exception $e) {

            DB::rollBack();

            if (isset($path)) {
                Storage::disk('public')->delete($path);
            }

            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }


    public function update(Request $request, Documento $documento)
    {
        $request->validate([
            'titulo' => 'required|string',
            'grupo_id' => 'required|integer|exists:tbgrupo,id',
            'documento' => 'nullable|file|mimes:pdf|max:10240'
        ]);

        $this->authorize('create', [Documento::class, $request->grupo_id]);

        $user = Auth::user();

        if (!$user) {
            abort(401);
        }

        if ($request->file('documento')) {

            $path = $request->file('documento')->storeAs(
                'documentos',
                uniqid() . '.' . $request->file('documento')->extension(),
                'public'
            );

            // Inativa o atual
            $documento->status = 'INATIVO';
            $documento->inactivated_at = now();
            $documento->save();

            // Cria novo
            $novoDocumento = Documento::create([
                'titulo' => $request->input('titulo', $documento->titulo),
                'descricao' => $request->input('descricao', $documento->descricao),
                'grupo_id' => $request->input('grupo_id', $documento->grupo_id),
                'documento' => $path,
                'created_by' => $user->matricula ?? $documento->created_by,
                'status' => 'ATIVO',
            ]);

            return response()->json([
                'success' => true,
                'data' => $novoDocumento
            ], 200);
        }

        // Update simples
        $documento->titulo = $request->input('titulo', $documento->titulo);
        $documento->descricao = $request->input('descricao', $documento->descricao);
        $documento->grupo_id = $request->input('grupo_id', $documento->grupo_id);

        $documento->save();

        return response()->json([
            'success' => true,
            'data' => $documento
        ], 200);
    }

    public function index()
    {
        $user = Auth::user();

        $query = Documento::where('status', 'ATIVO')
            ->where('tipo_abrangencia', 'geral')
            ->with('grupo')
            ->withCount(['assinaturas', 'usuarios']);

        // Se NÃO for admin global → filtra pelos grupos
        if ($user->role !== 'ADMIN') {

            $grupos = UsuarioGrupo::where('usuario_matricula', $user->matricula)
                ->pluck('grupo_id');

            $query->whereIn('grupo_id', $grupos);
        }

        $baseUrl = 'https://documentos.api.painel-telecom.com/public';

        $documentos = $query->get()->map(function ($doc) use ($baseUrl) {

            $doc->documento = $baseUrl . Storage::url($doc->documento);
            return $doc;
        });

        return response()->json($documentos);
    }

    public function assinados()
    {
        $user = Auth::user();

        abort_unless($user, 403);

        $dados = UsuarioDocumento::query()
            ->from('tbusuario_documento as tud')
            ->join(
                'tbdocumento as td',
                'td.id',
                '=',
                'tud.documento_id'
            )
            ->join(
                'bdcorp.tbfuncionario as tf',
                'tf.matricula',
                '=',
                'tud.usuario_matricula'
            )
            ->join('tbassinatura as ta', function ($join) {
                $join->on(
                    'ta.usuario_matricula',
                    '=',
                    'tud.usuario_matricula'
                )->on(
                    'ta.documento_id',
                    '=',
                    'tud.documento_id'
                );
            })
            ->where('tud.status', 'ATIVO')
            ->where('td.status', 'ATIVO')
            ->select([
                'tud.id as usuario_documento_id',
                'tud.usuario_matricula as matricula',
                'tf.nome',
                'tf.ccusto as centro_custo',
                'td.id as documento_id',
                'td.titulo as documento',
                'tud.created_at as associado_em',
                'ta.id as assinatura_id',
                'ta.created_at as assinado_em',
            ])

            ->orderBy('td.titulo')
            ->orderBy('tf.nome')
            ->get();

        return response()->json($dados);
    }

    public function naoAssinados()
    {
        $user = Auth::user();

        abort_unless($user, 403);

        $dados = UsuarioDocumento::query()
            ->from('tbusuario_documento as tud')
            ->join('tbdocumento as td', 'td.id', '=', 'tud.documento_id')
            ->join(
                'bdcorp.tbfuncionario as tf',
                'tf.matricula',
                '=',
                'tud.usuario_matricula'
            )
            ->leftJoin('tbassinatura as ta', function ($join) {
                $join->on(
                    'ta.usuario_matricula',
                    '=',
                    'tud.usuario_matricula'
                )->on(
                    'ta.documento_id',
                    '=',
                    'tud.documento_id'
                );
            })
            ->whereNull('ta.id')
            ->where('tud.status', 'ATIVO')
            ->where('td.status', 'ATIVO')
            ->select([
                'tud.id as usuario_documento_id',
                'tud.usuario_matricula as matricula',
                'tf.nome',
                'tf.ccusto as centro_custo',
                'td.id as documento_id',
                'td.titulo as documento',
                'tud.created_at as associado_em',
                DB::raw('NULL as assinatura_id'),
                DB::raw('NULL as assinado_em'),
            ])

            ->orderBy('td.titulo')
            ->orderBy('tf.nome')
            ->get();

        return response()->json($dados);
    }

    public function documentosInativos()
    {
        $user = Auth::user();

        $query = Documento::where('status', 'INATIVO')
            ->with('grupo')
            ->withCount(['assinaturas', 'usuarios']);

        // Se NÃO for admin global → filtra pelos grupos
        if ($user->role !== 'ADMIN') {

            $grupos = UsuarioGrupo::where('usuario_matricula', $user->matricula)
                ->pluck('grupo_id');

            $query->whereIn('grupo_id', $grupos);
        }

        $baseUrl = 'https://documentos.api.painel-telecom.com/public';

        $documentos = $query->get()->map(function ($doc) use ($baseUrl) {

            $doc->documento = $baseUrl . Storage::url($doc->documento);
            return $doc;
        });

        return response()->json($documentos);
    }

    public function show(Documento $documento)
    {
        $this->authorize('view', $documento);

        // Substitui a matrícula pelo nome do funcionário que criou
        $documento->created_by_nome = Funcionario::where('matricula', $documento->created_by)->value('nome');

        // Gera a URL completa do arquivo
        $baseUrl = 'https://documentos.api.painel-telecom.com/public';
        $documento->documento_url = $baseUrl . Storage::url($documento->documento);

        // Carrega apenas os campos que dependem do preenchimento do Associador
        $camposAssociador = DB::table('tbdocumento_campo')
            ->where('documento_id', $documento->id)
            ->where('preenchimento', 'ASSOCIADOR')
            ->orderBy('ordem', 'asc')
            ->get();

        // Mapeia e traz as opções (caso existam campos como radio/select/checkbox)
        $camposAssociador->transform(function ($campo) {
            $campo->opcoes = DB::table('tbdocumento_campo_opcao')
                ->where('campo_id', $campo->id)
                ->get();

            // Decode do JSON de colunas (caso utilize tabelas/grids)
            if (!empty($campo->colunas)) {
                $campo->colunas = json_decode($campo->colunas);
            }

            return $campo;
        });

        // Anexa a lista de campos ao documento retornado
        $documento->campos_associador = $camposAssociador;

        return response()->json($documento);
    }

    public function destroy(Documento $documento)
    {
        $this->authorize('delete', $documento);

        $documento->update([
            'status' => 'INATIVO',
            'inactivated_at' => now()
        ]);

        return response()->noContent();
    }

    public function meDocumentos()
    {
        $matricula = Auth::user()->matricula;

        $grupos = UsuarioGrupo::where('usuario_matricula', $matricula)
            ->pluck('grupo_id');

        $documentos = Documento::where('status', 'ATIVO')
            ->whereIn('grupo_id', $grupos)
            ->withCount(['assinaturas', 'usuarios'])
            ->get();

        return response()->json($documentos);
    }

    public function meDocumentosPendentes()
    {
        $matricula = Auth::user()->matricula;
        $documentos_id = UsuarioDocumento::where('usuario_matricula', $matricula)
            ->pluck('documento_id');

        $query = Documento::where('status', 'ATIVO')
            ->whereIn('id', $documentos_id)
            ->whereDoesntHave('assinaturas', function ($query) use ($matricula) {
                $query->where('usuario_matricula', $matricula);
            })
            ->withCount(['assinaturas', 'usuarios']);

        $baseUrl = 'https://documentos.api.painel-telecom.com/public';

        $documentos = $query->get()->map(function ($doc) use ($baseUrl) {
            $doc->documento = $baseUrl . Storage::url($doc->documento);
            return $doc;
        });

        foreach ($documentos as $documento) {

            if ($documento->tipo != "DOCX") {

                $documento['preencher'] = false;
                $documento['preenchido'] = false;
            } else {

                // Total de campos manuais
                $totalCampos = DB::table('tbdocumento_campo')
                    ->where('documento_id', $documento->id)
                    ->where('preenchimento', 'MANUAL')
                    ->count();

                if ($totalCampos == 0) {

                    $documento['preencher'] = false;
                    $documento['preenchido'] = true;
                } else {

                    $documento['preencher'] = true;

                    // Total de respostas desses campos
                    $totalRespostas = DB::table('tbdocumento_resposta_item')
                        ->join('tbusuario_documento', 'tbusuario_documento.id', '=', 'tbdocumento_resposta_item.usuario_documento_id')
                        ->join('tbdocumento_campo', 'tbdocumento_campo.id', '=', 'tbdocumento_resposta_item.campo_id')
                        ->where('tbusuario_documento.usuario_matricula', $matricula)
                        ->where('tbdocumento_campo.documento_id', $documento->id)
                        ->where('tbdocumento_campo.preenchimento', 'MANUAL')
                        ->count();

                    $documento['preenchido'] = ($totalCampos == $totalRespostas);
                }
            }
        }

        return response()->json($documentos);
    }

    public function meDocumentosAssinados()
    {
        $matricula = Auth::user()->matricula;

        $documentos_id = UsuarioDocumento::where('usuario_matricula', $matricula)
            ->pluck('documento_id');

        $query = Documento::where('status', 'ATIVO')
            ->whereIn('id', $documentos_id)
            ->whereHas('assinaturas', function ($query) use ($matricula) {
                $query->where('usuario_matricula', $matricula)->where('status', "ATIVA");
            })
            ->withCount(['assinaturas', 'usuarios']);

        $baseUrl = 'https://documentos.api.painel-telecom.com/public';

        $documentos = $query->get()->map(function ($doc) use ($baseUrl, $matricula) {
            $doc->documento = $baseUrl . '/api/assinatura-documentos/documentos/' . $doc->id . '/assinatura/' . $matricula;
            return $doc;
        });

        return response()->json($documentos);
    }

    public function salvarRespostas(Request $request, Documento $documento)
    {
        $matricula = Auth::user()->matricula;

        // 🔵 pega vínculo usuário-documento
        $usuarioDocumento = UsuarioDocumento::where([
            'documento_id' => $documento->id,
            'usuario_matricula' => $matricula,
        ])->first();

        // cria se não existir
        if (!$usuarioDocumento) {
            return response()->json([
                'message' => 'Você não está vinculado a esse documento.'
            ], 403);
        }

        // 🔒 valida assinatura corretamente
        $assinou = Assinatura::where([
            'documento_id' => $documento->id,
            'usuario_matricula' => $matricula,
        ])->exists();

        if ($assinou) {
            return response()->json([
                'message' => 'Você já assinou este documento e não pode alterá-lo.'
            ], 403);
        }

        $respostas = $request->input('respostas', []);

        DB::transaction(function () use ($usuarioDocumento, $respostas) {

            foreach ($respostas as $resposta) {

                DB::table('tbdocumento_resposta_item')->updateOrInsert(
                    [
                        'usuario_documento_id' => $usuarioDocumento->id,
                        'campo_id' => $resposta['campo_id'],
                    ],
                    [
                        'valor_texto' => $resposta['valor_texto'] ?? null,
                        'valor_opcao' => $resposta['valor_opcao'] ?? null,
                    ]
                );
            }
        });

        return response()->json([
            'message' => 'Respostas salvas com sucesso'
        ]);
    }

    public function getFields(Documento $documento, $matricula)
    {
        $this->authorize('view', $documento);

        $cpf = Funcionario::where('matricula', $matricula)->value('cpf');

        // 🔹 Busca campos
        $campos = DB::table('tbdocumento_campo')
            ->where('documento_id', $documento->id)
            ->where('preenchimento', 'MANUAL')
            ->orderBy('ordem')
            ->get();

        $usuarioDocumento = UsuarioDocumento::where([
            'documento_id' => $documento->id,
            'usuario_matricula' => $matricula,
        ])->first();
        $respostas = [];

        if ($usuarioDocumento) {
            $respostas = DB::table('tbdocumento_resposta_item')
                ->where('usuario_documento_id', $usuarioDocumento->id)
                ->get()
                ->keyBy('campo_id'); // 🔥 isso facilita MUITO
        }

        $resultado = [];

        $resultado = $campos->map(function ($campo) use ($respostas) {

            $resposta = $respostas[$campo->id] ?? null;

            $item = [
                'campo_id' => $campo->id,
                'name' => $campo->nome,
                'type' => $campo->tipo,
                'label' => $campo->label,
                'required' => $campo->obrigatorio
            ];

            // 🟢 AUTO

            // 🔵 MANUAL → agora com resposta
            if ($campo->preenchimento === 'MANUAL') {

                if ($resposta) {
                    $item['value'] = $resposta->valor_texto ?? $resposta->valor_opcao;
                }
            }

            // 🔘 opções (radio / checkbox)
            if (in_array($campo->tipo, ['radio', 'checkbox'])) {

                $item['options'] = DB::table('tbdocumento_campo_opcao')
                    ->where('campo_id', $campo->id)
                    ->get()
                    ->map(function ($opt) {
                        return [
                            'label' => $opt->label,
                            'value' => $opt->valor,
                        ];
                    })
                    ->values();
            }

            return $item;
        });

        return response()->json([
            'documento' => [
                'id' => $documento->id,
                'titulo' => $documento->titulo,
                'descricao' => $documento->descricao,
            ],
            'campos' => $resultado
        ]);
    }

    public function preview(Documento $documento, $matricula)
    {
        $tempDocx = null;
        $tempPdf = null;
        $profilePath = null;

        try {
            // 🔎 Busca vínculo do usuário com o documento
            $usuarioDocumento = UsuarioDocumento::where([
                'documento_id' => $documento->id,
                'usuario_matricula' => $matricula,
            ])->first();

            if (!$usuarioDocumento) {
                throw new \Exception('Usuário não vinculado ao documento');
            }

            $extensao = pathinfo($documento->documento, PATHINFO_EXTENSION);

            // Se não for DOCX, retorna o arquivo original diretamente
            if (strtolower($extensao) !== 'docx') {
                return response()->file(Storage::disk('public')->path($documento->documento));
            }

            // 📝 Busca as respostas salvas indexadas pelo ID do campo
            $respostas = DB::table('tbdocumento_resposta_item')
                ->where('usuario_documento_id', $usuarioDocumento->id)
                ->get()
                ->keyBy('campo_id');

            // 👤 Busca informações do funcionário
            $funcionario = Funcionario::where('matricula', $matricula)->first();

            // 🔥 IDENTIFICA QUAIS CAMPOS AUTO SÃO NECESSÁRIOS
            $camposAutoNomes = DB::table('tbdocumento_campo')
                ->where('documento_id', $documento->id)
                ->where('preenchimento', 'AUTO')
                ->pluck('nome')
                ->toArray();

            // 🔥 BUSCA APENAS OS CAMPOS NECESSÁRIOS DO ALTERDATA
            $userInfos = null;
            if (!empty($camposAutoNomes)) {
                $userInfos = $this->getAlterdataInfo($funcionario->cpf, $camposAutoNomes);
            }

            // Adiciona valor por extenso se necessário
            if ($userInfos && isset($userInfos->vlsalariobase_num)) {
                $userInfos->vlsalariobase_extenso = $this->valorPorExtenso($userInfos->vlsalariobase_num);
            }

            // 🧩 Busca e estrutura os campos do documento e suas opções
            $camposRaw = DB::table('tbdocumento_campo')
                ->where('tbdocumento_campo.documento_id', $documento->id)
                ->leftJoin(
                    'tbdocumento_campo_opcao',
                    'tbdocumento_campo.id',
                    '=',
                    'tbdocumento_campo_opcao.campo_id'
                )
                ->select('tbdocumento_campo.*', 'tbdocumento_campo_opcao.valor as opcao')
                ->get();

            $campos = [];
            foreach ($camposRaw as $item) {
                if (!isset($campos[$item->id])) {
                    $campos[$item->id] = $item;
                    $campos[$item->id]->opcoes = [];
                }
                if ($item->opcao) {
                    $campos[$item->id]->opcoes[] = $item->opcao;
                }
            }

            // 🧠 Montagem do payload para o serviço de renderização (Python)
            $payload = [
                'text' => [],
                'choices' => [],
                'choices_options' => [],
                'options' => [],
                'options_options' => [],
                'array' => [],
            ];
            foreach ($campos as $campo) {
                $opcoes = $campo->opcoes ?? [];
                $tipo = strtoupper($campo->tipo);
                $resposta = $respostas[$campo->id] ?? ' ';

                // 1. TRATAMENTO PARA CAMPOS AUTO
                if ($campo->preenchimento === 'AUTO') {
                    if ($tipo === 'ARRAY') {
                        // Decodifica as colunas que salvamos no parse-template
                        $colunas = json_decode($campo->colunas, true) ?? [];
                        $listaPareada = [];

                        // Aqui você deve buscar a lista de transportes do Alterdata
                        // Supondo que $userInfos->transportes traga a lista bruta
                        $dadosBrutos = $userInfos->{$campo->nome} ?? [];

                        foreach ($dadosBrutos as $dado) {
                            $item = [];
                            foreach ($colunas as $nomeColuna => $configColuna) {
                                $item[$nomeColuna] = $dado[$nomeColuna] ?? " ";
                            }
                            $listaPareada[] = $item;
                        }
                        $payload['array'][$campo->nome] = $listaPareada;
                    } else {
                        // Campo simples (texto)
                        $payload['text'][$campo->nome] = $userInfos->{$campo->nome} ?? ' ';
                    }
                    continue;
                }

                // 2. TRATAMENTO PARA CAMPOS MANUAIS (Respostas do Usuário)
                if ($tipo === 'ARRAY') {
                    // Se for manual, as respostas vêm da tabela de itens de resposta
                    // Geralmente salva como JSON no valor_texto ou em tabela relacionada
                    $payload['text'][$campo->nome] = json_decode($resposta->valor_texto ?? '[]', true);
                } elseif ($tipo === 'TEXT') {
                    $payload['text'][$campo->nome] = $resposta->valor_texto ?? ' ';
                } elseif ($tipo === 'RADIO') {
                    $payload['choices'][$campo->nome] = $resposta->valor_opcao ?? null;
                    $payload['choices_options'][$campo->nome] = $opcoes;
                } elseif ($tipo === 'CHECKBOX') {
                    $valor = $resposta->valor_opcao ?? [];
                    if (is_string($valor))
                        $valor = explode(',', $valor);

                    $payload['options'][$campo->nome] = $valor;
                    $payload['options_options'][$campo->nome] = $opcoes;
                }
            }

            // Cast para objeto para garantir estrutura JSON correta
            $payload = array_map(fn($item) => (object) $item, $payload);
            // 📡 Chamada à API Python para gerar o DOCX preenchido
            unset($payload['text']->ftfuncionario);
            unset($payload['choices']->ftfuncionario);
            unset($payload['options']->ftfuncionario);
            $httpRequest = Http::withHeaders(['X-API-KEY' => env('PYTHON_API_KEY')])
                ->timeout(30)
                ->asMultipart()
                ->attach(
                    'file',
                    Storage::disk('public')->get($documento->documento),
                    'template.docx'
                );

            // 🔥 VERIFICA SE EXISTE FOTO E ADICIONA COMO ANEXO
            if (isset($userInfos->ftfuncionario) && !empty($userInfos->ftfuncionario)) {
                // Decodifica a imagem base64
                $fotoData = base64_decode($userInfos->ftfuncionario);

                // Cria um arquivo temporário
                $tempFoto = tmpfile();
                fwrite($tempFoto, $fotoData);
                $tempPath = stream_get_meta_data($tempFoto)['uri'];

                // Anexa a imagem à requisição
                $httpRequest->attach(
                    'foto',  // Nome do campo que o Python espera
                    file_get_contents($tempPath),
                    'foto.jpg'  // ou 'foto.png' dependendo do formato
                );

                // Fecha e remove o arquivo temporário
                fclose($tempFoto);
            }

            // Envia a requisição com os dados
            $response = $httpRequest->post(env('PYTHON_API') . '/render-template', [
                'data' => json_encode($payload)
            ]);
            if (!$response->successful()) {
                throw new \Exception("Erro na API de renderização: " . $response->body());
            }

            // 📄 Salva DOCX temporário
            $tempDocx = storage_path('app/temp_' . uniqid() . '.docx');
            file_put_contents($tempDocx, $response->body());

            $tempPdf = str_replace('.docx', '.pdf', $tempDocx);

            // 🔥 Conversão para PDF via LibreOffice Headless
            putenv('HOME=/tmp');
            $profilePath = sys_get_temp_dir() . "/libreoffice_profile_" . uniqid();
            $userProfile = escapeshellarg("file://" . $profilePath);

            $cmd = "libreoffice -env:UserInstallation=$userProfile --headless --convert-to pdf --outdir "
                . escapeshellarg(dirname($tempDocx)) . " "
                . escapeshellarg($tempDocx);

            exec($cmd, $output, $returnCode);

            if ($returnCode !== 0 || !file_exists($tempPdf)) {
                throw new \Exception('Erro ao converter documento para PDF');
            }

            // 📄 Retorno do PDF para o navegador
            return response()->file($tempPdf, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'inline; filename=preview.pdf'
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        } finally {
            // 🧹 Limpeza de arquivos e perfis temporários
            if ($tempDocx && file_exists($tempDocx)) {
                @unlink($tempDocx);
            }

            if ($profilePath && is_dir($profilePath)) {
                exec('rm -rf ' . escapeshellarg($profilePath));
            }
        }
    }

    public function gerarDocumento(Documento $documento, $matricula)
    {
        try {
            // ⏱️ Query 1: Buscar usuário documento
            $usuarioDocumento = UsuarioDocumento::where([
                'documento_id' => $documento->id,
                'usuario_matricula' => $matricula,
            ])
                ->with('assinaturas')
                ->first();

            if (!$usuarioDocumento) {
                throw new \Exception('Usuário não vinculado ao documento');
            }

            // 🔒 verifica assinatura
            $assinado = $usuarioDocumento->assinado;

            if (!$assinado) {
                throw new \Exception('Documento precisa estar assinado');
            }

            // Buscar funcionário para dados da assinatura
            $funcionario = Funcionario::where('matricula', $matricula)->first();

            // Verifica se o arquivo PDF existe
            $pdfPath = storage_path('app/public/' . $usuarioDocumento->assinatura->documento_pdf);

            if (!file_exists($pdfPath)) {
                throw new \Exception('Arquivo PDF do documento não encontrado');
            }

            // --- INÍCIO DA MANIPULAÇÃO FPDI ---
            $pdf = new Fpdi();

            // Importa as páginas do arquivo PDF existente
            $pageCount = $pdf->setSourceFile($pdfPath);
            for ($i = 1; $i <= $pageCount; $i++) {
                $tpl = $pdf->importPage($i);
                $size = $pdf->getTemplateSize($tpl);
                $pdf->AddPage($size['orientation'], [$size['width'], $size['height']]);
                $pdf->useTemplate($tpl);
            }
            $pdf->AddPage($size['orientation'], [$size['width'], $size['height']]);

            $pageWidth = $pdf->GetPageWidth();
            $pageHeight = $pdf->GetPageHeight();
            $marginX = 20;
            $pdf->SetMargins($marginX, 0);
            $usableWidth = $pageWidth - ($marginX * 2);

            // Paleta
            $corPrimaria = [30, 41, 59];   // slate-800
            $corSecundaria = [100, 116, 139]; // slate-500
            $corFundoCard = [248, 250, 252]; // slate-50
            $corBorda = [203, 213, 225]; // slate-300

            // ===== Cabeçalho com faixa colorida =====
            $pdf->SetFillColor(...$corPrimaria);
            $pdf->Rect(0, 0, $pageWidth, 28, 'F');

            $pdf->SetTextColor(255, 255, 255);
            $pdf->SetFont('Arial', 'B', 16);
            $pdf->SetXY(0, 9);
            $pdf->Cell(0, 10, utf8_decode('VALIDADE DO DOCUMENTO'), 0, 1, 'C');

            $pdf->SetFont('Arial', '', 9);
            $pdf->SetXY(0, 18);
            $pdf->Cell(0, 6, utf8_decode('Este documento possui validade jurídica'), 0, 1, 'C');

            $pdf->SetTextColor(0, 0, 0);
            $pdf->SetY(40);

            // ===== Texto explicativo =====
            $pdf->SetFont('Arial', '', 10);
            $pdf->SetTextColor(...$corSecundaria);

            $textoValidacao =
                "A autenticidade deste documento pode ser verificada através do QR Code abaixo.\n\n" .
                "Ao escanear o código, você será direcionado para a página oficial de validação, " .
                "onde poderá confirmar a integridade e autenticidade do documento.";

            $pdf->SetX($marginX);
            $pdf->MultiCell($usableWidth, 6, utf8_decode($textoValidacao), 0, 'C');

            $pdf->Ln(6);
            $pdf->SetTextColor(0, 0, 0);

            // ===== Cartão com informações do documento =====
            $cardX = $marginX;
            $cardY = $pdf->GetY();
            $cardW = $usableWidth;

            $linhasInfo = [
                ['Título', $documento->titulo],
                ['Matrícula', $matricula],
                ['Data de Emissão', date('d/m/Y H:i:s')],
                ['Assinado em', date('d/m/Y \à\s H:i', strtotime($usuarioDocumento->assinatura->created_at))],
            ];

            $rowHeight = 5;
            $cardH = 20 + (count($linhasInfo) * $rowHeight);

            $pdf->SetFillColor(...$corFundoCard);
            $pdf->SetDrawColor(...$corBorda);
            $pdf->Rect($cardX, $cardY, $cardW, $cardH, 'DF'); // se não houver RoundedRect, usar Rect($cardX,$cardY,$cardW,$cardH,'DF')

            $pdf->SetXY($cardX, $cardY + 5);
            $pdf->SetFont('Arial', 'B', 11);
            $pdf->Cell($cardW, 6, utf8_decode('Informações do Documento'), 0, 1, 'C');

            $labelW = $cardW * 0.38;
            $valueW = $cardW - $labelW;
            $y = $cardY + 15;

            foreach ($linhasInfo as [$label, $valor]) {
                $pdf->SetXY($cardX + 10, $y);
                $pdf->SetFont('Arial', 'B', 9);
                $pdf->SetTextColor(...$corSecundaria);
                $pdf->Cell($labelW, $rowHeight, utf8_decode($label . ':'), 0, 0, 'L');

                $pdf->SetFont('Arial', '', 9);
                $pdf->SetTextColor(0, 0, 0);
                $pdf->Cell($valueW - 10, $rowHeight, utf8_decode($valor), 0, 1, 'L');

                $y += $rowHeight;
            }

            $pdf->SetY($cardY + $cardH + 10);

            // ===== QR Code =====
            $urlValidacao = "https://documentos.api.painel-telecom.com/assinatura-termos" .
                '/validar-documento/' .
                $usuarioDocumento->assinatura->uuid;

            $qrCodeWidth = 55;
            $qrCodeHeight = 55;
            $qrPadding = 6;

            $qrBoxW = $qrCodeWidth + ($qrPadding * 2);
            $qrBoxH = $qrCodeHeight + ($qrPadding * 2) + 8; // espaço extra pra legenda
            $qrBoxX = ($pageWidth - $qrBoxW) / 2;
            $qrBoxY = $pdf->GetY();

            $pdf->SetDrawColor(...$corBorda);
            $pdf->SetFillColor(255, 255, 255);
            $pdf->Rect($qrBoxX, $qrBoxY, $qrBoxW, $qrBoxH, 'DF');

            $qrCodeX = $qrBoxX + $qrPadding;
            $qrCodeY = $qrBoxY + $qrPadding;

            $qrCodePath = storage_path('app/temp_qrcode_' . uniqid() . '.png');

            try {
                \Log::info('Iniciando geração QR Code');

                $qrCode = \QrCode::format('png')
                    ->size(500)
                    ->margin(2)
                    ->generate($urlValidacao);

                file_put_contents($qrCodePath, $qrCode);

                if (!file_exists($qrCodePath) || filesize($qrCodePath) === 0) {
                    throw new \Exception('QR Code não foi gerado corretamente.');
                }

                $pdf->Image($qrCodePath, $qrCodeX, $qrCodeY, $qrCodeWidth, $qrCodeHeight, 'PNG');

                unlink($qrCodePath);
            } catch (\Throwable $e) {
                \Log::error('Erro QR Code', [
                    'mensagem' => $e->getMessage(),
                    'arquivo' => $e->getFile(),
                    'linha' => $e->getLine(),
                    'trace' => $e->getTraceAsString(),
                ]);
            }

            $pdf->SetFont('Arial', 'I', 8);
            $pdf->SetTextColor(...$corSecundaria);
            $pdf->SetXY($qrBoxX, $qrCodeY + $qrCodeHeight + 2);
            $pdf->Cell($qrBoxW, 5, utf8_decode('Escaneie para validar'), 0, 1, 'C');

            $pdf->SetTextColor(0, 0, 0);
            $pdf->SetY($qrBoxY + $qrBoxH + 10);

            // ===== Instruções em passos numerados =====
            $pdf->SetFont('Arial', 'B', 10);
            $pdf->Cell(0, 6, utf8_decode('Para validar este documento'), 0, 1, 'C');
            $pdf->Ln(2);

            $passos = [
                '1. Escaneie o QR Code acima',
                '2. Acesse a página de validação',
                '3. Confirme a autenticidade do documento',
            ];

            $pdf->SetFont('Arial', '', 9);
            foreach ($passos as $passo) {
                $pdf->Cell(0, 5, utf8_decode($passo), 0, 1, 'C');
            }

            // ===== Rodapé fixo =====
            $pdf->SetDrawColor(...$corBorda);
            $pdf->Line($marginX, $pageHeight - 30, $pageWidth - $marginX, $pageHeight - 30);

            $pdf->SetY($pageHeight - 27);
            $pdf->SetFont('Arial', 'I', 8);
            $pdf->SetTextColor(...$corSecundaria);
            $pdf->Cell(0, 5, utf8_decode('Documento assinado digitalmente - ID: ' . $documento->id), 0, 1, 'C');

            // ===== Saída PDF =====
            $nomeDocumento = $documento->titulo . '-' . $matricula . '.pdf';

            return response($pdf->Output('S'))
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'inline; filename="' . $nomeDocumento . '"');
        } catch (\Exception $e) {

            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function gerarConteudoPdfSigned(
        Documento $documento,
        UsuarioDocumento $usuarioDocumento,
        Funcionario $funcionario,
        string $pathImagemAssinatura,
        \DateTimeInterface $dataAssinatura,
        ?float $latitude = null,
        ?float $longitude = null
    ): string {
        $tempFiles = [];

        try {
            $extensao = strtolower(pathinfo($documento->documento, PATHINFO_EXTENSION));

            // --- PARTE A: GERAÇÃO DO PDF BASE ---
            if ($extensao === 'docx') {
                $camposAutoNomes = DB::table('tbdocumento_campo')
                    ->where('documento_id', $documento->id)
                    ->where('preenchimento', 'AUTO')
                    ->pluck('nome')
                    ->toArray();

                $userInfos = null;
                if (!empty($camposAutoNomes)) {
                    $userInfos = $this->getAlterdataInfo($funcionario->cpf, $camposAutoNomes);
                }

                $camposRaw = DB::table('tbdocumento_campo')
                    ->where('tbdocumento_campo.documento_id', $documento->id)
                    ->leftJoin('tbdocumento_campo_opcao', 'tbdocumento_campo.id', '=', 'tbdocumento_campo_opcao.campo_id')
                    ->select('tbdocumento_campo.*', 'tbdocumento_campo_opcao.valor as opcao')
                    ->get();

                $campos = [];
                foreach ($camposRaw as $item) {
                    if (!isset($campos[$item->id])) {
                        $campos[$item->id] = $item;
                        $campos[$item->id]->opcoes = [];
                    }
                    if ($item->opcao) {
                        $campos[$item->id]->opcoes[] = $item->opcao;
                    }
                }
                $campos = array_values($campos);

                $respostas = DB::table('tbdocumento_resposta_item')
                    ->where('usuario_documento_id', $usuarioDocumento->id)
                    ->get()
                    ->keyBy('campo_id');

                $payload = [
                    'text' => [],
                    'choices' => [],
                    'choices_options' => [],
                    'options' => [],
                    'options_options' => []
                ];

                foreach ($campos as $campo) {
                    $opcoes = $campo->opcoes ?? [];
                    $tipo = strtoupper($campo->tipo);
                    $resposta = $respostas[$campo->id] ?? null;

                    if ($campo->preenchimento === 'AUTO') {
                        if ($tipo === 'ARRAY') {
                            $colunas = json_decode($campo->colunas, true) ?? [];
                            $listaPareada = [];
                            $dadosBrutos = $userInfos->{$campo->nome} ?? [];
                            foreach ($dadosBrutos as $dado) {
                                $item = [];
                                foreach ($colunas as $nomeColuna => $configColuna) {
                                    $item[$nomeColuna] = $dado[$nomeColuna] ?? " ";
                                }
                                $listaPareada[] = $item;
                            }
                            $payload['text'][$campo->nome] = $listaPareada;
                        } else {
                            $payload['text'][$campo->nome] = $userInfos->{$campo->nome} ?? null;
                        }
                        continue;
                    }

                    if ($tipo === 'ARRAY') {
                        $payload['text'][$campo->nome] = json_decode($resposta->valor_texto ?? '[]', true);
                    } elseif ($tipo === 'TEXT') {
                        $payload['text'][$campo->nome] = $resposta->valor_texto ?? null;
                    } elseif ($tipo === 'RADIO') {
                        $payload['choices'][$campo->nome] = $resposta->valor_opcao ?? null;
                        $payload['choices_options'][$campo->nome] = $opcoes;
                    } elseif ($tipo === 'CHECKBOX') {
                        $valor = $resposta->valor_opcao ?? [];
                        if (is_string($valor))
                            $valor = explode(',', $valor);
                        $payload['options'][$campo->nome] = $valor;
                        $payload['options_options'][$campo->nome] = $opcoes;
                    }
                }

                $payload['choices'] = (object) $payload['choices'];
                $payload['choices_options'] = (object) $payload['choices_options'];
                $payload['options'] = (object) $payload['options'];
                $payload['options_options'] = (object) $payload['options_options'];
                $payload['text'] = (object) $payload['text'];
                // Remove a imagem do payload antes de enviar para o Python
                unset($payload['text']->ftfuncionario);
                unset($payload['choices']->ftfuncionario);
                unset($payload['options']->ftfuncionario);
                // Chamada API Python
                $request = Http::withHeaders(['X-API-KEY' => env('PYTHON_API_KEY')])
                    ->timeout(30)
                    ->asMultipart()
                    ->attach('file', Storage::disk('public')->get($documento->documento), 'template.docx');

                // Se tiver foto, envia separadamente
                if (isset($payload['text']->ftfuncionario) && !empty($payload['text']->ftfuncionario)) {
                    $fotoBase64 = $payload['text']->ftfuncionario;
                    unset($payload['text']->ftfuncionario);

                    // Decodifica a imagem base64 para enviar como arquivo
                    $fotoData = base64_decode($fotoBase64);
                    $fotoTempPath = tempnam(sys_get_temp_dir(), 'foto') . '.png';
                    file_put_contents($fotoTempPath, $fotoData);

                    $request->attach('foto', file_get_contents($fotoTempPath), 'foto.png');

                    unlink($fotoTempPath);
                }

                // Envia a requisição
                $response = $request->post(env('PYTHON_API') . '/render-template', [
                    'data' => json_encode($payload)
                ]);
                if (!$response->successful()) {
                    throw new \Exception("Erro na renderização DOCX: " . $response->body());
                }

                $tempDocx = storage_path('app/temp_' . uniqid() . '.docx');
                file_put_contents($tempDocx, $response->body());
                $tempFiles[] = $tempDocx;

                putenv('HOME=/tmp');
                $pdfPath = $this->convertDocxToPdf($tempDocx);
                $tempFiles[] = $pdfPath;
            } else {
                $pdfPath = Storage::disk('public')->path($documento->documento);
            }

            // --- PARTE B: PROCESSAMENTO FPDI E PÁGINA DE ASSINATURA ---
            $pdf = new Fpdi();
            $pageCount = $pdf->setSourceFile($pdfPath);

            $lastPageSize = null;

            for ($i = 1; $i <= $pageCount; $i++) {
                $tpl = $pdf->importPage($i);
                $size = $pdf->getTemplateSize($tpl);

                $lastPageSize = $size;

                $pdf->AddPage(
                    $size['orientation'],
                    [$size['width'], $size['height']]
                );

                $pdf->useTemplate($tpl);
            }

            // Página da assinatura com o mesmo tamanho
            $pdf->AddPage(
                $lastPageSize['orientation'],
                [$lastPageSize['width'], $lastPageSize['height']]
            );

            $pageWidth = $pdf->GetPageWidth();
            $marginX = 20;
            $usableWidth = $pageWidth - ($marginX * 2);

            $pdf->SetFont('Arial', 'B', 12);
            $pdf->Cell(0, 10, 'ASSINATURA E AUDITORIA DIGITAL', 0, 1);

            $pdf->SetFont('Arial', '', 10);
            $pdf->MultiCell(
                $usableWidth,
                5,
                utf8_decode("Pelo presente, eu, abaixo identificado(a), assumo todas as responsabilidades descritas neste documento e reconheço ter compreendido integralmente seu conteúdo."),
                0,
                'L'
            );

            $pdf->Ln(10);

            // Rubrica do Funcionario
            $fotoWidth = 60;
            $fotoX = ($pageWidth - $fotoWidth) / 2;
            $rubricaPath = Storage::disk('public')->path('assinaturas/' . $funcionario->matricula . '.png');

            $currentY = $pdf->GetY();
            $pdf->Image($rubricaPath, $fotoX, $pdf->GetY(), $fotoWidth);
            $pdf->SetY($pdf->GetY() + 20);

            $pdf->SetFont('Arial', 'B', 10);
            $pdf->Cell(0, 5, utf8_decode(strtoupper($funcionario->nome)), 0, 1, 'C');

            $pdf->SetFont('Arial', '', 9);
            $pdf->Cell(0, 5, 'CPF: ' . $funcionario->cpf, 0, 1, 'C');

            $pdf->Cell(0, 5, utf8_decode(strtoupper($funcionario->cidade . ' - ' . $funcionario->estado)), 0, 1, 'C');

            $pdf->Cell(0, 5, utf8_decode('Assinado em: ' . $dataAssinatura->format('d/m/Y \à\s H:i:s')), 0, 1, 'C');

            // Latitude e Longitude
            if (!is_null($latitude) && !is_null($longitude)) {
                $pdf->Cell(0, 5, utf8_decode("Geolocalização: Lat {$latitude} | Long {$longitude}"), 0, 1, 'C');
            } else {
                $pdf->Cell(0, 5, utf8_decode("Geolocalização: Não informada"), 0, 1, 'C');
            }
            $pdf->Ln(10);

            $assinaturaWidth = 80;
            $assinaturaX = ($pageWidth - $assinaturaWidth) / 2;
            $fullPathAssinatura = Storage::disk('public')->path($pathImagemAssinatura);

            if (file_exists($fullPathAssinatura) && filesize($fullPathAssinatura) > 0) {
                $info = getimagesize($fullPathAssinatura);
                if ($info) {
                    $tipoReal = $info[2];
                    $formatosValidos = [
                        IMAGETYPE_GIF => 'GIF',
                        IMAGETYPE_JPEG => 'JPEG',
                        IMAGETYPE_PNG => 'PNG'
                    ];

                    if (isset($formatosValidos[$tipoReal])) {
                        $pdf->Image($fullPathAssinatura, $assinaturaX, $pdf->GetY(), $assinaturaWidth, 0, $formatosValidos[$tipoReal]);
                    } else {
                        $pdf->SetFont('Arial', 'I', 8);
                        $pdf->Cell(0, 5, utf8_decode('[Erro: Formato de assinatura não suportado]'), 0, 1, 'C');
                    }
                } else {
                    $pdf->Cell(0, 5, utf8_decode('[Erro: Arquivo de assinatura inválido]'), 0, 1, 'C');
                }
            }

            // Representante Legal (se houver)
            if ($documento->assinatura_rep_legal == 1) {
                list($originalWidth, $originalHeight) = getimagesize($fullPathAssinatura);
                $pdf->Image($fullPathAssinatura, $assinaturaX, $pdf->GetY(), $assinaturaWidth);

                $assinaturaHeight = ($originalHeight / $originalWidth) * $assinaturaWidth;

                // ⏱️ Query 6: Buscar dados do representante legal
                $dadosRepLegal = Funcionario::where('matricula', $documento->matricula_rep_legal)->first();

                $pdf->SetY($pdf->GetY() + $assinaturaHeight + 10);
                $pdf->SetFont('Arial', 'B', 11);
                $pdf->Cell(0, 10, 'Assinatura do Empregador', 0, 1, 'C');

                $fotoWidth = 60;
                $fotoX = ($pageWidth - $fotoWidth) / 2;
                $rubricaLocal = $this->baixarRubrica($documento->matricula_rep_legal);

                $currentY = $pdf->GetY();

                $pdf->Image(
                    $rubricaLocal,
                    $fotoX,
                    $currentY,
                    $fotoWidth
                );

                $pdf->SetY($pdf->GetY() + 20);
                $pdf->SetFont('Arial', 'B', 10);
                $pdf->Cell(0, 5, utf8_decode(strtoupper($dadosRepLegal->nome)), 0, 1, 'C');
                $pdf->SetFont('Arial', '', 9);
                $pdf->Cell(0, 5, 'CPF: ' . $dadosRepLegal->cpf, 0, 1, 'C');
                $pdf->Cell(0, 5, utf8_decode(strtoupper('Rio de Janeiro - Rio de Janeiro')), 0, 1, 'C');
                $pdf->Cell(0, 5, utf8_decode('Assinado em: ' . $dataAssinatura->format('d/m/Y \à\s H:i:s')), 0, 1, 'C');
            }

            return $pdf->Output('S');
        } finally {
            // Limpeza dos arquivos temporários
            foreach ($tempFiles as $file) {
                if (file_exists($file)) {
                    @unlink($file);
                }
            }
        }
    }

    public function validarDocumento(string $uuid)
    {
        $assinatura = Assinatura::with([
            'documento',
            'termo'
        ])
            ->where('uuid', $uuid)
            ->first();


        if (!$assinatura) {
            return response()->json([
                'valido' => false,
                'mensagem' => 'Assinatura inexistente ou inválida.'
            ], 404);
        }


        /*
         * Valida integridade do documento original
         */
        $documentoValido = false;

        if ($assinatura->documento) {

            $arquivo = Storage::disk('public')
                ->path($assinatura->documento->documento);


            if (file_exists($arquivo)) {

                $hashAtual = hash_file(
                    'sha256',
                    $arquivo
                );


                $documentoValido =
                    $hashAtual === $assinatura->documento->hash_sha256;
            }
        }


        /*
         * Valida termo aceito
         */
        $termoValido = false;

        if ($assinatura->termo) {

            $termoValido =
                $assinatura->termo->versao ===
                $assinatura->termo_versao;
        }


        if (!$documentoValido) {

            return response()->json([
                'valido' => false,
                'mensagem' => 'O documento original foi alterado.'
            ], 409);
        }


        if (!$termoValido) {

            return response()->json([
                'valido' => false,
                'mensagem' => 'O termo aceito não corresponde à versão registrada.'
            ], 409);
        }


        return response()->json([

            'valido' => true,


            'documento' => [

                'titulo' =>
                    $assinatura->documento->titulo,

                'tipo' =>
                    $assinatura->documento->tipo,

                /*
                 * Documento publicado
                 */
                'hash_documento' =>
                    $assinatura->documento->hash_sha256,


                /*
                 * PDF final com assinatura aplicada
                 */
                'hash_assinado' =>
                    $assinatura->hash_sha256,

            ],


            'assinatura' => [

                'matricula' =>
                    $assinatura->usuario_matricula,

                'assinado_em' =>
                    $assinatura->assinado_em,

            ],


            'termo' => [

                'titulo' =>
                    $assinatura->termo->titulo,

                'versao' =>
                    $assinatura->termo_versao,

                'conteudo' =>
                    $assinatura->termo->conteudo,

                'hash' =>
                    $assinatura->termo_hash,

                'aceito_em' =>
                    $assinatura->data_aceite,

            ],


            'evidencias' => [

                'ip' =>
                    $assinatura->ip,


                'dispositivo' => [

                    'user_agent' => $assinatura->user_agent,

                    'idioma' => $assinatura->language,

                    'timezone' => $assinatura->timezone,

                    'resolucao' => $assinatura->screen_width &&
                        $assinatura->screen_height
                        ? $assinatura->screen_width . 'x' . $assinatura->screen_height
                        : null,

                    'navegador' => $assinatura->browser['name'] ?? null,
                    'navegador_versao' => $assinatura->browser['version'] ?? null,

                    'sistema_operacional' => $assinatura->os['name'] ?? null,
                    'sistema_operacional_versao' => $assinatura->os['version'] ?? null,

                    'tipo' => $assinatura->device['type'] ?? null,
                    'fabricante' => $assinatura->device['vendor'] ?? null,
                    'modelo' => $assinatura->device['model'] ?? null,

                ],

            ],


            'validacoes' => [

                'documento_integridade' =>
                    true,

                'termo_integridade' =>
                    true,

            ],


            'mensagem' =>
                'Documento válido e assinatura autenticada.'

        ]);
    }
}
