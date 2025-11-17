"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TABLES } from "@/lib/supabase/tables";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, TrendingUp, Users, Briefcase, Clock, Euro } from 'lucide-react';
import { format, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { it } from "date-fns/locale";

interface Appointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  service_id: string;
  operator_id: string;
  user_id: string;
}

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
}

interface Operator {
  id: string;
  name: string;
}

interface Profile {
  id: string;
  full_name: string;
}

export default function ReportsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"week" | "month" | "all">("month");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const supabase = createClient();

    const [appointmentsRes, servicesRes, operatorsRes, profilesRes] = await Promise.all([
      supabase.from(TABLES.APPOINTMENTS).select("*").order("appointment_date", { ascending: false }),
      supabase.from(TABLES.SERVICES).select("*"),
      supabase.from(TABLES.OPERATORS).select("*"),
      supabase.from(TABLES.PROFILES).select("id, full_name"),
    ]);

    setAppointments(appointmentsRes.data || []);
    setServices(servicesRes.data || []);
    setOperators(operatorsRes.data || []);
    setProfiles(profilesRes.data || []);
    setLoading(false);
  };

  const filterByPeriod = (appointments: Appointment[]) => {
    const now = new Date();
    
    return appointments.filter(apt => {
      const aptDate = parseISO(apt.appointment_date);
      
      if (period === "week") {
        return isWithinInterval(aptDate, { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) });
      } else if (period === "month") {
        return isWithinInterval(aptDate, { start: startOfMonth(now), end: endOfMonth(now) });
      }
      return true;
    });
  };

  const filteredAppointments = filterByPeriod(appointments);
  const completedAppointments = filteredAppointments.filter(a => a.status === "completed");
  const futureAppointments = filteredAppointments.filter(a => parseISO(a.appointment_date) >= new Date() && a.status === "confirmed");

  // Calcolo valore totale
  const totalRevenue = completedAppointments.reduce((sum, apt) => {
    const service = services.find(s => s.id === apt.service_id);
    return sum + (service?.price || 0);
  }, 0);

  const projectedRevenue = futureAppointments.reduce((sum, apt) => {
    const service = services.find(s => s.id === apt.service_id);
    return sum + (service?.price || 0);
  }, 0);

  // Servizi più richiesti
  const serviceStats = services.map(service => {
    const count = filteredAppointments.filter(a => a.service_id === service.id).length;
    const revenue = completedAppointments
      .filter(a => a.service_id === service.id)
      .reduce((sum) => sum + service.price, 0);
    return { ...service, count, revenue };
  }).sort((a, b) => b.count - a.count);

  // Operatori più richiesti
  const operatorStats = operators.map(operator => {
    const count = filteredAppointments.filter(a => a.operator_id === operator.id).length;
    const revenue = completedAppointments
      .filter(a => a.operator_id === operator.id)
      .reduce((sum, apt) => {
        const service = services.find(s => s.id === apt.service_id);
        return sum + (service?.price || 0);
      }, 0);
    return { ...operator, count, revenue };
  }).sort((a, b) => b.count - a.count);

  // Orari più richiesti
  const timeSlots: { [key: string]: number } = {};
  filteredAppointments.forEach(apt => {
    const hour = apt.appointment_time.split(":")[0];
    timeSlots[hour] = (timeSlots[hour] || 0) + 1;
  });
  const popularTimes = Object.entries(timeSlots)
    .map(([hour, count]) => ({ hour: `${hour}:00`, count }))
    .sort((a, b) => b.count - a.count);

  // Giorni più richiesti
  const dayStats: { [key: string]: number } = {};
  filteredAppointments.forEach(apt => {
    const date = parseISO(apt.appointment_date);
    const dayName = format(date, "EEEE", { locale: it });
    dayStats[dayName] = (dayStats[dayName] || 0) + 1;
  });
  const popularDays = Object.entries(dayStats)
    .map(([day, count]) => ({ day, count }))
    .sort((a, b) => b.count - a.count);

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Caricamento dati...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Reportistica</h1>
          <p className="text-sm text-muted-foreground">Analisi delle prenotazioni</p>
        </div>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as any)} className="w-full sm:w-auto">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="week" className="text-xs md:text-sm">Settimana</TabsTrigger>
            <TabsTrigger value="month" className="text-xs md:text-sm">Mese</TabsTrigger>
            <TabsTrigger value="all" className="text-xs md:text-sm">Tutto</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appuntamenti Completati</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedAppointments.length}</div>
            <p className="text-xs text-muted-foreground">
              {period === "week" ? "Questa settimana" : period === "month" ? "Questo mese" : "In totale"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fatturato Realizzato</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Da appuntamenti completati</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prenotazioni Future</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{futureAppointments.length}</div>
            <p className="text-xs text-muted-foreground">Appuntamenti confermati</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fatturato Previsto</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{projectedRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Da prenotazioni future</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="services" className="space-y-4">
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="services" className="text-xs md:text-sm">Servizi</TabsTrigger>
          <TabsTrigger value="operators" className="text-xs md:text-sm">Operatori</TabsTrigger>
          <TabsTrigger value="schedule" className="text-xs md:text-sm">
            <span className="hidden sm:inline">Orari e Giorni</span>
            <span className="sm:hidden">Orari</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Analisi Servizi
              </CardTitle>
              <CardDescription>Performance e preferenze per ciascun servizio</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 md:space-y-4">
                {serviceStats.map((service, index) => (
                  <div key={service.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 md:p-4 border rounded-lg">
                    <div className="flex items-center gap-3 md:gap-4">
                      <div className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary text-primary-foreground font-bold text-sm">
                        {index + 1}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm md:text-base truncate">{service.name}</p>
                        <p className="text-xs md:text-sm text-muted-foreground">
                          €{service.price.toFixed(2)} • {service.duration} min
                        </p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right pl-10 sm:pl-0">
                      <p className="font-bold text-sm md:text-base">{service.count} prenotazioni</p>
                      <p className="text-xs md:text-sm text-muted-foreground">€{service.revenue.toFixed(2)} fatturato</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="operators" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Analisi Operatori
              </CardTitle>
              <CardDescription>Performance e preferenze per ciascun operatore</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 md:space-y-4">
                {operatorStats.map((operator, index) => (
                  <div key={operator.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 md:p-4 border rounded-lg">
                    <div className="flex items-center gap-3 md:gap-4">
                      <div className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary text-primary-foreground font-bold text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-sm md:text-base">{operator.name}</p>
                        <p className="text-xs md:text-sm text-muted-foreground">Operatore</p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right pl-10 sm:pl-0">
                      <p className="font-bold text-sm md:text-base">{operator.count} prenotazioni</p>
                      <p className="text-xs md:text-sm text-muted-foreground">€{operator.revenue.toFixed(2)} fatturato</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Orari Più Richiesti
                </CardTitle>
                <CardDescription>Fasce orarie con maggiori prenotazioni</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {popularTimes.slice(0, 8).map((time, index) => (
                    <div key={time.hour} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-muted-foreground">#{index + 1}</span>
                        <span className="font-medium">{time.hour}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary rounded-full h-2"
                            style={{ width: `${(time.count / popularTimes[0].count) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold w-8 text-right">{time.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Giorni Più Richiesti
                </CardTitle>
                <CardDescription>Giorni della settimana con maggiori prenotazioni</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {popularDays.map((day, index) => (
                    <div key={day.day} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-muted-foreground">#{index + 1}</span>
                        <span className="font-medium capitalize">{day.day}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary rounded-full h-2"
                            style={{ width: `${(day.count / popularDays[0].count) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold w-8 text-right">{day.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
