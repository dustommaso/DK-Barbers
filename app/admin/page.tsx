import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, Scissors, Calendar, Settings } from 'lucide-react';
import { CalendarView } from "@/components/calendar-view";
import { getTables } from "@/lib/supabase/tables";

export default async function AdminPage() {
  const supabase = await createClient();
  
  const tables = await getTables();
  
  console.log('[v0] Admin dashboard using tables:', tables.APPOINTMENTS);
  
  const { data: appointments } = await supabase
    .from(tables.APPOINTMENTS)
    .select('*')
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });

  const userIds = [...new Set(appointments?.map(a => a.user_id).filter(Boolean))];
  const operatorIds = [...new Set(appointments?.map(a => a.operator_id).filter(Boolean))];
  const serviceIds = [...new Set(appointments?.map(a => a.service_id).filter(Boolean))];

  const [{ data: profiles }, { data: operators }, { data: services }] = await Promise.all([
    supabase.from(tables.PROFILES).select('id, full_name, email, phone').in('id', userIds),
    supabase.from(tables.OPERATORS).select('id, name').in('id', operatorIds),
    supabase.from(tables.SERVICES).select('id, name, duration, price').in('id', serviceIds),
  ]);

  const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
  const operatorMap = new Map(operators?.map(o => [o.id, o]) || []);
  const serviceMap = new Map(services?.map(s => [s.id, s]) || []);

  const transformedAppointments = appointments?.map(apt => {
    const service = serviceMap.get(apt.service_id);
    const duration = service?.duration || 30;
    
    // Calculate end_time from appointment_time + duration
    const [hours, minutes] = apt.appointment_time.split(':').map(Number);
    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + duration;
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    const end_time = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}:00`;
    
    return {
      ...apt,
      start_time: apt.appointment_time,
      end_time: end_time,
      user: profileMap.get(apt.user_id) || { full_name: 'N/A', email: '', phone: '' },
      operator: operatorMap.get(apt.operator_id) || { name: 'N/A' },
      service: service ? {
        name: service.name,
        duration_minutes: service.duration,
        price: service.price
      } : { name: 'N/A', duration_minutes: 0, price: 0 }
    };
  }) || [];

  return (
    <div className="space-y-6 md:space-y-8 p-4 md:p-6">
      <div>
        <h1 className="text-2xl md:text-4xl font-bold mb-2">Pannello di Controllo</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Gestisci il tuo salone da qui
        </p>
      </div>

      <CalendarView appointments={transformedAppointments} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="border-2 hover:border-primary transition-colors">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">Operatori</CardTitle>
              <div className="rounded-full bg-primary/10 p-2">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Gestisci i barbieri del salone
            </p>
            <Button asChild className="w-full">
              <Link href="/admin/operators">Gestisci Operatori</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-secondary transition-colors">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">Servizi</CardTitle>
              <div className="rounded-full bg-secondary/10 p-2">
                <Scissors className="h-5 w-5 text-secondary" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Gestisci i servizi offerti
            </p>
            <Button asChild className="w-full" variant="secondary">
              <Link href="/admin/services">Gestisci Servizi</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary transition-colors">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">Appuntamenti</CardTitle>
              <div className="rounded-full bg-primary/10 p-2">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Visualizza tutti gli appuntamenti
            </p>
            <Button asChild className="w-full" variant="outline">
              <Link href="/admin/appointments">Vedi Appuntamenti</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-secondary transition-colors">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">Impostazioni</CardTitle>
              <div className="rounded-full bg-secondary/10 p-2">
                <Settings className="h-5 w-5 text-secondary" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Configura il sistema
            </p>
            <Button asChild className="w-full" variant="outline">
              <Link href="/admin/settings">Impostazioni</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
