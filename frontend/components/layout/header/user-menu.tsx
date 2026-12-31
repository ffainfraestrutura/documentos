'use client'
import { useState } from 'react'
import { User, LogOut, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'

function capitalizar(texto: string) {
    return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
}

function formatarNome(nomeCompleto: string) {
    const partes = nomeCompleto.trim().split(/\s+/);
    if (partes.length === 1) return capitalizar(partes[0]);
    return `${capitalizar(partes[0])} ${capitalizar(partes[partes.length - 1])}`;
}


export default function UserMenu({ user }: any) {

    const [open, setOpen] = useState(false);
    const router = useRouter();

    async function handleLogout() {
        await fetch('/assinatura-termos/api/logout', { method: 'POST' });
        window.location.assign("https://painel-telecom.com/logout");
    }

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 rounded-md px-2 md:px-3 py-1.5 hover:bg-gray-100"
            >
                <User size={18} />
                <span className="hidden md:block text-sm">
                    Olá, {formatarNome(user?.nome)}
                </span>
                <ChevronDown size={16} />
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-40 bg-white border shadow-md rounded-md z-50">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                        <LogOut size={16} />
                        Sair
                    </button>
                </div>
            )}
        </div>
    )
}