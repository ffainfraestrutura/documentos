"use client";

import { useEffect } from "react";
import { toast } from "sonner";

interface UseHomeProps {
    errorFromServer: string | null;
}

export function useHomeClient({ errorFromServer }: UseHomeProps) {
    useEffect(() => {
        if (!errorFromServer) return;

        const timer = setTimeout(() => {
            toast.error(errorFromServer);
        }, 100);

        return () => clearTimeout(timer);
    }, [errorFromServer]);
}