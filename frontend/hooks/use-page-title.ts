import { usePathname } from "next/navigation";
import { navigationTitles } from "@/components/layout/header/navigation-titles";


export function usePageTitle() {

    const pathname = usePathname();


    return (
        navigationTitles[
        pathname as keyof typeof navigationTitles
        ]
        ??
        "Sistema"
    );

}