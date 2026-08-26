"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"

// Menu items
const items = [
  { title: "Dashboard", url: "/", icon: "dashboard" },

  { title: "Berita", url: "/berita", icon: "newspaper" },
  { title: "Pengaduan", url: "/pengaduan", icon: "campaign" },
  { title: "Potensi", url: "/potensi", icon: "landscape" },
  { title: "Kelembagaan", url: "/kelembagaan", icon: "account_balance" },
  { title: "Aparatur", url: "/aparatur", icon: "badge" },
  { title: "Galeri", url: "/galeri", icon: "image" },
  { title: "Agenda", url: "/agenda", icon: "calendar_month" },
  { title: "Transparansi", url: "/transparansi", icon: "account_balance_wallet" },
  { title: "Demografi", url: "/demografi", icon: "pie_chart" },
  { title: "Layanan Surat", url: "/layanan-surat", icon: "description" },
  { title: "Informasi Resmi", url: "/informasi-resmi", icon: "assignment" },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar 
      className="border-r border-sidebar-border"
      style={{
        "--sidebar": "var(--color-primary)",
        "--sidebar-foreground": "var(--color-on-primary)",
        "--sidebar-accent": "rgba(255,255,255,0.1)",
        "--sidebar-accent-foreground": "#ffffff",
        "--sidebar-border": "var(--color-primary-container)",
        "--sidebar-ring": "var(--color-primary-container)",
      } as React.CSSProperties}
    >
      <SidebarHeader className="h-16 flex items-center justify-center border-b border-white/10 px-4">
        <div className="flex items-center gap-3 w-full px-2">
          <div className="h-8 w-8 bg-white rounded flex items-center justify-center shadow-sm p-1">
            <img src="/images/logo_desa.png" alt="Logo SIDARA" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-title-md text-[16px] font-bold text-white leading-tight">SIDARA</h1>
            <p className="font-label-sm text-[10px] text-primary-fixed uppercase tracking-wider opacity-90">Admin Panel</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-3 py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="font-label-sm text-white/50 text-[11px] uppercase tracking-wider mb-2 px-2">
            Menu Utama
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => {
                const isActive = pathname === item.url
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      render={<Link href={item.url} />}
                      className={cn(
                        "h-10 rounded-md transition-colors px-3",
                        isActive 
                          ? "bg-white/15 text-white font-medium" 
                          : "text-white/70 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <span className={cn(
                        "material-symbols-outlined text-[20px]",
                        isActive ? "text-primary-fixed" : ""
                      )}>{item.icon}</span>
                      <span className="font-body-md text-[14px] ml-2">{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              render={<Link href="/pengaturan" />}
              className={cn(
                "h-10 rounded-md transition-colors px-3",
                pathname === "/pengaturan" ? "bg-white/15 text-white font-medium" : "text-white/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <span className="material-symbols-outlined text-[20px]">settings</span>
              <span className="font-body-md text-[14px] ml-2">Pengaturan</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
