'use client'

import { useEffect, useState } from 'react';
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Calendar, Clock, User, Plus, X, AlertCircle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { TABLES } from "@/lib/supabase/tables";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialog, setCancelDialog] = useState<{ open: boolean; appointment: any; canCancel: boolean }>({
    open: false,
    appointment: null,
    canCancel: true
  });
  const { toast } = useToast();
  
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const supabase = createClient();
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    setUser(currentUser);

    console.log('[v0] Dashboard loading data with tables:', TABLES.APPOINTMENTS);

    if (currentUser) {
      const { data: rawAppointments } = await supabase
        .from(TABLES.APPOINTMENTS)
        .select("*")
        .eq("user_id", currentUser.id)
        .order("appointment_date", { ascending: true })
        .order("appointment_time", { ascending: true });

      const { data: operators } = await supabase
        .from(TABLES.OPERATORS)
        .select("id, name");

      const { data: services } = await supabase
        .from(TABLES.SERVICES)
        .select("id, name, duration, price");

      const combinedAppointments = rawAppointments?.map(apt => ({
        ...apt,
        operator: operators?.find(o => o.id === apt.operator_id) || null,
        service: services?.find(s => s.id === apt.service_id) || null
      })) || [];

      setAppointments(combinedAppointments);
    }
    setLoading(false);
  }

  function checkCancellationAllowed(appointment: any) {
    const now = new Date();
    const appointmentDateTime = new Date(`${appointment.appointment_date}T${appointment.appointment_time}`);
    const hoursDifference = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursDifference >= 24;
  }

  function handleCancelClick(appointment: any) {
    const canCancel = checkCancellationAllowed(appointment);
    setCancelDialog({
      open: true,
      appointment,
      canCancel
    });
  }

  async function confirmCancellation() {
    if (!cancelDialog.appointment) return;

    const supabase = createClient();
    const { error } = await supabase
      .from(TABLES.APPOINTMENTS)
      .update({ status: 'cancelled' })
      .eq("id", cancelDialog.appointment.id);

    if (error) {
      toast({
        title: "Errore",
        description: "Impossibile cancellare l'appuntamento. Riprova.",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Appuntamento cancellato",
        description: "La tua prenotazione è stata cancellata con successo.",
      });
      loadData();
    }

    setCancelDialog({ open: false, appointment: null, canCancel: true });
  }

  if (loading) {
    return <div className="flex items-center justify-center py-12">Caricamento...</div>;
  }

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  const upcomingAppointments = appointments?.filter(apt => {
    const aptDate = apt.appointment_date;
    return aptDate >= today && apt.status !== 'cancelled';
  }) || [];

  const pastAppointments = appointments?.filter(apt => {
    const aptDate = apt.appointment_date;
    return aptDate < today || apt.status === 'cancelled';
  }) || [];

  return (
    <div className="space-y-6 md:space-y-8 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center">
        <div>
          <h1 className="text-2xl md:text-4xl font-bold mb-2">I Miei Appuntamenti</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Gestisci le tue prenotazioni
          </p>
        </div>
        <Button asChild size="default" className="w-full sm:w-auto">
          <Link href="/booking">
            <Plus className="h-5 w-5 mr-2" />
            Nuova Prenotazione
          </Link>
        </Button>
      </div>

      {/* Upcoming Appointments */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-4">Prossimi Appuntamenti</h2>
        {upcomingAppointments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {upcomingAppointments.map((appointment) => (
              <Card key={appointment.id} className="border-2">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">
                      {appointment.service?.name || 'Servizio'}
                    </CardTitle>
                    <Badge 
                      variant={
                        appointment.status === 'confirmed' ? 'default' : 
                        appointment.status === 'pending' ? 'secondary' : 
                        'outline'
                      }
                    >
                      {appointment.status === 'confirmed' ? 'Confermato' :
                       appointment.status === 'pending' ? 'In Attesa' :
                       appointment.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-xs md:text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="line-clamp-2">{new Date(appointment.appointment_date).toLocaleDateString('it-IT', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs md:text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span>{appointment.appointment_time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs md:text-sm">
                    <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span>{appointment.operator?.name || 'Operatore'}</span>
                  </div>
                  {appointment.service?.price && (
                    <div className="pt-2 border-t">
                      <span className="font-semibold text-lg">€ {appointment.service.price.toFixed(2)}</span>
                    </div>
                  )}
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="w-full mt-4"
                    onClick={() => handleCancelClick(appointment)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancella Appuntamento
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Non hai appuntamenti in programma
              </p>
              <Button asChild>
                <Link href="/booking">
                  <Plus className="h-4 w-4 mr-2" />
                  Prenota Ora
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Past Appointments */}
      {pastAppointments.length > 0 && (
        <div>
          <h2 className="text-xl md:text-2xl font-bold mb-4">Storico</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {pastAppointments.slice(0, 6).map((appointment) => (
              <Card key={appointment.id} className="border opacity-60">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">
                      {appointment.service?.name || 'Servizio'}
                    </CardTitle>
                    <Badge variant="outline">
                      {appointment.status === 'completed' ? 'Completato' :
                       appointment.status === 'cancelled' ? 'Cancellato' :
                       appointment.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-xs md:text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span>{new Date(appointment.appointment_date).toLocaleDateString('it-IT')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs md:text-sm">
                    <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span>{appointment.operator?.name || 'Operatore'}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <AlertDialog open={cancelDialog.open} onOpenChange={(open) => setCancelDialog({ ...cancelDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {cancelDialog.canCancel ? (
                <>Conferma Cancellazione</>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  Cancellazione Non Consentita
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {cancelDialog.canCancel ? (
                <>
                  Sei sicuro di voler cancellare questo appuntamento?
                  <div className="mt-4 p-3 bg-muted rounded-md text-sm">
                    <div className="font-medium text-foreground mb-1">
                      {cancelDialog.appointment?.service?.name}
                    </div>
                    <div className="text-muted-foreground">
                      {cancelDialog.appointment && new Date(cancelDialog.appointment.appointment_date).toLocaleDateString('it-IT', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })} alle {cancelDialog.appointment?.appointment_time}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  Non è possibile cancellare questo appuntamento poiché mancano meno di 24 ore.
                  <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-sm">
                    <p className="font-medium text-foreground mb-2">
                      Per cancellare questo appuntamento, contattaci telefonicamente:
                    </p>
                    <p className="text-foreground">
                      📞 <span className="font-semibold">+39 123 456 7890</span>
                    </p>
                  </div>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {cancelDialog.canCancel ? 'Annulla' : 'Chiudi'}
            </AlertDialogCancel>
            {cancelDialog.canCancel && (
              <AlertDialogAction onClick={confirmCancellation} className="bg-destructive hover:bg-destructive/90">
                Conferma Cancellazione
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
