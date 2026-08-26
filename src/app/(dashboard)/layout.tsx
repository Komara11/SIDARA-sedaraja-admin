import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/app-header";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex flex-1 flex-col w-full h-screen overflow-hidden relative bg-background">
        <AppHeader />
        
        <div className="flex-1 overflow-auto p-6 relative z-0">
          <div className="max-w-[1600px] mx-auto w-full h-full">
            {children}
          </div>
        </div>
      </main>
    </SidebarProvider>
  );
}
