'use client'

import { useState, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog"
import { atribuirUsuarios, desatribuirUsuarios, fetchFuncionariosDisponiveis, fetchFuncionariosVinculados } from "@/services/server/documentos"
import TransferAssignment from "@/components/transfer-assignment"

interface CampoAssociador {
    id: number
    nome: string
    label: string
    tipo: string
    obrigatorio: number
}

interface AtribuirFuncionariosProps {
    id: number
    camposAssociador?: CampoAssociador[]
    onUpdate: () => void
}

export default function AtribuirFuncionarios({
    id,
    camposAssociador = [],
    onUpdate,
}: AtribuirFuncionariosProps) {
    // Estado do Modal
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [loadingSave, setLoadingSave] = useState(false)

    // Armazena temporariamente as alterações pendentes vindas do TransferAssignment
    const [pendencias, setPendencias] = useState<{
        atribuidos: string[]
        desatribuidos: string[]
    }>({ atribuidos: [], desatribuidos: [] })

    // Estado dos valores dos campos
    const [valoresCampos, setValoresCampos] = useState<Record<string, any>>({})
    const [erroValidacao, setErroValidacao] = useState<string | null>(null)

    // MEMORIZAÇÃO DE LOADDATA
    // Previne que o TransferAssignment refaça o fetch a cada render do componente pai
    const handleLoadData = useCallback(async () => {
        const [disponiveis, vinculados] = await Promise.all([
            fetchFuncionariosDisponiveis(String(id)),
            fetchFuncionariosVinculados(String(id)),
        ])

        return {
            left: disponiveis.map((f: any) => ({
                id: f.matricula ?? f.usuario_matricula,
                label: `${f.nome} - (${f.matricula ?? f.usuario_matricula})`,
            })),
            right: vinculados.map((f: any) => ({
                id: f.matricula ?? f.usuario_matricula,
                label: `${f.nome} - (${f.matricula ?? f.usuario_matricula})`,
            })),
        }
    }, [id])

    const handleCampoChange = (nome: string, value: any) => {
        setValoresCampos((prev) => ({
            ...prev,
            [nome]: value,
        }))
        if (erroValidacao) setErroValidacao(null)
    }

    const validarCamposObrigatorios = (): boolean => {
        for (const campo of camposAssociador) {
            if (campo.obrigatorio === 1) {
                const valor = valoresCampos[campo.nome]
                if (!valor || String(valor).trim() === '') {
                    setErroValidacao(`O campo "${campo.label}" é obrigatório.`)
                    return false
                }
            }
        }
        return true
    }

    // Executado quando o usuário clica em 'Salvar' no TransferAssignment
    const handleTransferSave = async (atribuidos: (string | number)[], desatribuidos: (string | number)[]) => {
        const novosAtribuidos = atribuidos as string[]
        const novosDesatribuidos = desatribuidos as string[]

        if (novosAtribuidos.length > 0 && camposAssociador.length > 0) {
            setPendencias({
                atribuidos: novosAtribuidos,
                desatribuidos: novosDesatribuidos,
            })
            setIsModalOpen(true)
        } else {
            await processarAtribuicao(novosAtribuidos, novosDesatribuidos, {})
        }
    }

    // Processa a requisição final para as APIs
    const processarAtribuicao = async (
        atribuidos: string[],
        desatribuidos: string[],
        campos: Record<string, any>
    ) => {
        try {
            setLoadingSave(true)

            if (atribuidos.length > 0) {
                await atribuirUsuarios(id, atribuidos, campos)
            }

            if (desatribuidos.length > 0) {
                await desatribuirUsuarios(id, desatribuidos)
            }

            // Reseta estados e fecha modal
            setIsModalOpen(false)
            setValoresCampos({})
            setErroValidacao(null)
            setPendencias({ atribuidos: [], desatribuidos: [] })

            onUpdate()
        } catch (error) {
            console.error("Erro ao salvar atribuições:", error)
        } finally {
            setLoadingSave(false)
        }
    }

    // Confirmar preenchimento na Modal
    const handleConfirmarModal = async () => {
        if (!validarCamposObrigatorios()) {
            return
        }

        await processarAtribuicao(
            pendencias.atribuidos,
            pendencias.desatribuidos,
            valoresCampos
        )
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Transfer List */}
            <TransferAssignment
                leftTitle="Usuários Disponíveis"
                rightTitle="Usuários Vinculados"
                loadingText="Carregando usuários..."
                loadData={handleLoadData}
                onSave={handleTransferSave}
            />

            {/* Modal de Preenchimento de Informações do Lote */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Informações da Atribuição</DialogTitle>
                        <DialogDescription>
                            Preencha as informações do lote para os {pendencias.atribuidos.length} usuário(s) selecionado(s).
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        {camposAssociador.map((campo) => (
                            <div key={campo.id} className="flex flex-col gap-2">
                                <Label htmlFor={`modal-campo-${campo.id}`} className="text-sm font-medium">
                                    {campo.label} {campo.obrigatorio === 1 && <span className="text-red-500">*</span>}
                                </Label>
                                <Input
                                    id={`modal-campo-${campo.id}`}
                                    type={campo.tipo === 'text' ? 'text' : campo.tipo}
                                    value={valoresCampos[campo.nome] || ''}
                                    onChange={(e) => handleCampoChange(campo.nome, e.target.value)}
                                    placeholder={`Informe ${campo.label.toLowerCase()}`}
                                />
                            </div>
                        ))}

                        {erroValidacao && (
                            <p className="text-xs text-red-500 font-medium mt-1">
                                {erroValidacao}
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsModalOpen(false)}
                            disabled={loadingSave}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            onClick={handleConfirmarModal}
                            disabled={loadingSave}
                        >
                            {loadingSave ? "Salvando..." : "Confirmar e Atribuir"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}