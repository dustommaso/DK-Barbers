"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { Check, Euro, User, CalendarIcon, Search, UserPlus, Clock, Users } from 'lucide-react';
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

export default function QuickBookingPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  
  // Client selection
  const [clientType, setClientType] = useState<'registered' | 'manual'>('registered');
  const [selectedClient, setSelectedClient] = useState<Profile | null>(null);
  const [manualClient, setManualClient] = useState({ name: '', email: '', phone: '+39 ' });
  const [openClientSearch, setOpenClientSearch] = useState(false);
  
  // Booking details
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedOperator, setSelectedOperator] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [openingHours, setOpeningHours] = useState<any[]>([]);
  const [specialClosures, setSpecialClosures] = useState<{start_date: string; end_date: string}[]>([]);
  const [anyOperator, setAnyOperator] = useState(false);
  const [availableOperatorsBySlot, setAvailableOperatorsBySlot] = useState<Record<string, Operator[]>>({});
  const [loadingSlots, setLoadingSlots] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    loadInitialData();
    fetchBusinessHours();
  }, []);

  async function loadInitialData() {
    const supabase = createClient();
    
    const [servicesResult, operatorsResult, profilesResult] = await Promise.all([
      supabase.from(TABLES.SERVICES).select('*').eq('is_active', true).order('name'),
      supabase.from(TABLES.OPERATORS).select('*').eq('is_active', true).order('name'),
      supabase.from(TABLES.PROFILES).select('id, full_name, email, phone').order('full_name'),
    ]);

    if (servicesResult.data) setServices(servicesResult.data);
    if (operatorsResult.data) setOperators(operatorsResult.data);
    if (profilesResult.data) setProfiles(profilesResult.data);
  }

  async function fetchBusinessHours() {
    const supabase = createClient();
    
    const { data: hours } = await supabase
      .from(TABLES.OPENING_HOURS)
      .select('*')
      .order('day_of_week');
    
    const { data: closures } = await supabase
      .from(TABLES.SPECIAL_CLOSURES)
      .select('start_date, end_date');
    
    if (hours) setOpeningHours(hours);
    if (closures) setSpecialClosures(closures);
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

  useEffect(() => {
    if (!selectedDate || !selectedService || !anyOperator) {
      setAvailableOperatorsBySlot({});
      return;
    }

    setLoadingSlots(true);
    const supabase = createClient();

    (async () => {
      try {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
        
        const { data: appointments } = await supabase
          .from(TABLES.APPOINTMENTS)
          .select('operator_id, appointment_time, service_id')
          .eq('appointment_date', dateString)
          .in('status', ['pending', 'confirmed']);

        const serviceIds = [...new Set(appointments?.map(apt => apt.service_id) || [])];
        const { data: servicesData } = await supabase
          .from(TABLES.SERVICES)
          .select('id, duration')
          .in('id', serviceIds);

        const servicesMap = new Map(servicesData?.map(s => [s.id, s]) || []);

        const operatorOccupiedSlots: Record<string, string[]> = {};
        
        if (appointments) {
          appointments.forEach((apt: any) => {
            const service = servicesMap.get(apt.service_id);
            
            if (!operatorOccupiedSlots[apt.operator_id]) {
              operatorOccupiedSlots[apt.operator_id] = [];
            }

            const [startHour, startMinute] = apt.appointment_time.split(':').map(Number);
            const startTotalMinutes = startHour * 60 + startMinute;
            const duration = service?.duration || 30;
            
            for (let i = 0; i < duration; i += 30) {
              const slotMinutes = startTotalMinutes + i;
              const slotHour = Math.floor(slotMinutes / 60);
              const slotMin = slotMinutes % 60;
              const slotTime = `${slotHour.toString().padStart(2, '0')}:${slotMin.toString().padStart(2, '0')}`;
              if (!operatorOccupiedSlots[apt.operator_id].includes(slotTime)) {
                operatorOccupiedSlots[apt.operator_id].push(slotTime);
              }
            }
          });
        }

        const slotAvailability: Record<string, Operator[]> = {};
        const selectedServiceData = services.find(s => s.id === selectedService);
        
        availableTimeSlots.forEach((slot) => {
          const [slotHour, slotMinute] = slot.split(':').map(Number);
          const slotStartMinutes = slotHour * 60 + slotMinute;
          const slotEndMinutes = slotStartMinutes + (selectedServiceData?.duration || 30);

          const availableOps = operators.filter((op) => {
            const opOccupied = operatorOccupiedSlots[op.id] || [];
            
            for (let checkMinute = slotStartMinutes; checkMinute < slotEndMinutes; checkMinute += 30) {
              const checkHour = Math.floor(checkMinute / 60);
              const checkMin = checkMinute % 60;
              const checkTime = `${checkHour.toString().padStart(2, '0')}:${checkMin.toString().padStart(2, '0')}`;
              
              if (opOccupied.includes(checkTime)) {
                return false;
              }
            }
            
            return true;
          });

          slotAvailability[slot] = availableOps;
        });

        setAvailableOperatorsBySlot(slotAvailability);
      } catch (error) {
        console.error('Error calculating available operators:', error);
      } finally {
        setLoadingSlots(false);
      }
    })();
  }, [selectedDate, selectedService, anyOperator, operators, availableTimeSlots, services]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedService || !selectedOperator || !selectedDate || !selectedTime) {
      toast({
        title: "Errore",
        description: "Completa tutti i campi obbligatori",
        variant: "destructive",
      });
      return;
    }

    if (clientType === 'registered' && !selectedClient) {
      toast({
        title: "Errore",
        description: "Seleziona un cliente registrato",
        variant: "destructive",
      });
      return;
    }

    if (clientType === 'manual') {
      if (!manualClient.name) {
        toast({
          title: "Errore",
          description: "Inserisci il nome del cliente",
          variant: "destructive",
        });
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    const supabase = createClient();

    try {
      let userId = selectedClient?.id;
      let appointmentNotes = notes;
      let clientPhone = '';
      let clientName = '';

      if (clientType === 'manual') {
        const { data: { user } } = await supabase.auth.getUser();
        userId = user?.id;
        clientPhone = manualClient.phone;
        clientName = manualClient.name;
        const emailInfo = manualClient.email ? `\nEmail: ${manualClient.email}` : '';
        appointmentNotes = `Cliente: ${manualClient.name}${emailInfo}${manualClient.phone ? `\nTelefono: ${manualClient.phone}` : ''}\n\n${notes}`;
      } else if (selectedClient) {
        clientPhone = selectedClient.phone || '';
        clientName = selectedClient.full_name || '';
      }

      if (!userId) {
        throw new Error("Errore nell'identificazione del cliente");
      }

      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;

      const { data: newAppointment, error: appointmentError } = await supabase
        .from(TABLES.APPOINTMENTS)
        .insert({
          user_id: userId,
          operator_id: selectedOperator,
          service_id: selectedService,
          appointment_date: dateString,
          appointment_time: selectedTime,
          status: 'confirmed',
          notes: appointmentNotes || null,
        })
        .select()
        .single();

      if (appointmentError) throw appointmentError;

      console.log('[v0] Appointment created:', newAppointment.id);

      if (clientPhone && newAppointment?.id) {
        try {
          console.log('[v0] Sending WhatsApp to:', clientPhone);
          const whatsappResponse = await fetch('/api/send-whatsapp-confirmation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              appointmentId: newAppointment.id,
              manualPhone: clientType === 'manual' ? clientPhone : undefined,
              manualName: clientType === 'manual' ? clientName : undefined,
            })
          });
          
          const whatsappResult = await whatsappResponse.json();
          console.log('[v0] WhatsApp result:', whatsappResult);
          
          if (whatsappResult.success) {
            console.log('[v0] WhatsApp confirmation sent successfully');
          } else {
            console.error('[v0] WhatsApp error:', whatsappResult.error);
          }
        } catch (whatsappError) {
          console.error('[v0] Error sending WhatsApp:', whatsappError);
        }
      }

      console.log('[v0] Showing success toast');
      toast({
        title: "Successo!",
        description: "Appuntamento creato con successo",
      });

      console.log('[v0] Redirecting to admin calendar');
      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 1500);
      
    } catch (error: unknown) {
      console.error('[v0] Error creating appointment:', error);
      const errorMessage = error instanceof Error ? error.message : "Si è verificato un errore";
      toast({
        title: "Errore",
        description: errorMessage,
        variant: "destructive",
      });
      setError(errorMessage);
      setIsLoading(false);
    }
  };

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
    
    if (anyOperator) {
      return (availableOperatorsBySlot[slot]?.length || 0) > 0;
    }
    
    return true;
  };

  const selectedServiceData = services.find(s => s.id === selectedService);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Prenotazione Rapida</h1>
        <p className="text-muted-foreground">
          Crea velocemente un appuntamento per un cliente
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Dettagli Appuntamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Cliente */}
            <div className="space-y-4">
              <Label className="text-base">Tipo Cliente</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant={clientType === 'registered' ? "default" : "outline"}
                  className="h-auto py-4"
                  onClick={() => setClientType('registered')}
                >
                  <User className="h-5 w-5 mr-2" />
                  Cliente Registrato
                </Button>
                <Button
                  type="button"
                  variant={clientType === 'manual' ? "default" : "outline"}
                  className="h-auto py-4"
                  onClick={() => setClientType('manual')}
                >
                  <UserPlus className="h-5 w-5 mr-2" />
                  Cliente Manuale
                </Button>
              </div>

              {clientType === 'registered' && (
                <div className="space-y-2">
                  <Label>Cliente *</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profiles.map((profile) => (
                      <Button
                        key={profile.id}
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={false}
                        className="w-full justify-between"
                        onClick={() => setSelectedClient(profile)}
                      >
                        {`${profile.full_name || 'Senza nome'} (${profile.email})`}
                      </Button>
                    ))}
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
                    <Label htmlFor="clientEmail">Email</Label>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Servizio */}
              <div className="space-y-2">
                <Label htmlFor="service">Servizio *</Label>
                <select value={selectedService} onChange={e => setSelectedService(e.target.value)} id="service" className="w-full h-auto py-4 border rounded">
                  <option value="">Seleziona servizio...</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} - {service.duration}min {service.price ? `- €${service.price.toFixed(2)}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="operator">Barbiere *</Label>
                <select value={anyOperator ? 'anyone' : selectedOperator} onChange={e => {
                  if (e.target.value === 'anyone') {
                    setAnyOperator(true);
                    setSelectedOperator('');
                  } else {
                    setAnyOperator(false);
                    setSelectedOperator(e.target.value);
                  }
                }} id="operator" className="w-full h-auto py-4 border rounded">
                  <option value="anyone">Mi va bene chiunque</option>
                  {operators.map((operator) => (
                    <option key={operator.id} value={operator.id}>{operator.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-base mb-3 block">Data *</Label>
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
                    Orario *
                    {loadingSlots && anyOperator && (
                      <span className="text-sm text-muted-foreground ml-2">
                        (Caricamento disponibilità...)
                      </span>
                    )}
                  </Label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {availableTimeSlots.map((time) => {
                      const available = isTimeSlotAvailable(time);
                      const availableOps = anyOperator ? (availableOperatorsBySlot[time] || []) : [];
                      
                      return (
                        <Button
                          key={time}
                          type="button"
                          variant={selectedTime === time ? "default" : "outline"}
                          className={`w-full ${
                            available 
                              ? 'border-green-500 text-green-700 hover:bg-green-50 hover:text-green-800 dark:border-green-600 dark:text-green-400 dark:hover:bg-green-950 dark:hover:text-green-300' 
                              : 'border-gray-300 text-gray-400 bg-gray-50 dark:border-gray-700 dark:text-gray-600 dark:bg-gray-900'
                          } ${selectedTime === time ? 'bg-primary text-primary-foreground border-primary hover:bg-primary/90' : ''}`}
                          onClick={() => {
                            setSelectedTime(time);
                            if (anyOperator && availableOps.length > 0) {
                              // Auto-select first available operator
                              setSelectedOperator(availableOps[0].id);
                            }
                          }}
                          disabled={!available || loadingSlots}
                        >
                          {time}
                          {anyOperator && available && (
                            <span className="ml-1 text-xs">({availableOps.length})</span>
                          )}
                        </Button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-4 mt-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded border-2 border-green-500 bg-green-50 dark:bg-green-950" />
                      <span className="text-muted-foreground">Disponibile</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded border-2 border-gray-300 bg-gray-50 dark:border-gray-700 dark:text-gray-600 dark:bg-gray-900" />
                      <span className="text-muted-foreground">Occupato</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {anyOperator && selectedTime && selectedOperator && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <Label className="text-sm font-semibold">Operatore Assegnato</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  {operators.find(op => op.id === selectedOperator)?.name || 'Non disponibile'}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    const availableOps = availableOperatorsBySlot[selectedTime] || [];
                    if (availableOps.length > 0) {
                      // Show popup or dropdown to select different operator
                      const currentIndex = availableOps.findIndex(op => op.id === selectedOperator);
                      const nextIndex = (currentIndex + 1) % availableOps.length;
                      setSelectedOperator(availableOps[nextIndex].id);
                    }
                  }}
                >
                  Cambia Operatore
                </Button>
              </div>
            )}

            {/* Note */}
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

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => router.back()}
                disabled={isLoading}
              >
                Annulla
              </Button>
              <Button
                type="submit"
                className="w-full sm:flex-1"
                disabled={isLoading}
              >
                {isLoading ? "Creazione..." : "Crea Appuntamento"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
