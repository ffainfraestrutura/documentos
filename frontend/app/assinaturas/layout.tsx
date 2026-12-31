import ClientShell from '../../components/layout/client-shell'
import { cookies } from 'next/headers'

export default async function Layout({ children }: any) {
    const cookieStore = await cookies()
    const userCookie = cookieStore.get('user')

    const user = userCookie
        ? JSON.parse(decodeURIComponent(userCookie.value))
        : null

    return (
        <ClientShell user={user}>
            {children}
        </ClientShell>
    )
}