"use client";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import Image from "next/image";
import Link from "next/link";
import { LogOut, Calendar, User } from 'lucide-react';

export function UserHeader() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <header className="border-b bg-card sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3">
          <Image
            src="/images/dk-barbers-logo.png"
            alt="DK Barbers"
            width={45}
            height={45}
            className="rounded-full"
          />
          <div>
            <h1 className="text-xl font-bold">DK Barbers</h1>
            <p className="text-xs text-muted-foreground">Prenota il tuo appuntamento</p>
          </div>
        </Link>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <Calendar className="h-4 w-4 mr-2" />
              I Miei Appuntamenti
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
