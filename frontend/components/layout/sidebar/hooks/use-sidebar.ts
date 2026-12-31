import { useState } from "react";


export function useSidebar() {

    const [collapsed, setCollapsed] = useState(false);


    function toggle() {
        setCollapsed(prev => !prev);
    }


    return {
        collapsed,
        toggle
    };

}