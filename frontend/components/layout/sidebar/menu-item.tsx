import Link from "next/link";


interface Props {
    href: string;
    label: string;
    icon: any;
    collapsed: boolean;
}


export default function MenuItem({
    href,
    label,
    icon: Icon,
    collapsed
}: Props) {

    return (

        <Link
            href={href}
            className="
flex items-center gap-3 rounded-md px-3 py-2
text-sm hover:bg-gray-800 transition-colors
"
        >

            <Icon size={18} />

            {
                !collapsed &&
                <span>
                    {label}
                </span>
            }

        </Link>

    )

}