'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { TABLES } from '@/lib/supabase/tables';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Save, MessageCircle, Bell } from 'lucide-react';

export default function WhatsAppSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    confirmation_enabled: true,
    confirmation_message: '',
    reminder_enabled: true,
    reminder_hours_before: 24,
    reminder_message: '',
  });

  const { toast } = useToast();
  const supabase = createClient();

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const { data, error } = await supabase
        .from(TABLES.WHATSAPP_SETTINGS)
        .select('*')
        .single();

      if (error) throw error;

      if (data) {
        setSettings({
          confirmation_enabled: data.confirmation_enabled,
          confirmation_message: data.confirmation_message,
          reminder_enabled: data.reminder_enabled,
          reminder_hours_before: data.reminder_hours_before,
          reminder_message: data.reminder_message,
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast({
        title: 'Errore',
        description: 'Impossibile caricare le impostazioni',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const { error } = await supabase
        .from(TABLES.WHATSAPP_SETTINGS)
        .update({
          confirmation_enabled: settings.confirmation_enabled,
          confirmation_message: settings.confirmation_message,
          reminder_enabled: settings.reminder_enabled,
          reminder_hours_before: settings.reminder_hours_before,
          reminder_message: settings.reminder_message,
          updated_at: new Date().toISOString(),
        })
        .eq('id', '00000000-0000-0000-0000-000000000001');

      if (error) throw error;

      toast({
        title: 'Salvato',
        description: 'Impostazioni WhatsApp aggiornate con successo',
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: 'Errore',
        description: 'Impossibile salvare le impostazioni',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <p>Caricamento...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Impostazioni WhatsApp</h1>
        <p className="text-muted-foreground mt-2">
          Configura le notifiche WhatsApp per conferme e reminder degli appuntamenti
        </p>
      </div>

      <div className="space-y-6">
        {/* Conferme Appuntamento */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              <CardTitle>Conferme Appuntamento</CardTitle>
            </div>
            <CardDescription>
              Invia automaticamente una conferma WhatsApp quando un cliente prenota
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="confirmation-enabled">Abilita conferme WhatsApp</Label>
              <Switch
                id="confirmation-enabled"
                checked={settings.confirmation_enabled}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, confirmation_enabled: checked })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmation-message">Messaggio di conferma</Label>
              <Textarea
                id="confirmation-message"
                value={settings.confirmation_message}
                onChange={(e) =>
                  setSettings({ ...settings, confirmation_message: e.target.value })
                }
                rows={4}
                placeholder="Ciao {name}! La tua prenotazione è confermata..."
              />
              <p className="text-sm text-muted-foreground">
                Variabili disponibili: {'{name}'}, {'{date}'}, {'{time}'}, {'{service}'}, {'{operator}'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Reminder Appuntamenti */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <CardTitle>Reminder Appuntamenti</CardTitle>
            </div>
            <CardDescription>
              Invia promemoria automatici prima degli appuntamenti
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="reminder-enabled">Abilita reminder WhatsApp</Label>
              <Switch
                id="reminder-enabled"
                checked={settings.reminder_enabled}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, reminder_enabled: checked })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reminder-hours">Ore prima dell'appuntamento</Label>
              <Input
                id="reminder-hours"
                type="number"
                min="1"
                max="72"
                value={settings.reminder_hours_before}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    reminder_hours_before: parseInt(e.target.value) || 24,
                  })
                }
              />
              <p className="text-sm text-muted-foreground">
                Invia il reminder {settings.reminder_hours_before} ore prima dell'appuntamento
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reminder-message">Messaggio di reminder</Label>
              <Textarea
                id="reminder-message"
                value={settings.reminder_message}
                onChange={(e) =>
                  setSettings({ ...settings, reminder_message: e.target.value })
                }
                rows={4}
                placeholder="Ciao {name}! Ti ricordiamo il tuo appuntamento..."
              />
              <p className="text-sm text-muted-foreground">
                Variabili disponibili: {'{name}'}, {'{date}'}, {'{time}'}, {'{service}'}, {'{operator}'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Configurazione Twilio */}
        <Card>
          <CardHeader>
            <CardTitle>Configurazione Twilio</CardTitle>
            <CardDescription>
              Aggiungi le seguenti variabili d'ambiente per abilitare WhatsApp
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm font-mono bg-muted p-4 rounded-lg">
              <p>TWILIO_ACCOUNT_SID=your_account_sid</p>
              <p>TWILIO_AUTH_TOKEN=your_auth_token</p>
              <p>TWILIO_WHATSAPP_FROM=whatsapp:+14155238886</p>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Ottieni le credenziali dal tuo{' '}
              <a
                href="https://console.twilio.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                account Twilio
              </a>
            </p>
          </CardContent>
        </Card>

        {/* Azioni */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? 'Salvataggio...' : 'Salva Impostazioni'}
          </Button>
        </div>
      </div>
    </div>
  );
}
