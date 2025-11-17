"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/lib/supabase/client";
import { TABLES } from "@/lib/supabase/tables";
import { useRouter } from 'next/navigation';
import { useState, useRef } from "react";
import { Upload, X } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

type OperatorFormProps = {
  operator?: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    avatar_url: string | null;
    is_active: boolean;
  };
};

export function OperatorForm({ operator }: OperatorFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(operator?.name || "");
  const [email, setEmail] = useState(operator?.email || "");
  const [phone, setPhone] = useState(operator?.phone || "");
  const [avatarUrl, setAvatarUrl] = useState(operator?.avatar_url || "");
  const [isActive, setIsActive] = useState(operator?.is_active ?? true);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError("Per favore seleziona un file immagine");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("L'immagine deve essere inferiore a 5MB");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-operator-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload fallito');
      }

      const data = await response.json();
      setAvatarUrl(data.url);
    } catch (error) {
      setError("Errore durante l'upload dell'immagine");
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setAvatarUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError(null);

    const supabase = createClient();

    const operatorData = {
      name,
      email: email || null,
      phone: phone || null,
      avatar_url: avatarUrl || null,
      is_active: isActive,
      updated_at: new Date().toISOString(),
    };

    try {
      if (operator) {
        const { error } = await supabase
          .from(TABLES.OPERATORS)
          .update(operatorData)
          .eq("id", operator.id);

        if (error) throw error;

        toast({
          title: "Operatore aggiornato",
          description: "Le modifiche sono state salvate con successo.",
        });
      } else {
        const { error } = await supabase
          .from(TABLES.OPERATORS)
          .insert(operatorData);

        if (error) throw error;

        toast({
          title: "Operatore creato",
          description: "Il nuovo operatore è stato aggiunto con successo.",
        });
      }

      router.push("/admin/operators");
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
        <CardTitle>{operator ? "Modifica Operatore" : "Dati Operatore"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Nome Completo *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mario Rossi"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mario@dkbarbers.it"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Telefono</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+39 333 1234567"
            />
          </div>

          <div className="space-y-2">
            <Label>Foto Operatore</Label>
            {avatarUrl ? (
              <div className="flex items-start gap-4">
                <img 
                  src={avatarUrl || "/placeholder.svg"} 
                  alt="Foto operatore" 
                  className="h-24 w-24 rounded-full object-cover border-2"
                />
                <div className="flex-1 space-y-2">
                  <p className="text-sm text-muted-foreground">Foto caricata con successo</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRemoveImage}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Rimuovi foto
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="avatar-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {isUploading ? "Caricamento..." : "Carica Foto"}
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  Formati supportati: JPG, PNG, GIF (max 5MB)
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="is_active">Operatore Attivo</Label>
              <p className="text-sm text-muted-foreground">
                Gli operatori attivi sono disponibili per le prenotazioni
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
              {isLoading ? "Salvataggio..." : operator ? "Aggiorna" : "Crea Operatore"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/operators")}
            >
              Annulla
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
