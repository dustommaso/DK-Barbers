"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, ChevronRight, CalendarIcon, Users, Clock } from 'lucide-react';
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Appointment = {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  notes: string | null;
  user: { full_name: string; email: string; phone: string };
  operator: { name: string };
  service: { name: string; duration_minutes: number; price: number };
};

type CalendarViewProps = {
  appointments: Appointment[];
};

export function CalendarView({ appointments }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"day" | "week" | "month">("week");
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const startOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };

  const startOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const getAppointmentsForDate = (date: string) => {
    return appointments.filter(apt => apt.appointment_date === date);
  };

  const navigate = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate);
    if (view === "day") {
      newDate.setDate(newDate.getDate() + (direction === "next" ? 1 : -1));
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7));
    } else {
      newDate.setMonth(newDate.getMonth() + (direction === "next" ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Day View
  const dayView = useMemo(() => {
    const dateStr = formatDate(currentDate);
    const dayAppointments = getAppointmentsForDate(dateStr);
    const hours = Array.from({ length: 12 }, (_, i) => i + 9); // 9:00 to 20:00

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">
            {currentDate.toLocaleDateString('it-IT', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h3>
          <div className="text-sm text-muted-foreground">
            {dayAppointments.length} appuntamenti
          </div>
        </div>
        
        <div className="border rounded-lg overflow-hidden">
          {hours.map(hour => {
            const hourAppointments = dayAppointments.filter(apt => {
              const aptHour = parseInt(apt.start_time.split(':')[0]);
              return aptHour === hour;
            });

            return (
              <div key={hour} className="border-b last:border-b-0">
                <div className="grid grid-cols-12 min-h-[80px]">
                  <div className="col-span-2 border-r p-3 bg-muted/30 font-medium">
                    {hour.toString().padStart(2, '0')}:00
                  </div>
                  <div className="col-span-10 p-2">
                    {hourAppointments.length > 0 ? (
                      <div className="space-y-2">
                        {hourAppointments.map(apt => (
                          <button
                            key={apt.id}
                            onClick={() => setSelectedAppointment(apt)}
                            className="w-full text-left bg-primary/10 border-l-4 border-primary rounded p-3 hover:bg-primary/20 transition-colors"
                          >
                            <div className="font-semibold">{apt.service.name}</div>
                            <div className="text-sm text-muted-foreground flex items-center gap-2">
                              <Clock className="h-3 w-3" />
                              {apt.start_time.slice(0, 5)} - {apt.end_time.slice(0, 5)}
                            </div>
                            <div className="text-sm flex items-center gap-2 mt-1">
                              <Users className="h-3 w-3" />
                              <span className="font-medium">{apt.user.full_name}</span>
                              <span className="text-muted-foreground">• {apt.operator.name}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="h-full flex items-center text-muted-foreground text-sm">
                        Nessun appuntamento
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }, [currentDate, appointments]);

  // Week View
  const weekView = useMemo(() => {
    const weekStart = startOfWeek(currentDate);
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      return date;
    });

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">
            {weekDays[0].toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })} - {' '}
            {weekDays[6].toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}
          </h3>
        </div>

        <div className="overflow-x-auto -mx-4 px-4">
          <div className="grid grid-cols-7 gap-2 min-w-[700px] md:min-w-0">
            {weekDays.map((date, idx) => {
              const dateStr = formatDate(date);
              const dayAppointments = getAppointmentsForDate(dateStr);
              const isToday = formatDate(new Date()) === dateStr;

              return (
                <Card 
                  key={idx}
                  className={`${isToday ? 'border-primary border-2' : ''}`}
                >
                  <CardHeader className="p-3 pb-2">
                    <CardTitle className="text-sm text-center">
                      <div className="font-medium">
                        {date.toLocaleDateString('it-IT', { weekday: 'short' })}
                      </div>
                      <div className={`text-2xl ${isToday ? 'text-primary' : ''}`}>
                        {date.getDate()}
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-0">
                    <div className="space-y-1">
                      {dayAppointments.length > 0 ? (
                        dayAppointments.slice(0, 3).map(apt => (
                          <button
                            key={apt.id}
                            onClick={() => setSelectedAppointment(apt)}
                            className="w-full text-left bg-primary/10 rounded p-2 text-xs hover:bg-primary/20 transition-colors"
                          >
                            <div className="font-medium truncate">{apt.start_time.slice(0, 5)}</div>
                            <div className="text-muted-foreground truncate">{apt.user.full_name}</div>
                            <div className="text-muted-foreground truncate text-[10px]">{apt.operator.name}</div>
                          </button>
                        ))
                      ) : (
                        <div className="text-xs text-muted-foreground text-center py-2">
                          Nessun appuntamento
                        </div>
                      )}
                      {dayAppointments.length > 3 && (
                        <div className="text-xs text-center text-muted-foreground">
                          +{dayAppointments.length - 3} altri
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    );
  }, [currentDate, appointments]);

  // Month View
  const monthView = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDayOfWeek = monthStart.getDay();
    const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    const days = [];
    
    // Empty cells before month starts
    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(null);
    }
    
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      days.push(date);
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold capitalize">
            {currentDate.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
          </h3>
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(day => (
            <div key={day} className="text-center font-semibold text-xs md:text-sm p-1 md:p-2">
              {day}
            </div>
          ))}
          
          {days.map((date, idx) => {
            if (!date) {
              return <div key={`empty-${idx}`} className="aspect-square" />;
            }

            const dateStr = formatDate(date);
            const dayAppointments = getAppointmentsForDate(dateStr);
            const isToday = formatDate(new Date()) === dateStr;

            return (
              <button
                key={idx}
                onClick={() => {
                  if (dayAppointments.length === 1) {
                    setSelectedAppointment(dayAppointments[0]);
                  } else if (dayAppointments.length > 1) {
                    setCurrentDate(date);
                    setView("day");
                  }
                }}
                className={`aspect-square ${isToday ? 'border-primary border-2' : 'border'} rounded-lg hover:bg-muted/50 transition-colors`}
              >
                <div className="p-1 md:p-2 h-full flex flex-col">
                  <div className={`text-sm md:text-lg font-medium text-center mb-1 ${isToday ? 'text-primary' : ''}`}>
                    {date.getDate()}
                  </div>
                  {dayAppointments.length > 0 && (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="bg-primary rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center text-[10px] md:text-xs text-primary-foreground font-semibold">
                        {dayAppointments.length}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }, [currentDate, appointments]);

  return (
    <>
      <Card className="border-2">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg md:text-xl">Calendario Appuntamenti</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToToday}>
                Oggi
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigate("prev")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigate("next")}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={view} onValueChange={(v) => setView(v as "day" | "week" | "month")}>
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="day" className="text-xs md:text-sm">
                <span className="hidden sm:inline">Giornaliero</span>
                <span className="sm:hidden">Giorno</span>
              </TabsTrigger>
              <TabsTrigger value="week" className="text-xs md:text-sm">
                <span className="hidden sm:inline">Settimanale</span>
                <span className="sm:hidden">Sett.</span>
              </TabsTrigger>
              <TabsTrigger value="month" className="text-xs md:text-sm">
                <span className="hidden sm:inline">Mensile</span>
                <span className="sm:hidden">Mese</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="day">{dayView}</TabsContent>
            <TabsContent value="week">{weekView}</TabsContent>
            <TabsContent value="month">{monthView}</TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={!!selectedAppointment} onOpenChange={(open) => !open && setSelectedAppointment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dettagli Appuntamento</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground">Servizio</div>
                <div className="font-semibold text-lg">{selectedAppointment.service.name}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Data</div>
                  <div className="font-medium">
                    {new Date(selectedAppointment.appointment_date + 'T00:00:00').toLocaleDateString('it-IT', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Orario</div>
                  <div className="font-medium">
                    {selectedAppointment.start_time.slice(0, 5)} - {selectedAppointment.end_time.slice(0, 5)}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Cliente</div>
                <div className="font-medium">{selectedAppointment.user.full_name}</div>
                <div className="text-sm text-muted-foreground">{selectedAppointment.user.email}</div>
                <div className="text-sm text-muted-foreground">{selectedAppointment.user.phone}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Operatore</div>
                <div className="font-medium">{selectedAppointment.operator.name}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Durata</div>
                  <div className="font-medium">{selectedAppointment.service.duration_minutes} minuti</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Prezzo</div>
                  <div className="font-medium">€{selectedAppointment.service.price.toFixed(2)}</div>
                </div>
              </div>
              {selectedAppointment.notes && (
                <div>
                  <div className="text-sm text-muted-foreground">Note</div>
                  <div className="text-sm">{selectedAppointment.notes}</div>
                </div>
              )}
              <div className="flex gap-2">
                <Button asChild className="flex-1">
                  <Link href="/admin/appointments">
                    Vai a Gestione Appuntamenti
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
