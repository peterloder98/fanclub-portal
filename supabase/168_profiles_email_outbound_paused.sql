-- Vorstand kann pro Mitglied automatischen Club-E-Mail-Versand pausieren.
-- Einmal im Supabase SQL Editor ausführen.

alter table public.profiles
  add column if not exists email_outbound_paused boolean not null default false;

comment on column public.profiles.email_outbound_paused is
  'Kein automatischer Club-Mailversand (Rundmail, Erinnerungen, Beitrag, …). Passwort-Reset / App-Einrichtung bleiben möglich.';

create index if not exists profiles_email_outbound_paused_idx
  on public.profiles (email_outbound_paused)
  where email_outbound_paused = true;