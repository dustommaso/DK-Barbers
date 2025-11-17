"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppointmentsList } from "@/components/appointments-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, CheckCircle2, XCircle, Filter } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type Appointment = {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  notes: string | null;
  user: {
    full_name: string | null;
    email: string;
    phone: string | null;
  } | null;
  operator: {
    id: string;
    name: string;
  } | null;
  service: {
    name: string;
    duration_minutes: number;
    price: number | null;
  } | null;
};

type Operator = {
  id: string;
  name: string;
};

export function AppointmentsManager({ 
  appointments, 
  operators 
}: { 
  appointments: Appointment[];
  operators: Operator[];
}) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedOperator, setSelectedOperator] = useState<string>("all");
  const [clientSearch, setClientSearch] = useState("");

  const today = new Date().toISOString().split('T')[0];

  const filteredAppointments = useMemo(() => {
    return appointments.filter(apt => {
      // Date range filter
      if (dateFrom && apt.appointment_date < dateFrom) return false;
      if (dateTo && apt.appointment_date > dateTo) return false;
      
      // Operator filter
      if (selectedOperator !== "all" && apt.operator?.id !== selectedOperator) return false;
      
      // Client search filter (name or email)
      if (clientSearch) {
        const searchLower = clientSearch.toLowerCase();
        const nameMatch = apt.user?.full_name?.toLowerCase().includes(searchLower);
        const emailMatch = apt.user?.email?.toLowerCase().includes(searchLower);
        if (!nameMatch && !emailMatch) return false;
      }
      
      return true;
    });
  }, [appointments, dateFrom, dateTo, selectedOperator, clientSearch]);

  const confirmedAppointments = filteredAppointments.filter(apt => 
    (apt.status === 'confirmed' || apt.status === 'pending') && apt.appointment_date >= today
  );
  const cancelledAppointments = filteredAppointments.filter(apt => apt.status === 'cancelled');
  const pastAppointments = filteredAppointments.filter(apt => 
    (apt.status === 'confirmed' || apt.status === 'pending') && apt.appointment_date < today
  );

  const clearFilters = () => {
    setDateFrom("");
    setDateTo("");
    setSelectedOperator("all");
    setClientSearch("");
  };

  const hasActiveFilters = dateFrom || dateTo || selectedOperator !== "all" || clientSearch;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Gestione Appuntamenti</h1>
        <p className="text-muted-foreground">
          Visualizza e gestisci tutti gli appuntamenti del salone
        </p>
      </div>

      <Card className="border-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtri
            </CardTitle>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Cancella filtri
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Date From */}
            <div className="space-y-2">
              <Label htmlFor="dateFrom">Data da</Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            {/* Date To */}
            <div className="space-y-2">
              <Label htmlFor="dateTo">Data a</Label>
              <Input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>

            {/* Operator Filter */}
            <div className="space-y-2">
              <Label htmlFor="operator">Operatore</Label>
              <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                <SelectTrigger id="operator">
                  <SelectValue placeholder="Tutti gli operatori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tutti gli operatori</SelectItem>
                  {operators.map((op) => (
                    <SelectItem key={op.id} value={op.id}>
                      {op.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Client Search */}
            <div className="space-y-2">
              <Label htmlFor="client">Cliente</Label>
              <Input
                id="client"
                type="text"
                placeholder="Cerca per nome o email"
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="border-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Confermati</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{confirmedAppointments.length}</div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Passati</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pastAppointments.length}</div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Cancellati</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cancelledAppointments.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="confirmed" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="confirmed">
            Confermati ({confirmedAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            Passati ({pastAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="cancelled">
            Cancellati ({cancelledAppointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="confirmed">
          {confirmedAppointments.length > 0 ? (
            <AppointmentsList appointments={confirmedAppointments} />
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {hasActiveFilters 
                    ? "Nessun appuntamento trovato con i filtri selezionati"
                    : "Nessun appuntamento confermato o pendente"
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="past">
          {pastAppointments.length > 0 ? (
            <AppointmentsList appointments={pastAppointments} />
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {hasActiveFilters 
                    ? "Nessun appuntamento trovato con i filtri selezionati"
                    : "Nessun appuntamento passato"
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="cancelled">
          {cancelledAppointments.length > 0 ? (
            <AppointmentsList appointments={cancelledAppointments} />
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <XCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {hasActiveFilters 
                    ? "Nessun appuntamento trovato con i filtri selezionati"
                    : "Nessun appuntamento cancellato"
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
