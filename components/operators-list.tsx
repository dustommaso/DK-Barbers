"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Mail, Phone, User } from 'lucide-react';
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { TABLES } from "@/lib/supabase/tables";

type Operator = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
};

export function OperatorsList({ operators }: { operators: Operator[] }) {
  const router = useRouter();

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Sei sicuro di voler eliminare ${name}?`)) return;

    const supabase = createClient();
    const { error } = await supabase
      .from(TABLES.OPERATORS)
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
      {operators.map((operator) => (
        <Card key={operator.id} className="border-2">
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="relative">
                {operator.avatar_url ? (
                  <img 
                    src={operator.avatar_url || "/placeholder.svg"} 
                    alt={operator.name}
                    className="h-16 w-16 rounded-full object-cover border-2"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={`${operator.avatar_url ? 'hidden' : ''} h-16 w-16 rounded-full bg-muted flex items-center justify-center border-2`}>
                  <User className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div className="flex-1">
                <CardTitle className="text-xl mb-2">{operator.name}</CardTitle>
                <Badge variant={operator.is_active ? "default" : "secondary"}>
                  {operator.is_active ? "Attivo" : "Non Attivo"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {operator.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{operator.email}</span>
              </div>
            )}
            {operator.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{operator.phone}</span>
              </div>
            )}
            {operator.bio && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {operator.bio}
              </p>
            )}
            <div className="flex gap-2 pt-2">
              <Button asChild className="flex-1" variant="outline">
                <Link href={`/admin/operators/${operator.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Modifica
                </Link>
              </Button>
              <Button
                onClick={() => handleDelete(operator.id, operator.name)}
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
