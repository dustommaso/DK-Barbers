"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar, Clock, User, Mail, Phone, MoreVertical, Euro } from 'lucide-react';
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { TABLES } from "@/lib/supabase/tables";

type Appointment = {
  id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes: string | null;
  user: {
    full_name: string | null;
    email: string;
    phone: string | null;
  } | null;
  operator: {
    name: string;
  } | null;
  service: {
    name: string;
    duration: number;
    price: number | null;
  } | null;
};

export function AppointmentsList({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter();

  const updateStatus = async (id: string, newStatus: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from(TABLES.APPOINTMENTS)
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      alert("Errore durante l'aggiornamento: " + error.message);
    } else {
      router.refresh();
    }
  };

  const deleteAppointment = async (id: string) => {
    if (!confirm("Sei sicuro di voler eliminare questo appuntamento?")) return;

    const supabase = createClient();
    const { error } = await supabase
      .from(TABLES.APPOINTMENTS)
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
      {appointments.map((appointment) => (
        <Card key={appointment.id} className="border-2">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <CardTitle className="text-lg mb-2">
                  {appointment.service?.name || 'Servizio'}
                </CardTitle>
                <Badge 
                  variant={appointment.status === 'cancelled' ? 'destructive' : 'default'}
                >
                  {appointment.status === 'cancelled' ? 'Cancellato' : 'Confermato'}
                </Badge>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {appointment.status === 'confirmed' && (
                    <DropdownMenuItem onClick={() => updateStatus(appointment.id, 'cancelled')}>
                      Cancella
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem 
                    onClick={() => deleteAppointment(appointment.id)}
                    className="text-destructive"
                  >
                    Elimina
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Date and Time */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {new Date(appointment.appointment_date).toLocaleDateString('it-IT', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{appointment.appointment_time}</span>
              </div>
            </div>

            {/* Client Info */}
            <div className="border-t pt-3 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {appointment.user?.full_name || 'Cliente'}
                </span>
              </div>
              {appointment.user?.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground truncate">
                    {appointment.user.email}
                  </span>
                </div>
              )}
              {appointment.user?.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {appointment.user.phone}
                  </span>
                </div>
              )}
            </div>

            {/* Operator */}
            <div className="border-t pt-3">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Barbiere: <span className="font-medium text-foreground">
                    {appointment.operator?.name || 'Non assegnato'}
                  </span>
                </span>
              </div>
            </div>

            {/* Price */}
            {appointment.service?.price && (
              <div className="border-t pt-3">
                <div className="flex items-center gap-2">
                  <Euro className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold text-lg">
                    € {appointment.service.price.toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* Notes */}
            {appointment.notes && (
              <div className="border-t pt-3">
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Note:</span> {appointment.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
