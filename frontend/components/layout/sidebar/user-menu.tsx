"use client";
import { useState } from "react";
import { User, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
}

function formatarNome(nomeCompleto: string) {
  const partes = nomeCompleto.trim().split(/\s+/);
  if (partes.length === 1) return capitalizar(partes[0]);
  return `${capitalizar(partes[0])} ${capitalizar(partes[partes.length - 1])}`;
}

export default function UserMenu({ user, collapsed }: any) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/logout", {
      method: "POST",
    });

    window.location.assign("https://painel-telecom.com/logout");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`
          flex items-center gap-3
          w-full
          rounded-md
          px-3 py-2
          hover:bg-gray-800
          transition
          ${collapsed ? "justify-center" : ""}
        `}
      >
        <User size={18} />

        {!collapsed && (
          <span className="text-sm flex-1 text-left">
            {formatarNome(user?.nome)}
          </span>
        )}
      </button>

      {open && (
        <div
          className={`
      absolute
      rounded-md
      border
      border-gray-700
      bg-gray-800
      shadow-lg
      overflow-hidden
      z-50

      ${
        collapsed
          ? "left-full bottom-0 ml-2 w-40"
          : "bottom-full mb-2 left-0 w-full"
      }
    `}
        >
          <button
            onClick={handleLogout}
            className="
              flex
              items-center
              gap-2
              w-full
              px-3
              py-2
              text-sm
              text-red-400
              hover:bg-gray-700
            "
          >
            <LogOut size={16} />
            Sair
          </button>
        </div>
      )}
    </div>
  );
}
