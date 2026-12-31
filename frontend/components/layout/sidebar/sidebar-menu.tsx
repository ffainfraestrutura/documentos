import MenuItem from "./menu-item";
import { sidebarMenu } from "./menu-config";
import { permissions } from "@/lib/permissions";


interface Props {
    collapsed: boolean;
    user: any;
}


export default function SidebarMenu({
    collapsed,
    user
}: Props) {


    const permissionMap: any = {

        documents:
            permissions.canViewDocuments,

        employees:
            permissions.canViewEmployees,

        groups:
            permissions.canViewGroups,

        signatures:
            permissions.canViewSignatures,
            
        reports:
            permissions.canViewReports,

    };



    return (

        <nav className="
flex-1 px-2 py-4 space-y-1
">

            {
                sidebarMenu.map(item => {


                    if (!item.permission) {

                        return (
                            <MenuItem
                                key={item.href}
                                {...item}
                                collapsed={collapsed}
                            />
                        )

                    }



                    const canAccess =
                        permissionMap[item.permission](user);



                    if (!canAccess)
                        return null;



                    return (

                        <MenuItem
                            key={item.href}
                            {...item}
                            collapsed={collapsed}
                        />

                    )

                })
            }


        </nav>

    )

}