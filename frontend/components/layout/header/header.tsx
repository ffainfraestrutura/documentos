"use client";

import { Menu } from "lucide-react";

import UserMenu from "@/components/layout/header/user-menu";
import HeaderTitle from "./header-title";


interface Props {
    onMenuClick: () => void;
    user?: any;
}


export default function Header({
    onMenuClick,
    user
}: Props) {


    return (

        <header
            className="
                h-14 
                bg-white 
                border-b 
                flex 
                items-center 
                justify-between 
                px-4 
                md:px-6
                "
        >


            <div className="flex items-center gap-3">


                <button
                    onClick={onMenuClick}
                    className="md:hidden"
                >

                    <Menu size={22} />

                </button>


                <HeaderTitle />


            </div>



            {
                user &&
                <UserMenu user={user} />
            }


        </header>

    )

}