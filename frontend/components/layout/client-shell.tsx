'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/sidebar/sidebar'
import Header from '@/components/layout/header/header'

export default function ClientShell({ children, user }: any) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const isAdmin = user.role == "ADMIN"
    return (
        <div className="h-screen flex bg-gray-100 overflow-hidden">
            <Sidebar isAdmin={isAdmin} inGroup={user?.inGroup} open={sidebarOpen} setOpen={setSidebarOpen} />
            <div className="flex flex-1 flex-col overflow-hidden">
                <Header user={user} onMenuClick={() => setSidebarOpen(true)} />

                <main className="flex-1 p-4 md:p-6 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}