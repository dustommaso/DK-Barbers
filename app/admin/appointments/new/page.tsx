"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { Check, Clock, Euro, User, CalendarIcon, ArrowRight, ArrowLeft, Search, UserPlus } from 'lucide-react';
import { TABLES } from "@/lib/supabase/tables";

type Service = {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number | null;
};

type Operator = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string;
  phone: string | null;
};

export default function NewAdminAppointmentPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  
  // Client selection
  const [clientType, setClientType] = useState<'registered' | 'manual'>('registered');
  const [selectedClient, setSelectedClient] = useState<Profile | null>(null);
  const [manualClient, setManualClient] = useState({ name: '', email: '', phone: '' });
  const [openClientSearch, setOpenClientSearch] = useState(false);
  
  // Booking details
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [occupiedSlots, setOccupiedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [openingHours, setOpeningHours] = useState<any[]>([]);
  const [specialClosures, setSpecialClosures] = useState<{start_date: string; end_date: string}[]>([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    const supabase = createClient();
    
    const [servicesResult, operatorsResult, profilesResult, hoursResult, closuresResult] = await Promise.all([
      supabase.from(TABLES.SERVICES).select('*').eq('is_active', true).order('name'),
      supabase.from(TABLES.OPERATORS).select('*').eq('is_active', true).order('name'),
      supabase.from(TABLES.PROFILES).select('id, full_name, email, phone').order('full_name'),
      supabase.from(TABLES.OPENING_HOURS).select('*').order('day_of_week'),
      supabase.from(TABLES.SPECIAL_CLOSURES).select('start_date, end_date')
    ]);

    if (servicesResult.data) setServices(servicesResult.data);
    if (operatorsResult.data) setOperators(operatorsResult.data);
    if (profilesResult.data) setProfiles(profilesResult.data);
    if (hoursResult.data) setOpeningHours(hoursResult.data);
    if (closuresResult.data) setSpecialClosures(closuresResult.data);
  }

  useEffect(() => {
    if (!selectedDate || openingHours.length === 0) {
      setAvailableTimeSlots([]);
      return;
    }

    const dayOfWeek = selectedDate.getDay();
    const dayHours = openingHours.find(h => h.day_of_week === dayOfWeek);

    if (!dayHours || dayHours.is_closed) {
      setAvailableTimeSlots([]);
      return;
    }

    const openTime = dayHours.open_time || '09:00';
    const closeTime = dayHours.close_time || '19:00';

    const [openHour, openMinute] = openTime.split(':').map(Number);
    const [closeHour, closeMinute] = closeTime.split(':').map(Number);

    const slots: string[] = [];
    let currentMinutes = openHour * 60 + openMinute;
    const closeMinutes = closeHour * 60 + closeMinute;

    while (currentMinutes < closeMinutes) {
      const hour = Math.floor(currentMinutes / 60);
      const minute = currentMinutes % 60;
      slots.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
      currentMinutes += 30;
    }

    setAvailableTimeSlots(slots);
  }, [selectedDate, openingHours]);

  const isDateClosed = (date: Date): boolean => {
    if (!date) return false;
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;
    
    return specialClosures.some(closure => {
      return dateString >= closure.start_date && dateString <= closure.end_date;
    });
  };

  const isDayOfWeekClosed = (date: Date): boolean => {
    if (!date || openingHours.length === 0) return false;
    
    const dayOfWeek = date.getDay();
    const dayHours = openingHours.find(h => h.day_of_week === dayOfWeek);
    
    return dayHours?.is_closed || false;
  };

  const isTimeSlotAvailable = (slot: string): boolean => {
    if (!selectedService) return true;
    
    const [slotHour, slotMinute] = slot.split(':').map(Number);
    const slotStartMinutes = slotHour * 60 + slotMinute;
    const slotEndMinutes = slotStartMinutes + selectedService.duration;

    for (let checkMinute = slotStartMinutes; checkMinute < slotEndMinutes; checkMinute += 30) {
      const checkHour = Math.floor(checkMinute / 60);
      const checkMin = checkMinute % 60;
      const checkTime = `${checkHour.toString().padStart(2, '0')}:${checkMin.toString().padStart(2, '0')}`;
      
      if (occupiedSlots.includes(checkTime)) {
        return false;
      }
    }

    return true;
  };

  useEffect(() => {
    const fetchOccupiedSlots = async () => {
      if (!selectedDate || !selectedOperator || !selectedService) {
        setOccupiedSlots([]);
        return;
      }

      setLoadingSlots(true);
      const supabase = createClient();

      try {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
        
        const { data: appointments, error: appointmentsError } = await supabase
          .from(TABLES.APPOINTMENTS)
          .select('appointment_time, service_id')
          .eq('operator_id', selectedOperator.id)
          .eq('appointment_date', dateString)
          .in('status', ['pending', 'confirmed']);

        if (appointmentsError) throw appointmentsError;

        if (!appointments || appointments.length === 0) {
          setOccupiedSlots([]);
          return;
        }

        const serviceIds = [...new Set(appointments.map(a => a.service_id))];
        const { data: services, error: servicesError } = await supabase
          .from(TABLES.SERVICES)
          .select('id, duration')
          .in('id', serviceIds);

        if (servicesError) throw servicesError;

        const servicesMap = new Map(services?.map(s => [s.id, s]) || []);

        const occupied: string[] = [];
        
        appointments.forEach((apt) => {
          const service = servicesMap.get(apt.service_id);
          const [startHour, startMinute] = apt.appointment_time.split(':').map(Number);
          const startTotalMinutes = startHour * 60 + startMinute;
          const duration = service?.duration || 30;
          
          for (let i = 0; i < duration; i += 30) {
            const slotMinutes = startTotalMinutes + i;
            const slotHour = Math.floor(slotMinutes / 60);
            const slotMin = slotMinutes % 60;
            const slotTime = `${slotHour.toString().padStart(2, '0')}:${slotMin.toString().padStart(2, '0')}`;
            if (!occupied.includes(slotTime)) {
              occupied.push(slotTime);
            }
          }
        });

        setOccupiedSlots(occupied);
      } catch (error) {
        console.error('Error fetching occupied slots:', error);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchOccupiedSlots();
  }, [selectedOperator, selectedDate, selectedService]);

  const calculateEndTime = (startTime: string, durationMinutes: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    if (!selectedService || !selectedOperator || !selectedDate || !selectedTime) {
      setError("Completa tutti i campi obbligatori");
      return;
    }

    if (clientType === 'registered' && !selectedClient) {
      setError("Seleziona un cliente registrato");
      return;
    }

    if (clientType === 'manual') {
      if (!manualClient.name || !manualClient.email) {
        setError("Inserisci almeno nome e email del cliente");
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    const supabase = createClient();

    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;

    try {
      let userId = selectedClient?.id;
      let appointmentNotes = notes;

      if (clientType === 'manual') {
        const { data: { user } } = await supabase.auth.getUser();
        userId = user?.id;
        appointmentNotes = `Cliente: ${manualClient.name}\nEmail: ${manualClient.email}${manualClient.phone ? `\nTelefono: ${manualClient.phone}` : ''}\n\n${notes}`;
      }

      if (!userId) {
        throw new Error("Errore nell'identificazione del cliente");
      }

      const { error } = await supabase.from(TABLES.APPOINTMENTS).insert({
        user_id: userId,
        operator_id: selectedOperator.id,
        service_id: selectedService.id,
        appointment_date: dateString,
        appointment_time: selectedTime,
        status: 'confirmed',
        notes: appointmentNotes || null,
      });

      if (error) throw error;

      setSuccess(true);

      setTimeout(() => {
        router.push("/admin/appointments");
        router.refresh();
      }, 2000);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Si è verificato un errore");
    } finally {
      setIsLoading(false);
    }
  };

  const canProceedFromStep1 = clientType === 'registered' ? selectedClient !== null : (manualClient.name && manualClient.email);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2">Nuovo Appuntamento</h1>
        <p className="text-muted-foreground">
          Crea un appuntamento per un cliente
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 md:gap-4 overflow-x-auto px-4">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="flex items-center flex-shrink-0">
            <div
              className={`flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full border-2 font-semibold text-sm md:text-base ${
                s <= step
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background border-border text-muted-foreground'
              }`}
            >
              {s < step ? <Check className="h-4 w-4 md:h-5 md:w-5" /> : s}
            </div>
            {s < 5 && (
              <div
                className={`w-8 md:w-12 h-1 mx-1 md:mx-2 ${
                  s < step ? 'bg-primary' : 'bg-border'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Seleziona il Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Card
                className={`cursor-pointer transition-all hover:border-primary ${
                  clientType === 'registered'
                    ? 'border-primary border-2 bg-primary/5'
                    : 'border-2'
                }`}
                onClick={() => setClientType('registered')}
              >
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Cliente Registrato
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Scegli da un cliente già registrato
                  </p>
                </CardContent>
              </Card>

              <Card
                className={`cursor-pointer transition-all hover:border-primary ${
                  clientType === 'manual'
                    ? 'border-primary border-2 bg-primary/5'
                    : 'border-2'
                }`}
                onClick={() => setClientType('manual')}
              >
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <UserPlus className="h-5 w-5" />
                    Cliente Manuale
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Inserisci i dati di un nuovo cliente
                  </p>
                </CardContent>
              </Card>
            </div>

            {clientType === 'registered' && (
              <div className="space-y-2">
                <Label>Cerca Cliente</Label>
                <div className="flex justify-center">
                  <div className="w-full justify-between">
                    {selectedClient
                      ? `${selectedClient.full_name || 'Senza nome'} (${selectedClient.email})`
                      : "Seleziona cliente..."}
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </div>
                </div>
              </div>
            )}

            {clientType === 'manual' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName">Nome Cliente *</Label>
                  <Input
                    id="clientName"
                    value={manualClient.name}
                    onChange={(e) => setManualClient({ ...manualClient, name: e.target.value })}
                    placeholder="Mario Rossi"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientEmail">Email *</Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    value={manualClient.email}
                    onChange={(e) => setManualClient({ ...manualClient, email: e.target.value })}
                    placeholder="mario.rossi@email.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientPhone">Telefono</Label>
                  <Input
                    id="clientPhone"
                    type="tel"
                    value={manualClient.phone}
                    onChange={(e) => setManualClient({ ...manualClient, phone: e.target.value })}
                    placeholder="+39 123 456 7890"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4">
              <Button
                onClick={() => setStep(2)}
                disabled={!canProceedFromStep1}
                size="lg"
              >
                Continua
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Service selection - reusing existing booking flow UI */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Seleziona il Servizio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <Card
                  key={service.id}
                  className={`cursor-pointer transition-all hover:border-primary ${
                    selectedService?.id === service.id
                      ? 'border-primary border-2 bg-primary/5'
                      : 'border-2'
                  }`}
                  onClick={() => setSelectedService(service)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {service.description && (
                      <p className="text-sm text-muted-foreground">
                        {service.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{service.duration} min</span>
                      </div>
                      {service.price && (
                        <div className="flex items-center gap-2">
                          <Euro className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{service.price.toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                    {selectedService?.id === service.id && (
                      <Badge className="mt-2">Selezionato</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="flex justify-between mt-6">
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                size="lg"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
              <Button
                onClick={() => setStep(3)}
                disabled={!selectedService}
                size="lg"
              >
                Continua
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Operator selection - reusing existing booking flow UI */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Seleziona il Barbiere</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {operators.map((operator) => (
                <Card
                  key={operator.id}
                  className={`cursor-pointer transition-all hover:border-primary ${
                    selectedOperator?.id === operator.id
                      ? 'border-primary border-2 bg-primary/5'
                      : 'border-2'
                  }`}
                  onClick={() => setSelectedOperator(operator)}
                >
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      {operator.avatar_url ? (
                        <img 
                          src={operator.avatar_url || "/placeholder.svg"} 
                          alt={operator.name}
                          className="h-12 w-12 rounded-full object-cover border-2"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center border-2">
                          <User className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                      <CardTitle className="text-lg flex-1">{operator.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {selectedOperator?.id === operator.id && (
                      <Badge className="mt-2">Selezionato</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="flex justify-between mt-6">
              <Button
                onClick={() => setStep(2)}
                variant="outline"
                size="lg"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
              <Button
                onClick={() => setStep(4)}
                disabled={!selectedOperator}
                size="lg"
              >
                Continua
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Date and time selection - reusing existing booking flow UI */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Seleziona Data e Ora</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label className="text-base mb-3 block">Data</Label>
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => 
                    date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                    isDateClosed(date) ||
                    isDayOfWeekClosed(date)
                  }
                  className="rounded-md border"
                />
              </div>
            </div>

            {selectedDate && availableTimeSlots.length > 0 && (
              <div>
                <Label className="text-base mb-3 block">
                  Orario
                  {loadingSlots && (
                    <span className="text-sm text-muted-foreground ml-2">
                      (Caricamento disponibilità...)
                    </span>
                  )}
                </Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {availableTimeSlots.map((time) => {
                    const available = isTimeSlotAvailable(time);
                    return (
                      <Button
                        key={time}
                        variant={selectedTime === time ? "default" : "outline"}
                        className="w-full"
                        onClick={() => setSelectedTime(time)}
                        disabled={!available || loadingSlots}
                      >
                        {time}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-between pt-4">
              <Button
                onClick={() => setStep(3)}
                variant="outline"
                size="lg"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
              <Button
                onClick={() => setStep(5)}
                disabled={!selectedDate || !selectedTime}
                size="lg"
              >
                Continua
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 5: Confirmation */}
      {step === 5 && (
        <Card>
          <CardHeader>
            <CardTitle>Conferma Prenotazione</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <div className="rounded-full bg-primary/10 p-2">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Cliente</p>
                  {clientType === 'registered' ? (
                    <>
                      <p className="text-sm text-muted-foreground">{selectedClient?.full_name || 'Senza nome'}</p>
                      <p className="text-sm text-muted-foreground">{selectedClient?.email}</p>
                      {selectedClient?.phone && (
                        <p className="text-sm text-muted-foreground">{selectedClient.phone}</p>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">{manualClient.name}</p>
                      <p className="text-sm text-muted-foreground">{manualClient.email}</p>
                      {manualClient.phone && (
                        <p className="text-sm text-muted-foreground">{manualClient.phone}</p>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <div className="rounded-full bg-primary/10 p-2">
                  <CalendarIcon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Servizio</p>
                  <p className="text-sm text-muted-foreground">{selectedService?.name}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {selectedService?.duration} min
                    </span>
                    {selectedService?.price && (
                      <span className="flex items-center gap-1">
                        <Euro className="h-4 w-4" />
                        {selectedService.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <div className="rounded-full bg-secondary/10 p-2">
                  <User className="h-5 w-5 text-secondary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Barbiere</p>
                  <p className="text-sm text-muted-foreground">{selectedOperator?.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <div className="rounded-full bg-primary/10 p-2">
                  <CalendarIcon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Data e Ora</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedDate?.toLocaleDateString('it-IT', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedTime} - {selectedService && selectedTime && calculateEndTime(selectedTime, selectedService.duration)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Note (opzionale)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Aggiungi eventuali note..."
                rows={3}
              />
            </div>

            {success && (
              <div className="text-sm text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400 p-4 rounded-md border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5" />
                  <span className="font-semibold">
                    Appuntamento creato con successo!
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="flex justify-between pt-4">
              <Button
                onClick={() => setStep(4)}
                variant="outline"
                size="lg"
                disabled={isLoading || success}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading || success}
                size="lg"
              >
                {isLoading ? "Creazione..." : success ? "Appuntamento Creato!" : "Conferma Appuntamento"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
