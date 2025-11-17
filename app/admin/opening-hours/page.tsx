import { createClient } from "@/lib/supabase/server";
import { OpeningHoursManager } from "@/components/opening-hours-manager";
import { TABLES } from "@/lib/supabase/tables";

export default async function OpeningHoursPage() {
  const supabase = await createClient();
  
  const { data: openingHours } = await supabase
    .from(TABLES.OPENING_HOURS)
    .select('*')
    .order('day_of_week');

  const { data: specialClosures } = await supabase
    .from(TABLES.SPECIAL_CLOSURES)
    .select('*')
    .order('start_date');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Orari di Apertura</h1>
        <p className="text-muted-foreground">
          Gestisci gli orari del salone e i giorni di chiusura
        </p>
      </div>

      <OpeningHoursManager 
        initialHours={openingHours || []}
        initialClosures={specialClosures || []}
      />
    </div>
  );
}
