# Fix Schema Access Issue

## Problema
L'app non riesce a leggere le tabelle dallo schema `dk_barbers` perché Supabase PostgREST non lo ha esposto.

Errore: `Could not find the table 'public.dk_barbers.operators' in the schema cache`

## Soluzione 1: Configurare Supabase per Esporre lo Schema (Consigliato)

1. Vai nella **Dashboard Supabase** del tuo progetto
2. Vai su **Settings** → **API** 
3. Cerca la sezione **Exposed schemas** o **Schema**
4. Aggiungi `dk_barbers` alla lista degli schemi esposti (attualmente è solo `public`)
5. Salva e aspetta che il cache si aggiorni (1-2 minuti)

## Soluzione 2: Tornare allo Schema Public

Se non riesci a configurare gli schemi esposti, possiamo tornare a usare lo schema `public` e rimuovere tutti i riferimenti a `dk_barbers`.

Questo richiede:
- Copiare i dati da `dk_barbers` a `public`
- Eliminare lo schema `dk_barbers`
- Aggiornare il codice per non usare più il prefisso dello schema

## Soluzione 3: Query Dirette via PostgreSQL

Usa le connection string PostgreSQL dirette invece dell'API REST di Supabase.

Questo richiede modifiche al codice per usare il driver PostgreSQL nativo.
