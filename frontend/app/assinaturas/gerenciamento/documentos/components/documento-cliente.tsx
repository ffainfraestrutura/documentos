'use client'
import { useMemo, useState } from 'react'
import { TabsContent } from '@/components/ui/tabs'
import AssinaturasPendentes from './assinaturas-pendentes'
import AssinaturasRealizadas from './assinaturas-realizadas'
import AtribuirFuncionarios from './atribuir-funcionarios'

type Props = {
    id: number
    inativo: boolean
    assinaturasInicial: any[]
    camposAssociador?: any[] // Adicionado
}

export default function DocumentoClient({ id, assinaturasInicial, inativo, camposAssociador = [] }: Props) {
    const [assinaturas, setAssinaturas] = useState(assinaturasInicial)

    const assinaturasPendentes = useMemo(
        () => assinaturas.filter((a) => !a.assinado),
        [assinaturas]
    )

    const assinaturasRealizadas = useMemo(
        () => assinaturas.filter((a) => a.assinado),
        [assinaturas]
    )

    async function reloadAssinaturas() {
        const res = await fetch(`/assinatura-termos/api/documentos/${id}/assinaturas`)
        const data = await res.json()
        setAssinaturas(data)
    }

    return (
        <>
            {!inativo && (
                <TabsContent value="tab1" className="mt-4">
                    <AtribuirFuncionarios 
                        id={id} 
                        camposAssociador={camposAssociador} 
                        onUpdate={reloadAssinaturas} 
                    />
                </TabsContent>
            )}

            <TabsContent value="tab2" className="mt-4">
                <AssinaturasPendentes assinaturasPendentes={assinaturasPendentes} />
            </TabsContent>

            <TabsContent value="tab3" className="mt-4">
                <AssinaturasRealizadas assinaturasRealizadas={assinaturasRealizadas} />
            </TabsContent>
        </>
    )
}