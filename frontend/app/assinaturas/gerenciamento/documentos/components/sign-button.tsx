"use client";

import { useState } from "react";
import Link from "next/link";
import { Signature } from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";


type Props = {
    id: number;
    enabled: boolean;
};


export default function SignButton({
    id,
    enabled
}: Props) {


    const [open, setOpen] = useState(false);



    if (!enabled) {

        return (

            <>
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="
flex items-center gap-2 w-full p-3 rounded-lg
bg-gray-400 text-white
border-l-3 border-gray-600
hover:bg-gray-500
transition
"
                >

                    <Signature size={18} />

                    <span>
                        Assinar
                    </span>

                </button>



                <Dialog
                    open={open}
                    onOpenChange={setOpen}
                >

                    <DialogContent>

                        <DialogHeader>

                            <DialogTitle>
                                Assinatura não cadastrada
                            </DialogTitle>


                            <DialogDescription>

                                Não foi encontrada uma rubrica/assinatura cadastrada
                                para sua matrícula. Entre em contato com o Departamento
                                Pessoal (DP).

                            </DialogDescription>


                        </DialogHeader>

                    </DialogContent>

                </Dialog>

            </>

        )

    }



    return (

        <Link
            href={`/assinaturas/${id}/assinar`}
            className="
flex items-center gap-2 w-full p-3 rounded-lg
bg-green-600 text-white
border-l-3 border-green-800
hover:bg-green-700
transition
"
        >

            <Signature size={18} />

            <span>
                Assinar
            </span>

        </Link>

    )

}