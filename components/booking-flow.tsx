"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { Check, Clock, Euro, User, CalendarIcon, ArrowRight, ArrowLeft, Users } from 'lucide-react';
import { generateBookingConfirmationEmail } from '@/lib/email-templates';
import { TABLES } from '@/lib/supabase/tables';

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
  bio: string | null;
  avatar_url: string | null;
};

type BookingFlowProps = {
  services: Service[];
  operators: Operator[];
};

export function BookingFlow({ services, operators }: BookingFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);
  const [anyOperator, setAnyOperator] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableOperatorsForSelectedSlot, setAvailableOperatorsForSelectedSlot] = useState<Operator[]>([]);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [occupiedSlots, setOccupiedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [availableOperatorsBySlot, setAvailableOperatorsBySlot] = useState<Record<string, Operator[]>>({});
  const [openingHours, setOpeningHours] = useState<any[]>([]);
  const [specialClosures, setSpecialClosures] = useState<{start_date: string; end_date: string}[]>([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);

  useEffect(() => {
    const fetchBusinessHours = async () => {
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
    };

    fetchBusinessHours();
  }, []);

  useEffect(() => {
    if (!selectedDate || openingHours.length === 0) {
      console.log('[v0] [Time Slots] No date selected or no opening hours:', {
        selectedDate,
        openingHoursLength: openingHours.length
      });
      setAvailableTimeSlots([]);
      return;
    }

    const dayOfWeek = selectedDate.getDay();
    const dayHours = openingHours.find(h => h.day_of_week === dayOfWeek);

    console.log('[v0] [Time Slots] Checking opening hours for day:', {
      dayOfWeek,
      dayName: ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'][dayOfWeek],
      dayHours,
      allOpeningHours: openingHours
    });

    if (!dayHours || dayHours.is_closed) {
      console.log('[v0] [Time Slots] Day is closed or no hours configured');
      setAvailableTimeSlots([]);
      return;
    }

    const openTime = dayHours.open_time || '09:00';
    const closeTime = dayHours.close_time || '19:00';

    console.log('[v0] [Time Slots] Opening hours:', { openTime, closeTime });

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

    console.log('[v0] [Time Slots] Generated slots:', slots);
    setAvailableTimeSlots(slots);
  }, [selectedDate, openingHours]);

  useEffect(() => {
    if (!selectedDate || !selectedService) {
      setOccupiedSlots([]);
      setAvailableOperatorsBySlot({});
      return;
    }

    if (anyOperator) {
      setLoadingSlots(true);
      const supabase = createClient();

      (async () => {
        try {
          const year = selectedDate.getFullYear();
          const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
          const day = String(selectedDate.getDate()).padStart(2, '0');
          const dateString = `${year}-${month}-${day}`;
          
          console.log('[v0] Fetching appointments for date:', dateString);
          
          const { data: appointments, error } = await supabase
            .from(TABLES.APPOINTMENTS)
            .select('operator_id, appointment_time, service_id, appointment_date')
            .eq('appointment_date', dateString)
            .in('status', ['pending', 'confirmed']);

          console.log('[v0] Raw appointments from DB:', appointments);

          if (error) {
            console.error('Error fetching appointments:', error);
            throw error;
          }

          const serviceIds = [...new Set(appointments?.map(apt => apt.service_id) || [])];
          const { data: servicesData } = await supabase
            .from(TABLES.SERVICES)
            .select('id, duration')
            .in('id', serviceIds);

          const servicesMap = new Map(servicesData?.map(s => [s.id, s]) || []);

          const operatorOccupiedSlots: Record<string, string[]> = {};
          
          if (appointments) {
            console.log('[v0] Processing', appointments.length, 'appointments');
            appointments.forEach((apt: any) => {
              const service = servicesMap.get(apt.service_id);
              console.log('[v0] Appointment:', {
                operator_id: apt.operator_id,
                date: apt.appointment_date,
                time: apt.appointment_time,
                duration: service?.duration
              });
              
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

          console.log('[v0] Operator occupied slots:', operatorOccupiedSlots);

          const slotAvailability: Record<string, Operator[]> = {};
          
          const timeSlots = availableTimeSlots;
          timeSlots.forEach((slot) => {
            const [slotHour, slotMinute] = slot.split(':').map(Number);
            const slotStartMinutes = slotHour * 60 + slotMinute;
            const slotEndMinutes = slotStartMinutes + (selectedService.duration || 30);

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
          console.error('Error fetching occupied slots:', error);
        } finally {
          setLoadingSlots(false);
        }
      })();
      return;
    }

    if (!selectedOperator) {
      setOccupiedSlots([]);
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
        
        const { data: appointments, error } = await supabase
          .from(TABLES.APPOINTMENTS)
          .select('appointment_time, service_id, appointment_date')
          .eq('operator_id', selectedOperator.id)
          .eq('appointment_date', dateString)
          .in('status', ['pending', 'confirmed']);

        if (error) {
          console.error('Error fetching appointments:', error);
          throw error;
        }

        const serviceIds = [...new Set(appointments?.map(apt => apt.service_id) || [])];
        const { data: servicesData } = await supabase
          .from(TABLES.SERVICES)
          .select('id, duration')
          .in('id', serviceIds);

        const servicesMap = new Map(servicesData?.map(s => [s.id, s]) || []);

        if (appointments) {
          const occupied: string[] = [];
          
          appointments.forEach((apt: any) => {
            const service = servicesMap.get(apt.service_id);
            console.log('[v0] [Single Operator] Processing appointment:', apt);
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

          console.log('[v0] [Single Operator] Occupied slots:', occupied);
          setOccupiedSlots(occupied);
        } else {
          setOccupiedSlots([]);
        }
      } catch (error) {
        console.error('Error fetching occupied slots:', error);
      } finally {
        setLoadingSlots(false);
      }
    })();
  }, [selectedOperator, selectedDate, selectedService, anyOperator, operators, availableTimeSlots]);

  const handleSubmit = async () => {
    if (!selectedService || !selectedDate || !selectedTime) {
      setError("Completa tutti i campi per procedere");
      return;
    }

    if (!selectedOperator) {
      setError("Seleziona un operatore per procedere");
      return;
    }

    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError("Devi essere autenticato per prenotare");
      setIsLoading(false);
      return;
    }

    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;

    try {
      const { data: newAppointment, error } = await supabase
        .from(TABLES.APPOINTMENTS)
        .insert({
          user_id: user.id,
          operator_id: selectedOperator.id,
          service_id: selectedService.id,
          appointment_date: dateString,
          appointment_time: selectedTime,
          status: 'confirmed',
          notes: notes || null,
        })
        .select()
        .single();

      if (error) throw error;

      const { data: profile } = await supabase
        .from(TABLES.PROFILES)
        .select('email, full_name')
        .eq('id', user.id)
        .single();

      if (profile?.email) {
        try {
          await fetch('/api/send-booking-confirmation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: profile.email,
              bookingDetails: {
                customerName: profile.full_name || 'Cliente',
                serviceName: selectedService.name,
                operatorName: selectedOperator.name,
                date: selectedDate.toLocaleDateString('it-IT', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }),
                time: selectedTime,
                duration: selectedService.duration || 30,
                price: selectedService.price,
                notes: notes
              }
            })
          });
          console.log('[v0] Booking confirmation email sent');
        } catch (emailError) {
          console.error('[v0] Error sending confirmation email:', emailError);
        }
      }

      if (newAppointment?.id) {
        try {
          await fetch('/api/send-whatsapp-confirmation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              appointmentId: newAppointment.id
            })
          });
          console.log('[v0] WhatsApp confirmation sent');
        } catch (whatsappError) {
          console.error('[v0] Error sending WhatsApp confirmation:', whatsappError);
          // Non blocchiamo la prenotazione se WhatsApp fallisce
        }
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Si è verificato un errore");
    } finally {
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
    
    const [slotHour, slotMinute] = slot.split(':').map(Number);
    const slotStartMinutes = slotHour * 60 + slotMinute;
    const slotEndMinutes = slotStartMinutes + (selectedService.duration || 30);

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

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setTimeout(() => setStep(2), 300);
  };

  const handleOperatorSelect = (operator: Operator | null, isAnyOperator: boolean) => {
    if (isAnyOperator) {
      setAnyOperator(true);
      setSelectedOperator(null);
    } else {
      setSelectedOperator(operator);
      setAnyOperator(false);
    }
    setTimeout(() => setStep(3), 300);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setTimeout(() => {
      if (anyOperator && time) {
        const availableOps = availableOperatorsBySlot[time] || [];
        setAvailableOperatorsForSelectedSlot(availableOps);
        setStep(3.5);
      } else {
        setStep(4);
      }
    }, 300);
  };

  const handleOperatorSelectForSlot = (operator: Operator) => {
    setSelectedOperator(operator);
    setTimeout(() => setStep(4), 300);
  };

  return (
    <div className="space-y-4 md:space-y-6 p-4 md:p-0">
      <div className="flex items-center justify-center gap-1 md:gap-2 overflow-x-auto pb-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="flex items-center flex-shrink-0">
            <div
              className={`flex items-center justify-center w-7 h-7 md:w-10 md:h-10 rounded-full border-2 font-semibold text-xs md:text-base ${
                s <= step
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background border-border text-muted-foreground'
              }`}
            >
              {s < step ? <Check className="h-3 w-3 md:h-5 md:w-5" /> : s}
            </div>
            {s < 5 && (
              <div
                className={`w-6 md:w-12 h-1 mx-0.5 md:mx-2 ${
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
            <CardTitle className="text-lg md:text-xl">Seleziona il Servizio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {services.map((service) => (
                <Card
                  key={service.id}
                  className={`cursor-pointer transition-all hover:border-primary ${
                    selectedService?.id === service.id
                      ? 'border-primary border-2 bg-primary/5'
                      : 'border-2'
                  }`}
                  onClick={() => handleServiceSelect(service)}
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
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Seleziona il Barbiere</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <Card
                className={`cursor-pointer transition-all hover:border-primary ${
                  anyOperator
                    ? 'border-primary border-2 bg-primary/5'
                    : 'border-2'
                }`}
                onClick={() => handleOperatorSelect(null, true)}
              >
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Mi va bene chiunque
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Mostra tutti gli orari disponibili con qualsiasi operatore
                  </p>
                  {anyOperator && (
                    <Badge className="mt-2">Selezionato</Badge>
                  )}
                </CardContent>
              </Card>

              {operators.map((operator) => (
                <Card
                  key={operator.id}
                  className={`cursor-pointer transition-all hover:border-primary ${
                    selectedOperator?.id === operator.id
                      ? 'border-primary border-2 bg-primary/5'
                      : 'border-2'
                  }`}
                  onClick={() => handleOperatorSelect(operator, false)}
                >
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      {operator.avatar_url ? (
                        <img 
                          src={operator.avatar_url || "/placeholder.svg"} 
                          alt={operator.name}
                          className="h-12 w-12 rounded-full object-cover border-2"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <div className={`${operator.avatar_url ? 'hidden' : ''} h-12 w-12 rounded-full bg-muted flex items-center justify-center border-2`}>
                        <User className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-lg flex-1">{operator.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {operator.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {operator.bio}
                      </p>
                    )}
                    {selectedOperator?.id === operator.id && (
                      <Badge className="mt-2">Selezionato</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="flex justify-start mt-4 md:mt-6">
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                size="default"
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Seleziona Data e Ora</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6">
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
              {selectedDate && (isDayOfWeekClosed(selectedDate) || isDateClosed(selectedDate)) && (
                <p className="text-sm text-destructive mt-2 text-center">
                  Il salone è chiuso in questa data
                </p>
              )}
            </div>

            {selectedDate && availableTimeSlots.length > 0 && (
              <div>
                <Label className="text-sm md:text-base mb-3 block">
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
                    const availableOps = anyOperator ? (availableOperatorsBySlot[time] || []) : [];
                    
                    return (
                      <Button
                        key={time}
                        variant={selectedTime === time ? "default" : "outline"}
                        className={`w-full ${
                          available 
                            ? 'border-green-500 text-green-700 hover:bg-green-50 hover:text-green-800 dark:border-green-600 dark:text-green-400 dark:hover:bg-green-950 dark:hover:text-green-300' 
                            : 'border-gray-300 text-gray-400 bg-gray-50 dark:border-gray-700 dark:text-gray-600 dark:bg-gray-900'
                        } ${selectedTime === time ? 'bg-primary text-primary-foreground border-primary hover:bg-primary/90' : ''}`}
                        onClick={() => handleTimeSelect(time)}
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
                    <div className="w-3 h-3 rounded border-2 border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900" />
                    <span className="text-muted-foreground">Occupato</span>
                  </div>
                </div>
              </div>
            )}

            {selectedDate && availableTimeSlots.length === 0 && !isDayOfWeekClosed(selectedDate) && !isDateClosed(selectedDate) && (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nessun orario disponibile per questa data
              </p>
            )}

            <div className="flex justify-start pt-4">
              <Button
                onClick={() => setStep(2)}
                variant="outline"
                size="default"
                disabled={isLoading || success}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3.5 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Scegli il tuo Barbiere</CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              I seguenti barbieri sono disponibili per l'orario selezionato ({selectedTime})
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {availableOperatorsForSelectedSlot.map((operator) => (
                <Card
                  key={operator.id}
                  className={`cursor-pointer transition-all hover:border-primary ${
                    selectedOperator?.id === operator.id
                      ? 'border-primary border-2 bg-primary/5'
                      : 'border-2'
                  }`}
                  onClick={() => handleOperatorSelectForSlot(operator)}
                >
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      {operator.avatar_url ? (
                        <img 
                          src={operator.avatar_url || '/placeholder.svg'} 
                          alt={operator.name}
                          className="h-12 w-12 rounded-full object-cover border-2"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <div className={`${operator.avatar_url ? 'hidden' : ''} h-12 w-12 rounded-full bg-muted flex items-center justify-center border-2`}>
                        <User className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-lg flex-1">{operator.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {operator.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {operator.bio}
                      </p>
                    )}
                    {selectedOperator?.id === operator.id && (
                      <Badge className="mt-2">Selezionato</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {availableOperatorsForSelectedSlot.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nessun operatore disponibile per questo orario
              </p>
            )}

            <div className="flex justify-start mt-4 md:mt-6">
              <Button
                onClick={() => {
                  setSelectedOperator(null);
                  setSelectedTime(null);
                  setStep(3);
                }}
                variant="outline"
                size="default"
                disabled={isLoading || success}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Conferma Prenotazione</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6">
            <div className="space-y-4">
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
                      {selectedService?.duration || 0} min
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
                  {anyOperator ? (
                    <Users className="h-5 w-5 text-secondary" />
                  ) : (
                    <User className="h-5 w-5 text-secondary" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Barbiere</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedOperator?.name}
                  </p>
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
                    {selectedTime}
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
                placeholder="Aggiungi eventuali note o richieste speciali..."
                rows={3}
              />
            </div>

            {success && (
              <div className="text-sm text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400 p-4 rounded-md border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5" />
                  <span className="font-semibold">
                    Prenotazione confermata con successo!
                  </span>
                </div>
                <p className="mt-2 text-sm">
                  Verrai reindirizzato alla pagina delle tue prenotazioni tra pochi secondi...
                </p>
              </div>
            )}

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row justify-between gap-2 pt-4">
              <Button
                onClick={() => setStep(anyOperator ? 3.5 : 3)}
                variant="outline"
                size="default"
                disabled={isLoading || success}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Indietro
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading || success}
                size="default"
                className="w-full sm:w-auto"
              >
                {isLoading ? "Prenotazione..." : success ? "Confermata!" : "Conferma Prenotazione"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
