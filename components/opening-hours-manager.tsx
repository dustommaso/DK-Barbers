"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';
import { Clock, X, Plus, CalendarOff } from 'lucide-react';
import { TABLES } from "@/lib/supabase/tables";
import { useToast } from "@/hooks/use-toast";

type OpeningHour = {
  id: string;
  day_of_week: number;
  is_closed: boolean;
  open_time: string | null;
  close_time: string | null;
};

type SpecialClosure = {
  id: string;
  start_date: string;
  end_date: string;
  reason: string | null;
};

const DAYS = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato"
];

export function OpeningHoursManager({ 
  initialHours, 
  initialClosures 
}: { 
  initialHours: OpeningHour[];
  initialClosures: SpecialClosure[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [hours, setHours] = useState(initialHours);
  const [closures, setClosures] = useState(initialClosures);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedStartDate, setSelectedStartDate] = useState<Date | undefined>();
  const [selectedEndDate, setSelectedEndDate] = useState<Date | undefined>();
  const [closureReason, setClosureReason] = useState("");
  const [showAddClosure, setShowAddClosure] = useState(false);

  useEffect(() => {
    const initializeHours = async () => {
      if (hours.length === 7) return; // All days already configured
      
      const supabase = createClient();
      const existingDays = hours.map(h => h.day_of_week);
      const missingDays = [0, 1, 2, 3, 4, 5, 6].filter(day => !existingDays.includes(day));
      
      if (missingDays.length > 0) {
        try {
          const newHours = missingDays.map(day => ({
            day_of_week: day,
            is_closed: day === 0, // Sunday closed by default
            open_time: '09:00',
            close_time: '19:00'
          }));

          const { data, error } = await supabase
            .from(TABLES.OPENING_HOURS)
            .insert(newHours)
            .select();

          if (error) throw error;

          if (data) {
            setHours([...hours, ...data].sort((a, b) => a.day_of_week - b.day_of_week));
            toast({
              title: "Orari inizializzati",
              description: "Gli orari di apertura sono stati configurati",
            });
            router.refresh();
          }
        } catch (error) {
          console.error('Error initializing hours:', error);
          toast({
            title: "Errore",
            description: "Impossibile inizializzare gli orari",
            variant: "destructive",
          });
        }
      }
    };

    initializeHours();
  }, []);

  const updateHours = async (dayOfWeek: number, field: string, value: any) => {
    const supabase = createClient();
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from(TABLES.OPENING_HOURS)
        .update({ [field]: value })
        .eq('day_of_week', dayOfWeek);

      if (error) throw error;

      setHours(hours.map(h => 
        h.day_of_week === dayOfWeek ? { ...h, [field]: value } : h
      ));

      toast({
        title: "Orari aggiornati",
        description: `Orari per ${DAYS[dayOfWeek]} aggiornati con successo`,
      });

      router.refresh();
    } catch (error) {
      console.error('Error updating hours:', error);
      toast({
        title: "Errore",
        description: "Errore durante l'aggiornamento degli orari",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addSpecialClosure = async () => {
    if (!selectedStartDate || !selectedEndDate) return;

    const supabase = createClient();
    setIsLoading(true);

    try {
      const startYear = selectedStartDate.getFullYear();
      const startMonth = String(selectedStartDate.getMonth() + 1).padStart(2, '0');
      const startDay = String(selectedStartDate.getDate()).padStart(2, '0');
      const startDateString = `${startYear}-${startMonth}-${startDay}`;

      const endYear = selectedEndDate.getFullYear();
      const endMonth = String(selectedEndDate.getMonth() + 1).padStart(2, '0');
      const endDay = String(selectedEndDate.getDate()).padStart(2, '0');
      const endDateString = `${endYear}-${endMonth}-${endDay}`;

      const { error } = await supabase
        .from(TABLES.SPECIAL_CLOSURES)
        .insert({ 
          start_date: startDateString,
          end_date: endDateString,
          reason: closureReason || null
        });

      if (error) throw error;

      toast({
        title: "Chiusura aggiunta",
        description: "La chiusura speciale è stata aggiunta con successo",
      });

      setShowAddClosure(false);
      setSelectedStartDate(undefined);
      setSelectedEndDate(undefined);
      setClosureReason("");
      router.refresh();

      const { data } = await supabase
        .from(TABLES.SPECIAL_CLOSURES)
        .select('*')
        .order('start_date');
      
      if (data) setClosures(data);
    } catch (error) {
      console.error('Error adding closure:', error);
      toast({
        title: "Errore",
        description: "Errore durante l'aggiunta della chiusura",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const removeSpecialClosure = async (id: string) => {
    const supabase = createClient();
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from(TABLES.SPECIAL_CLOSURES)
        .delete()
        .eq('id', id);

      if (error) throw error;

      setClosures(closures.filter(c => c.id !== id));
      toast({
        title: "Chiusura rimossa",
        description: "La chiusura speciale è stata rimossa",
      });
      router.refresh();
    } catch (error) {
      console.error('Error removing closure:', error);
      toast({
        title: "Errore",
        description: "Errore durante la rimozione della chiusura",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Orari Settimanali</CardTitle>
              <CardDescription>
                Configura gli orari di apertura per ogni giorno della settimana
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {hours.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">Inizializzazione orari in corso...</p>
            </div>
          ) : (
            [...hours].sort((a, b) => a.day_of_week - b.day_of_week).map((hour) => (
              <div key={hour.id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="min-w-[120px]">
                  <p className="font-semibold">{DAYS[hour.day_of_week]}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    checked={!hour.is_closed}
                    onCheckedChange={(checked) => 
                      updateHours(hour.day_of_week, 'is_closed', !checked)
                    }
                    disabled={isLoading}
                  />
                  <Label className="text-sm">
                    {hour.is_closed ? 'Chiuso' : 'Aperto'}
                  </Label>
                </div>

                {!hour.is_closed && (
                  <>
                    <div className="flex items-center gap-2">
                      <Label className="text-sm">Apertura:</Label>
                      <Input
                        type="time"
                        value={hour.open_time || '09:00'}
                        onChange={(e) => updateHours(hour.day_of_week, 'open_time', e.target.value)}
                        disabled={isLoading}
                        className="w-32"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Label className="text-sm">Chiusura:</Label>
                      <Input
                        type="time"
                        value={hour.close_time || '19:00'}
                        onChange={(e) => updateHours(hour.day_of_week, 'close_time', e.target.value)}
                        disabled={isLoading}
                        className="w-32"
                      />
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-secondary/10 p-2">
                <CalendarOff className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <CardTitle>Chiusure Speciali</CardTitle>
                <CardDescription>
                  Festività e periodi di chiusura (ferie, festività, ecc.)
                </CardDescription>
              </div>
            </div>
            <Dialog open={showAddClosure} onOpenChange={setShowAddClosure}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Aggiungi Chiusura
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Aggiungi Periodo di Chiusura</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="mb-2 block">Data Inizio</Label>
                      <Calendar
                        mode="single"
                        selected={selectedStartDate}
                        onSelect={setSelectedStartDate}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        className="rounded-md border"
                      />
                    </div>
                    <div>
                      <Label className="mb-2 block">Data Fine</Label>
                      <Calendar
                        mode="single"
                        selected={selectedEndDate}
                        onSelect={setSelectedEndDate}
                        disabled={(date) => {
                          const today = new Date(new Date().setHours(0, 0, 0, 0));
                          if (date < today) return true;
                          if (selectedStartDate && date < selectedStartDate) return true;
                          return false;
                        }}
                        className="rounded-md border"
                      />
                    </div>
                  </div>
                  {selectedStartDate && selectedEndDate && (
                    <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                      <p>
                        Chiusura dal{' '}
                        <span className="font-semibold">
                          {selectedStartDate.toLocaleDateString('it-IT')}
                        </span>
                        {' '}al{' '}
                        <span className="font-semibold">
                          {selectedEndDate.toLocaleDateString('it-IT')}
                        </span>
                        {' '}
                        ({Math.ceil((selectedEndDate.getTime() - selectedStartDate.getTime()) / (1000 * 60 * 60 * 24)) + 1} giorni)
                      </p>
                    </div>
                  )}
                  <div>
                    <Label htmlFor="reason">Motivo (opzionale)</Label>
                    <Input
                      id="reason"
                      value={closureReason}
                      onChange={(e) => setClosureReason(e.target.value)}
                      placeholder="es. Ferie estive, Festività..."
                    />
                  </div>
                  <Button 
                    onClick={addSpecialClosure} 
                    disabled={!selectedStartDate || !selectedEndDate || isLoading}
                    className="w-full"
                  >
                    {isLoading ? 'Aggiunta...' : 'Aggiungi Chiusura'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {closures.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nessuna chiusura speciale programmata
            </p>
          ) : (
            <div className="space-y-2">
              {closures.map((closure) => {
                const startDate = new Date(closure.start_date + 'T00:00:00');
                const endDate = new Date(closure.end_date + 'T00:00:00');
                const isSingleDay = closure.start_date === closure.end_date;
                const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                
                return (
                  <div 
                    key={closure.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      {isSingleDay ? (
                        <p className="font-medium">
                          {startDate.toLocaleDateString('it-IT', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      ) : (
                        <>
                          <p className="font-medium">
                            {startDate.toLocaleDateString('it-IT', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                            {' - '}
                            {endDate.toLocaleDateString('it-IT', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {dayCount} {dayCount === 1 ? 'giorno' : 'giorni'}
                          </p>
                        </>
                      )}
                      {closure.reason && (
                        <p className="text-sm text-muted-foreground mt-1">{closure.reason}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSpecialClosure(closure.id)}
                      disabled={isLoading}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
