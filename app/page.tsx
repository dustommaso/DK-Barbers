import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, Users, Star } from 'lucide-react';
import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/images/dk-barbers-logo.png"
              alt="DK Barbers"
              width={50}
              height={50}
              className="rounded-full"
            />
            <h1 className="text-2xl font-bold">DK Barbers</h1>
          </div>
          <div className="hidden md:flex gap-3">
            <Button asChild variant="outline">
              <Link href="/auth/login">Accedi</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Registrati</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 md:py-20 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex md:hidden flex-col gap-3 mb-8">
            <Button asChild size="lg" variant="outline" className="w-full">
              <Link href="/auth/login">Accedi</Link>
            </Button>
            <Button asChild size="lg" className="w-full">
              <Link href="/auth/sign-up">Registrati</Link>
            </Button>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-balance">
            Il Tuo Stile, <span className="text-primary">La Nostra Passione</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground text-pretty">
            Prenota il tuo appuntamento con i migliori barbieri. 
            Scegli il servizio, l&apos;operatore e l&apos;orario che preferisci.
          </p>
          <div className="flex flex-col md:flex-row gap-3 md:gap-4 justify-center pt-4">
            <Button asChild size="lg" className="text-lg w-full md:w-auto">
              <Link href="/auth/sign-up">Prenota Ora</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="text-lg w-full md:w-auto">
              <Link href="/auth/login">I Miei Appuntamenti</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-2">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="flex justify-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <Calendar className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h3 className="font-bold text-lg">Prenotazione Facile</h3>
              <p className="text-sm text-muted-foreground">
                Sistema di prenotazione intuitivo disponibile 24/7
              </p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="flex justify-center">
                <div className="rounded-full bg-secondary/10 p-4">
                  <Users className="h-8 w-8 text-secondary" />
                </div>
              </div>
              <h3 className="font-bold text-lg">Barbieri Esperti</h3>
              <p className="text-sm text-muted-foreground">
                Team di professionisti con anni di esperienza
              </p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="flex justify-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <Clock className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h3 className="font-bold text-lg">Orari Flessibili</h3>
              <p className="text-sm text-muted-foreground">
                Scegli l&apos;orario che preferisci dal calendario
              </p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="flex justify-center">
                <div className="rounded-full bg-secondary/10 p-4">
                  <Star className="h-8 w-8 text-secondary" />
                </div>
              </div>
              <h3 className="font-bold text-lg">Servizi Premium</h3>
              <p className="text-sm text-muted-foreground">
                Tagli, barba e trattamenti di alta qualità
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t mt-20 py-8 bg-card/30">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2025 DK Barbers. Tutti i diritti riservati.</p>
        </div>
      </footer>
    </div>
  );
}
