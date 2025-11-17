# Configurazione Email per DK Barbers

## Sistema di Notifiche Email

L'applicazione include un sistema completo di notifiche email per:
- **Email di conferma** quando viene creata una prenotazione
- **Email di promemoria** 24 ore prima dell'appuntamento

## Stato Attuale

Attualmente il sistema è configurato per **loggare** le email invece di inviarle effettivamente. 
Questo permette di testare il flusso senza un servizio email configurato.

## Integrazione con Resend (Raccomandato)

Per abilitare l'invio effettivo delle email, segui questi passaggi:

### 1. Installa Resend

\`\`\`bash
npm install resend
\`\`\`

### 2. Ottieni API Key

1. Vai su [resend.com](https://resend.com)
2. Crea un account e verifica il dominio
3. Ottieni l'API key dal dashboard

### 3. Configura Variabili d'Ambiente

Aggiungi al progetto Vercel:
\`\`\`
RESEND_API_KEY=re_xxxxxxxxxxxxx
NEXT_PUBLIC_APP_URL=https://tuodominio.com
\`\`\`

### 4. Attiva il Codice Email

Nei file:
- `app/api/send-booking-confirmation/route.ts`
- `app/api/send-booking-reminder/route.ts`

Decommenta le righe con `resend.emails.send()` e rimuovi i log di test.

### 5. Configura Cron Job per Promemoria

Su Vercel, aggiungi un Cron Job:

\`\`\`json
{
  "crons": [
    {
      "path": "/api/send-booking-reminder",
      "schedule": "0 9 * * *"
    }
  ]
}
\`\`\`

Questo invierà i promemoria ogni giorno alle 9:00 del mattino.

## Alternative a Resend

Puoi anche usare:
- **SendGrid** - Robusto, ottimo per alto volume
- **Mailgun** - Flessibile, con API potenti
- **Nodemailer + SMTP** - Se hai già un server email

## Test

Per testare le email in sviluppo:
1. Controlla i log della console per vedere i dettagli delle email
2. Usa servizi come [Mailtrap](https://mailtrap.io) per testare senza inviare email reali
3. Verifica che i template HTML siano corretti aprendo `lib/email-templates.ts`

## Template Email

I template HTML sono definiti in `lib/email-templates.ts`:
- `generateBookingConfirmationEmail()` - Email di conferma
- `generateReminderEmail()` - Email di promemoria

Puoi personalizzare colori, testo e layout modificando questi template.
