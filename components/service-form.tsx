"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/lib/supabase/client";
import { TABLES } from "@/lib/supabase/tables";
import { useRouter } from 'next/navigation';
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ServiceFormProps = {
  service?: {
    id: string;
    name: string;
    description: string | null;
    duration: number;
    price: number | null;
    is_active: boolean;
  };
};

export function ServiceForm({ service }: ServiceFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState(service?.name || "");
  const [description, setDescription] = useState(service?.description || "");
  const [duration, setDuration] = useState(
    service?.duration?.toString() || "30"
  );
  const [price, setPrice] = useState(service?.price?.toString() || "");
  const [isActive, setIsActive] = useState(service?.is_active ?? true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError(null);

    const supabase = createClient();

    const serviceData = {
      name,
      description: description || null,
      duration: parseInt(duration),
      price: price ? parseFloat(price) : null,
      is_active: isActive,
      updated_at: new Date().toISOString(),
    };

    try {
      if (service) {
        const { error } = await supabase
          .from(TABLES.SERVICES)
          .update(serviceData)
          .eq("id", service.id);

        if (error) throw error;

        toast({
          title: "Servizio aggiornato",
          description: "Le modifiche sono state salvate con successo.",
        });
      } else {
        const { error } = await supabase
          .from(TABLES.SERVICES)
          .insert(serviceData);

        if (error) throw error;

        toast({
          title: "Servizio creato",
          description: "Il nuovo servizio è stato aggiunto con successo.",
        });
      }

      router.push("/admin/services");
      router.refresh();
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Si è verificato un errore");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{service ? "Modifica Servizio" : "Dati Servizio"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Nome Servizio *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Taglio Classico"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrizione</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Taglio tradizionale con rifinitura..."
              rows={3}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="duration">Durata (minuti) *</Label>
              <Input
                id="duration"
                type="number"
                min="5"
                step="5"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="30"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Prezzo (€)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25.00"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="is_active">Servizio Attivo</Label>
              <p className="text-sm text-muted-foreground">
                I servizi attivi sono disponibili per le prenotazioni
              </p>
            </div>
            <Switch
              id="is_active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Salvataggio..." : service ? "Aggiorna" : "Crea Servizio"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/services")}
            >
              Annulla
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
