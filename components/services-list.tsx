"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Clock, Euro } from 'lucide-react';
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { TABLES } from "@/lib/supabase/tables";

type Service = {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number | null;
  is_active: boolean;
};

export function ServicesList({ services }: { services: Service[] }) {
  const router = useRouter();

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Sei sicuro di voler eliminare il servizio "${name}"?`)) return;

    const supabase = createClient();
    const { error } = await supabase
      .from(TABLES.SERVICES)
      .delete()
      .eq("id", id);

    if (error) {
      alert("Errore durante l'eliminazione: " + error.message);
    } else {
      router.refresh();
    }
  };

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {services.map((service) => (
        <Card key={service.id} className="border-2">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <CardTitle className="text-xl mb-2">{service.name}</CardTitle>
                <Badge variant={service.is_active ? "default" : "secondary"}>
                  {service.is_active ? "Attivo" : "Non Attivo"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {service.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {service.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{service.duration} min</span>
              </div>
              {service.price && (
                <div className="flex items-center gap-2">
                  <Euro className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{service.price.toFixed(2)}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2 pt-2">
              <Button asChild className="flex-1" variant="outline">
                <Link href={`/admin/services/${service.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Modifica
                </Link>
              </Button>
              <Button
                onClick={() => handleDelete(service.id, service.name)}
                variant="destructive"
                size="icon"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
