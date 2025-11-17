"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { useRouter, usePathname } from 'next/navigation';
import Image from "next/image";
import Link from "next/link";
import { LogOut, Calendar, Settings, Users, Briefcase, Menu, UserCircle2, Clock, BarChart3, MessageCircle, Plus } from 'lucide-react';
import { useEffect, useState } from "react";
import { TABLES } from "@/lib/supabase/tables";
import { ThemeToggle } from "@/components/theme-toggle";

export function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<{ email: string; full_name?: string } | null>(null);

  useEffect(() => {
    const checkAdmin = async () => {
      const supabase = createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (authUser) {
        const { data: profile } = await supabase
          .from(TABLES.PROFILES)
          .select("role, full_name")
          .eq("id", authUser.id)
          .single();
        
        setIsAdmin(profile?.role === "admin");
        setUser({
          email: authUser.email || '',
          full_name: profile?.full_name
        });
      }
    };
    
    checkAdmin();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  const isAdminRoute = pathname?.startsWith("/admin");

  return (
    <header className="border-b bg-card sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-3 md:px-6 py-2 md:py-4 flex items-center justify-between gap-2">
        <Link href={isAdminRoute ? "/admin" : "/dashboard"} className="flex items-center gap-2 min-w-0 flex-shrink">
          <Image
            src="/images/dk-barbers-logo.png"
            alt="DK Barbers"
            width={36}
            height={36}
            className="rounded-full flex-shrink-0 md:w-[36px] md:h-[36px]"
          />
          <div className="hidden sm:block min-w-0">
            <h1 className="text-base md:text-xl font-bold truncate">DK Barbers</h1>
            <p className="text-xs text-muted-foreground truncate">
              {isAdminRoute ? "Pannello Admin" : "Prenota"}
            </p>
          </div>
        </Link>
        
        <div className="flex gap-1.5 md:gap-3 flex-shrink-0">
          
          <ThemeToggle />
          
          {isAdmin && (
            <Button asChild variant="default" size="sm" className="px-2 md:px-4">
              <Link href="/admin/quick-booking">
                <Plus className="h-4 w-4" />
                <span className="hidden lg:inline ml-2">Nuova Prenotazione</span>
              </Link>
            </Button>
          )}
          
          {isAdmin && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="px-2 md:px-4">
                  <Menu className="h-4 w-4" />
                  <span className="hidden lg:inline ml-2">Admin</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                  <Link href="/admin" className="cursor-pointer">
                    <Calendar className="h-4 w-4 mr-2" />
                    Calendario
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/appointments" className="cursor-pointer">
                    <Calendar className="h-4 w-4 mr-2" />
                    Gestione Appuntamenti
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/admin/operators" className="cursor-pointer">
                    <Users className="h-4 w-4 mr-2" />
                    Operatori
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/services" className="cursor-pointer">
                    <Briefcase className="h-4 w-4 mr-2" />
                    Servizi
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/opening-hours" className="cursor-pointer">
                    <Clock className="h-4 w-4 mr-2" />
                    Orari Apertura
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/admin/reports" className="cursor-pointer">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Reportistica
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/whatsapp-settings" className="cursor-pointer">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    WhatsApp
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/settings" className="cursor-pointer">
                    <Settings className="h-4 w-4 mr-2" />
                    Impostazioni
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="px-2 md:px-4 max-w-[120px] md:max-w-none">
                  <UserCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span className="hidden md:inline truncate ml-2">
                    {user.full_name || user.email}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-sm">
                  <p className="font-semibold truncate">{user.full_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                {!isAdmin && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="cursor-pointer">
                        <Calendar className="h-4 w-4 mr-2" />
                        I Miei Appuntamenti
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="cursor-pointer">
                        <Settings className="h-4 w-4 mr-2" />
                        Modifica Profilo
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  Esci
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
