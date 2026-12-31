"use client";

import { useEffect, useState } from "react";
import { Documento } from "@/types/documento";

export function useDocumentoForm(
    documento?: Documento | null
) {
    const [titulo, setTitulo] = useState("");
    const [descricao, setDescricao] =
        useState("");

    const [grupoId, setGrupoId] =
        useState<number | null>(null);

    const [arquivo, setArquivo] =
        useState<File | null>(null);

    const [
        assinaturaRepLegal,
        setAssinaturaRepLegal,
    ] = useState(false);

    const [
        matriculaRepLegal,
        setMatriculaRepLegal,
    ] = useState("");

    const [
        assinaturaFuncionario,
        setAssinaturaFuncionario,
    ] = useState("1");

    useEffect(() => {
        if (!documento) return;

        setTitulo(documento.titulo);
        setDescricao(documento.descricao || "");
        setGrupoId(documento.grupo_id);
    }, [documento]);

    function reset() {
        setTitulo("");
        setDescricao("");
        setGrupoId(null);
        setArquivo(null);
        setAssinaturaRepLegal(false);
        setMatriculaRepLegal("");
        setAssinaturaFuncionario("1");
    }

    return {
        titulo,
        setTitulo,

        descricao,
        setDescricao,

        grupoId,
        setGrupoId,

        arquivo,
        setArquivo,

        assinaturaRepLegal,
        setAssinaturaRepLegal,

        matriculaRepLegal,
        setMatriculaRepLegal,

        assinaturaFuncionario,
        setAssinaturaFuncionario,

        reset,
    };
}