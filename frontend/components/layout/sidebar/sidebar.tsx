"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import logo from "@/public/logoWhiteText.png";

import SidebarMenu from "./sidebar-menu";
import { useSidebar } from "./hooks/use-sidebar";

export default function Sidebar({ open, setOpen, isAdmin, inGroup }: any) {
  const { collapsed, toggle } = useSidebar();

  const user = {
    is_admin: isAdmin,
    in_group: inGroup,
  };

  return (
    <>
      {open && (
        <div
          className="
fixed inset-0 bg-black/50
z-40 md:hidden
"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
fixed md:relative z-50
bg-gray-900 text-gray-100 h-screen
flex flex-col

transition-all

${collapsed ? "w-16" : "w-64"}

${open ? "translate-x-0" : "-translate-x-full"}

md:translate-x-0
`}
      >
        <div
          className="
relative p-4 border-b
border-gray-800
flex items-center justify-center
"
        >
          <button
            onClick={() => setOpen(false)}
            className="absolute left-4 md:hidden"
          >
            <X size={20} />
          </button>

          <Image
            src={logo}
            alt="Logo"
            className={`h-16 w-auto transition-opacity ${collapsed ? "opacity-0" : "opacity-100"}`}
            loading="eager"
          />

          <button
            onClick={toggle}
            className="
absolute right-4
hidden md:block
"
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </button>
        </div>

        <SidebarMenu collapsed={collapsed} user={user} />
      </aside>
    </>
  );
}
