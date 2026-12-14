import { useState } from 'react'
import { Outlet } from 'react-router'

import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'

/** Shell for every logged-in page: fixed sidebar on desktop, drawer on small screens. */
export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    // print:block: the sidebar is hidden when printing, so drop its grid column too
    <div className="min-h-svh bg-muted/40 lg:grid lg:grid-cols-[16rem_1fr] print:block print:bg-white">
      <aside className="hidden border-r lg:sticky lg:top-0 lg:block lg:h-svh print:hidden">
        <Sidebar />
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
            <SheetDescription>Main menu</SheetDescription>
          </SheetHeader>
          <Sidebar onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-svh min-w-0 flex-col">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main className="flex-1 p-4 lg:p-6 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
