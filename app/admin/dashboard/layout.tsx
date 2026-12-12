import type { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AdminMobileNav, AdminSidebar } from "@/components/admin/admin-sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="flex min-h-[70vh] bg-background">
        <AdminSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminMobileNav />
          <main className="container-luxe w-full flex-1 py-8 lg:py-12">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
