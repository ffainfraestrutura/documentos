import {
    Home,
    ClipboardList,
    Users,
    User,
    FilePenLine
} from "lucide-react";


export const sidebarMenu = [
    {
        label: "Início",
        href: "/assinaturas",
        icon: Home,
        permission: null,
    },

    {
        label: "Documentos",
        href: "/assinaturas/gerenciamento/documentos",
        icon: ClipboardList,
        permission: "documents",
    },

    {
        label: "Funcionários",
        href: "/assinaturas/gerenciamento/funcionarios",
        icon: User,
        permission: "employees",
    },

    {
        label: "Grupos",
        href: "/assinaturas/gerenciamento/grupos",
        icon: Users,
        permission: "groups",
    },

    {
        label: "Assinaturas",
        href: "/assinaturas/gerenciamento/rubricas",
        icon: FilePenLine,
        permission: "signatures",
    },

    {
        label: "Relatórios",
        href: "/assinaturas/gerenciamento/relatorios/assinaturas",
        icon: ClipboardList,
        permission: "reports",
    }
];