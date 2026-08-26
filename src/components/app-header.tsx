"use client"

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface UserInfo {
  id: string;
  name: string;
  role: string;
  username: string;
}

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  const pageName = pathname === "/" ? "Dashboard" : pathname.substring(1).charAt(0).toUpperCase() + pathname.substring(2);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between px-6 bg-surface-container-lowest border-b border-sidebar-border sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="-ml-2 h-9 w-9 text-on-surface-variant hover:bg-surface-variant/50 rounded-md transition-colors" />
        <Separator orientation="vertical" className="h-5 bg-border" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href="/" className="font-body-sm text-[13px] text-muted-foreground hover:text-foreground transition-colors">SIDARA</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-title-md text-[14px] text-foreground font-medium">{pageName}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="relative">
        <button 
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center gap-3 px-2 py-1 rounded-md hover:bg-surface-variant/50 transition-colors cursor-pointer"
        >
          <div className="hidden md:flex flex-col items-end">
            <span className="font-title-md text-[13px] text-foreground font-medium leading-tight">{user?.name || "Loading..."}</span>
            <span className="font-label-sm text-[11px] text-muted-foreground uppercase">{user?.role || ""}</span>
          </div>
          <Avatar className="h-9 w-9 rounded-md border border-border">
            <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.username || 'Admin'}`} alt={user?.name || "Admin"} />
            <AvatarFallback className="bg-primary/10 text-primary font-title-md rounded-md">{user?.name?.charAt(0) || "A"}</AvatarFallback>
          </Avatar>
        </button>
        
        {showMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
            <div className="absolute right-0 top-full mt-2 w-48 bg-popover rounded-md shadow-md border border-border overflow-hidden z-50 py-1">
              <div className="px-4 py-2 border-b border-border/50">
                <p className="font-title-md text-[13px] text-foreground font-medium">{user?.name}</p>
                <p className="font-body-sm text-[12px] text-muted-foreground">{user?.username}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 flex items-center gap-2 text-destructive hover:bg-destructive/10 transition-colors font-body-sm text-[13px]"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                Keluar
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
