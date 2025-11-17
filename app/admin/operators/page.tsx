import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from 'lucide-react';
import Link from "next/link";
import { OperatorsList } from "@/components/operators-list";
import { getTables } from "@/lib/supabase/tables";

export default async function OperatorsPage() {
  const supabase = await createClient();
  const TABLES = await getTables();
  
  const { data: operators, error } = await supabase
    .from(TABLES.OPERATORS)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching operators:", error);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Gestione Operatori</h1>
          <p className="text-muted-foreground">
            Aggiungi e gestisci i barbieri del salone
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/operators/new">
            <Plus className="h-4 w-4 mr-2" />
            Nuovo Operatore
          </Link>
        </Button>
      </div>

      {operators && operators.length > 0 ? (
        <OperatorsList operators={operators} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Nessun Operatore</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Non ci sono operatori nel sistema. Aggiungi il primo operatore per iniziare.
            </p>
            <Button asChild>
              <Link href="/admin/operators/new">
                <Plus className="h-4 w-4 mr-2" />
                Aggiungi Operatore
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
