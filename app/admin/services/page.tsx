import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from 'lucide-react';
import Link from "next/link";
import { ServicesList } from "@/components/services-list";
import { getTables } from "@/lib/supabase/tables";

export default async function ServicesPage() {
  const supabase = await createClient();
  const TABLES = await getTables();
  
  const { data: services, error } = await supabase
    .from(TABLES.SERVICES)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching services:", error);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Gestione Servizi</h1>
          <p className="text-muted-foreground">
            Aggiungi e gestisci i servizi offerti dal salone
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/admin/services/new">
            <Plus className="h-4 w-4 mr-2" />
            Nuovo Servizio
          </Link>
        </Button>
      </div>

      {services && services.length > 0 ? (
        <ServicesList services={services} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Nessun Servizio</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Non ci sono servizi nel sistema. Aggiungi il primo servizio per iniziare.
            </p>
            <Button asChild variant="secondary">
              <Link href="/admin/services/new">
                <Plus className="h-4 w-4 mr-2" />
                Aggiungi Servizio
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
