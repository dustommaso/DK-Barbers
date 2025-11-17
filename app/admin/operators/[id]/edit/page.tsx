import { createClient } from "@/lib/supabase/server";
import { OperatorForm } from "@/components/operator-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from 'lucide-react';
import Link from "next/link";
import { notFound } from 'next/navigation';
import { TABLES } from "@/lib/supabase/tables";

export default async function EditOperatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: operator, error } = await supabase
    .from(TABLES.OPERATORS)
    .select("*")
    .eq("id", id)
    .single();

  if (error || !operator) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/admin/operators">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Torna agli Operatori
          </Link>
        </Button>
        <h1 className="text-3xl font-bold mb-2">Modifica Operatore</h1>
        <p className="text-muted-foreground">
          Aggiorna le informazioni di {operator.name}
        </p>
      </div>

      <OperatorForm operator={operator} />
    </div>
  );
}
