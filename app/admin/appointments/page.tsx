import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppointmentsList } from "@/components/appointments-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, CheckCircle2, XCircle, Plus } from 'lucide-react';
import { AppointmentsManager } from "@/components/appointments-manager";
import { getTables } from "@/lib/supabase/tables";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function AppointmentsPage() {
  const supabase = await createClient();
  const TABLES = await getTables();
  
  const { data: rawAppointments } = await supabase
    .from(TABLES.APPOINTMENTS)
    .select("*")
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });

  const { data: profiles } = await supabase
    .from(TABLES.PROFILES)
    .select("id, full_name, email, phone");

  const { data: operators } = await supabase
    .from(TABLES.OPERATORS)
    .select("id, name")
    .eq("is_active", true)
    .order("name");

  const { data: services } = await supabase
    .from(TABLES.SERVICES)
    .select("id, name, duration, price");

  const appointments = rawAppointments?.map(apt => ({
    ...apt,
    user: profiles?.find(p => p.id === apt.user_id) || null,
    operator: operators?.find(o => o.id === apt.operator_id) || null,
    service: services?.find(s => s.id === apt.service_id) || null
  })) || [];

  const today = new Date().toISOString().split('T')[0];

  const confirmedAppointments = appointments.filter(apt => 
    (apt.status === 'confirmed' || apt.status === 'pending') && apt.appointment_date >= today
  );
  const cancelledAppointments = appointments.filter(apt => apt.status === 'cancelled');
  const pastAppointments = appointments.filter(apt => 
    (apt.status === 'confirmed' || apt.status === 'pending') && apt.appointment_date < today
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Gestione Appuntamenti</h1>
          <p className="text-muted-foreground">
            Visualizza e gestisci tutti gli appuntamenti del salone
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/admin/appointments/new">
            <Plus className="h-5 w-5 mr-2" />
            Nuovo Appuntamento
          </Link>
        </Button>
      </div>

      <AppointmentsManager 
        appointments={appointments} 
        operators={operators || []}
      />
    </div>
  );
}
