"use client";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import Image from "next/image";
import Link from "next/link";
import { LogOut, Calendar, Plus } from 'lucide-react';

export function AdminHeader() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <header className="border-b bg-card sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/images/dk-barbers-logo.png"
            alt="DK Barbers"
            width={45}
            height={45}
            className="rounded-full"
          />
          <div>
            <h1 className="text-xl font-bold">DK Barbers</h1>
            <p className="text-xs text-muted-foreground">Pannello Admin</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/admin/appointments/new">
              <Plus className="h-4 w-4 mr-2" />
              Nuovo Appuntamento
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/appointments">
              <Calendar className="h-4 w-4 mr-2" />
              Appuntamenti
            </Link>
          </Button>
          <Button onClick={handleLogout} variant="ghost">
            <LogOut className="h-4 w-4 mr-2" />
            Esci
          </Button>
        </div>
      </div>
    </header>
  );
}
