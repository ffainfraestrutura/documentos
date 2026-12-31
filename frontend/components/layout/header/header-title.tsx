"use client";

import { usePageTitle } from "@/hooks/use-page-title";


export default function HeaderTitle(){

 const title = usePageTitle();


 return (
    <h1 className="
      text-base 
      md:text-lg 
      font-semibold 
      text-gray-800
    ">
      {title}
    </h1>
 );

}