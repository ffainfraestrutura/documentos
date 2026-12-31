import { Suspense } from 'react'
import DocumentoInfo from '@/app/assinaturas/gerenciamento/documentos/components/documento-info'
import AssinaturasTabs from '@/app/assinaturas/gerenciamento/documentos/components/assinaturas-tabs'
import { LoadingSkeleton } from '@/components/loading-skeleton'
import { fetchDocumento } from '@/services/server/documentos';

export default async function Page({ params }: any) {
    const { id } = await params
    const documento = await fetchDocumento(id);
    const inativo = documento.status !== 'ATIVO';
    return (
        <div className="flex flex-col gap-4 p-6">
            <Suspense fallback={<LoadingSkeleton />}>
                <DocumentoInfo documento={documento} />
            </Suspense>

            <Suspense fallback={<LoadingSkeleton />}>
                <AssinaturasTabs id={id} documento={documento} inativo={inativo} />
            </Suspense>
        </div>
    )
}