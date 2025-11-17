import { OperatorForm } from "@/components/operator-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from 'lucide-react';
import Link from "next/link";

export default function NewOperatorPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/admin/operators">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Torna agli Operatori
          </Link>
        </Button>
        <h1 className="text-3xl font-bold mb-2">Nuovo Operatore</h1>
        <p className="text-muted-foreground">
          Aggiungi un nuovo barbiere al team
        </p>
      </div>

      <OperatorForm />
    </div>
  );
}
