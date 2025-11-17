import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Clock, Users, Scissors, CalendarOff } from 'lucide-react';
import Link from "next/link";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Impostazioni</h1>
        <p className="text-muted-foreground">
          Configura il sistema di prenotazione
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle>Orari di Apertura</CardTitle>
              <CardDescription>
                Gestisci gli orari del salone e i giorni di chiusura
              </CardDescription>
            </div>
            <Button asChild>
              <Link href="/admin/opening-hours">
                Gestisci Orari
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Gli orari di apertura del salone sono configurati nel codice. 
            Modifica il componente booking-flow.tsx per personalizzare gli slot disponibili.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-secondary/10 p-2">
              <Users className="h-5 w-5 text-secondary" />
            </div>
            <div>
              <CardTitle>Operatori Attivi</CardTitle>
              <CardDescription>
                Gestisci il team di barbieri
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Vai alla sezione Operatori per aggiungere, modificare o disattivare i barbieri del salone.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <Scissors className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Servizi Disponibili</CardTitle>
              <CardDescription>
                Gestisci il catalogo servizi
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Vai alla sezione Servizi per aggiungere, modificare prezzi e durate, o disattivare servizi.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-secondary/10 p-2">
              <Settings className="h-5 w-5 text-secondary" />
            </div>
            <div>
              <CardTitle>Database</CardTitle>
              <CardDescription>
                Informazioni sul sistema
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Il sistema utilizza Supabase come database con Row Level Security (RLS) abilitato.
          </p>
          <p className="text-sm text-muted-foreground">
            Tutti i dati sono protetti e accessibili solo agli utenti autorizzati.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
