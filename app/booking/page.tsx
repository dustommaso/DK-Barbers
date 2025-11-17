import { createClient } from "@/lib/supabase/server";
import { BookingFlow } from "@/components/booking-flow";
import { getTables } from "@/lib/supabase/tables";

export default async function BookingPage() {
  const supabase = await createClient();
  const tables = await getTables();

  const [servicesResult, operatorsResult] = await Promise.all([
    supabase
      .from(tables.SERVICES)
      .select("*")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from(tables.OPERATORS)
      .select("*")
      .eq("is_active", true)
      .order("name"),
  ]);

  const services = servicesResult.data || [];
  const operators = operatorsResult.data || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2">Prenota il tuo Appuntamento</h1>
        <p className="text-muted-foreground">
          Seleziona il servizio, l&apos;operatore e l&apos;orario che preferisci
        </p>
      </div>

      <BookingFlow services={services} operators={operators} />
    </div>
  );
}
