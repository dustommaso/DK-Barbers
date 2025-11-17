import { createClient } from "@/lib/supabase/server";
import { ServiceForm } from "@/components/service-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from 'lucide-react';
import Link from "next/link";
import { notFound } from 'next/navigation';
import { TABLES } from "@/lib/supabase/tables";

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: service, error } = await supabase
    .from(TABLES.SERVICES)
    .select("*")
    .eq("id", id)
    .single();

  if (error || !service) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/admin/services">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Torna ai Servizi
          </Link>
        </Button>
        <h1 className="text-3xl font-bold mb-2">Modifica Servizio</h1>
        <p className="text-muted-foreground">
          Aggiorna le informazioni di {service.name}
        </p>
      </div>

      <ServiceForm service={service} />
    </div>
  );
}
