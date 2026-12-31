import { Card, CardContent } from '@/components/ui/card';
import { fetchAssinaturas } from '@/services/server/documentos';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Clock, CheckCircle2 } from 'lucide-react';
import DocumentoClient from './documento-cliente';

interface DocumentoInfoProps {
    documento?: any;
    id: number;
    inativo?: boolean;
}

export default async function AssinaturasTabs({ id, documento, inativo = false }: DocumentoInfoProps) {
    const assinaturas = await fetchAssinaturas(id);

    return (
        <Card className="pb-4">
            <CardContent>
                <Tabs defaultValue={!inativo ? "tab1" : "tab2"} className='flex flex-col'>
                    <TabsList className="w-full justify-start gap-1 bg-transparent border-b border-gray-200 rounded-none p-0 h-auto">
                        {!inativo && (<TabsTrigger
                            value="tab1"
                            className="
                                        flex items-center gap-2 px-4 py-2.5 text-sm font-medium
                                        text-gray-500 rounded-none border-b-2 border-transparent
                                        data-[state=active]:text-blue-600 data-[state=active]:border-b-blue-600
                                        data-[state=active]:bg-transparent data-[state=active]:shadow-none
                                        hover:text-gray-700 transition-colors
                                    "
                        >
                            <Users className="w-4 h-4" />
                            Atribuir Funcionários
                        </TabsTrigger>)
                        }

                        < TabsTrigger
                            value="tab2"
                            className="
                        flex items-center gap-2 px-4 py-2.5 text-sm font-medium
                        text-gray-500 rounded-none border-b-2 border-transparent
                        data-[state=active]:text-amber-600 data-[state=active]:border-b-amber-500
                        data-[state=active]:bg-transparent data-[state=active]:shadow-none
                        hover:text-gray-700 transition-colors
                        "
                        >
                            <Clock className="w-4 h-4" />
                            Assinaturas Pendentes
                        </TabsTrigger>
                        <TabsTrigger
                            value="tab3"
                            className="
                                        flex items-center gap-2 px-4 py-2.5 text-sm font-medium
                                        text-gray-500 rounded-none border-b-2 border-transparent
                                        data-[state=active]:text-green-600 data-[state=active]:border-b-green-500
                                        data-[state=active]:bg-transparent data-[state=active]:shadow-none
                                        hover:text-gray-700 transition-colors
                                    "
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            Assinaturas Realizadas
                        </TabsTrigger>
                    </TabsList>

                    <DocumentoClient
                        id={id}
                        assinaturasInicial={assinaturas}
                        inativo={inativo}
                        camposAssociador={documento?.campos_associador ?? []}
                    />
                </Tabs>
            </CardContent>
        </Card >
    )
}  