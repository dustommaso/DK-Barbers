# Configurazione WhatsApp con Twilio

Questa guida spiega come configurare l'invio di messaggi WhatsApp per conferme e reminder degli appuntamenti utilizzando Twilio.

## Prerequisiti

1. Account Twilio (registrati su [twilio.com](https://www.twilio.com))
2. Numero WhatsApp Business (fornito da Twilio)

## Passaggi di Configurazione

### 1. Crea un Account Twilio

1. Vai su [twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Registrati per un account gratuito o a pagamento
3. Verifica il tuo numero di telefono

### 2. Abilita WhatsApp Business

1. Nel [Console di Twilio](https://console.twilio.com), vai su **Messaging** → **Try it out** → **Send a WhatsApp message**
2. Segui le istruzioni per abilitare WhatsApp sul tuo account
3. Per il testing, Twilio fornisce un numero sandbox: `whatsapp:+14155238886`
4. Per la produzione, richiedi un numero WhatsApp Business dedicato

### 3. Ottieni le Credenziali

Dal [Console di Twilio](https://console.twilio.com):

1. **Account SID**: Trovalo nella dashboard principale
2. **Auth Token**: Clicca su "Show" accanto a "Auth Token"
3. **WhatsApp Number**: Il numero che userai per inviare messaggi (es: `whatsapp:+14155238886`)

### 4. Configura le Variabili d'Ambiente

Nella sezione **Vars** della sidebar in v0, aggiungi:

\`\`\`
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
\`\`\`

**Nota**: In produzione, sostituisci il numero sandbox con il tuo numero WhatsApp Business.

### 5. Configura i Template dei Messaggi

1. Vai su `/admin/whatsapp-settings` nel tuo pannello admin
2. Personalizza i messaggi di conferma e reminder
3. Usa le variabili: `{name}`, `{date}`, `{time}`, `{service}`, `{operator}`
4. Salva le impostazioni

### 6. Testing con Sandbox

Per testare con il sandbox Twilio:

1. Invia `join <sandbox-keyword>` al numero Twilio (`+14155238886`) da WhatsApp
2. Il sandbox keyword lo trovi nel Console Twilio → Messaging → Try WhatsApp
3. Una volta connesso, puoi ricevere messaggi di test

### 7. Produzione

Per usare WhatsApp in produzione:

1. Richiedi un numero WhatsApp Business da Twilio
2. Completa la verifica del business (richiesto da Meta)
3. Approva i template dei messaggi (richiesto da Meta per messaggi proattivi)
4. Aggiorna `TWILIO_WHATSAPP_FROM` con il tuo numero

## Funzionalità Disponibili

### Conferme Automatiche

Quando un cliente prenota un appuntamento, riceve automaticamente:
- Conferma via email (se configurato)
- Conferma via WhatsApp (se abilitato)

### Reminder Programmati

Per inviare reminder automatici:

1. Configura l'intervallo di tempo (es: 24 ore prima) in `/admin/whatsapp-settings`
2. Configura un cron job per chiamare `/api/send-whatsapp-reminders`

**Esempio con Vercel Cron:**

\`\`\`json
{
  "crons": [
    {
      "path": "/api/send-whatsapp-reminders",
      "schedule": "0 9 * * *"
    }
  ]
}
\`\`\`

Questo eseguirà la funzione ogni giorno alle 9:00 AM.

## Costi

- **Sandbox**: Gratuito per testing
- **Produzione**: 
  - Numero WhatsApp Business: ~$15/mese
  - Messaggi: ~$0.005-0.01 per messaggio (varia per paese)
  - Consulta [twilio.com/whatsapp/pricing](https://www.twilio.com/whatsapp/pricing)

## Troubleshooting

### I messaggi non vengono inviati

1. Verifica che le variabili d'ambiente siano configurate correttamente
2. Controlla i log della console per errori
3. Verifica che il numero di destinazione sia nel formato corretto: `+393331234567`

### Errore 63016 (Template not approved)

Per messaggi proattivi (reminder), Meta richiede l'approvazione dei template.
Vai su Twilio Console → WhatsApp → Content Templates per sottometterli.

### Sandbox scaduto

Il sandbox Twilio scade dopo 3 giorni di inattività. Invia di nuovo `join <keyword>` per riattivarlo.

## Supporto

Per problemi tecnici:
- [Twilio Support](https://support.twilio.com)
- [Twilio WhatsApp Docs](https://www.twilio.com/docs/whatsapp)
