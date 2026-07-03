-- =================================================================
-- ARDOISE — schéma Supabase
-- À exécuter dans Supabase : Dashboard > SQL Editor > New query
-- =================================================================

-- Extension pour les UUID
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------
-- TABLE : clients
-- -----------------------------------------------------------------
create table if not exists clients (
  id          uuid primary key default gen_random_uuid(),
  nom         text not null,
  telephone   text,
  adresse     text,
  created_at  timestamptz not null default now()
);

-- -----------------------------------------------------------------
-- TABLE : debts (dettes)
-- -----------------------------------------------------------------
create table if not exists debts (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null references clients(id) on delete cascade,
  description      text not null,
  montant_total    numeric(12,2) not null check (montant_total > 0),
  montant_restant  numeric(12,2) not null check (montant_restant >= 0),
  status           text not null default 'EN_COURS' check (status in ('EN_COURS','PAYE')),
  created_at       timestamptz not null default now()
);

create index if not exists idx_debts_client_id on debts(client_id);
create index if not exists idx_debts_status on debts(status);

-- -----------------------------------------------------------------
-- TABLE : payments (paiements)
-- -----------------------------------------------------------------
create table if not exists payments (
  id          uuid primary key default gen_random_uuid(),
  debt_id     uuid not null references debts(id) on delete cascade,
  montant     numeric(12,2) not null check (montant > 0),
  date        date not null default current_date,
  created_at  timestamptz not null default now()
);

create index if not exists idx_payments_debt_id on payments(debt_id);

-- -----------------------------------------------------------------
-- RÈGLES MÉTIER, EN BASE DE DONNÉES
-- Pourquoi : si demain un employé utilise directement l'API Supabase,
-- ou si deux personnes paient la même dette en même temps, le calcul
-- du montant_restant et du statut ne doit jamais dépendre uniquement
-- du code React. Ces triggers le garantissent côté serveur.
-- -----------------------------------------------------------------

-- Recalcule montant_restant + status d'une dette à partir de ses paiements
create or replace function recompute_debt(p_debt_id uuid)
returns void as $$
declare
  v_total numeric;
  v_paid  numeric;
begin
  select montant_total into v_total from debts where id = p_debt_id;
  select coalesce(sum(montant), 0) into v_paid from payments where debt_id = p_debt_id;

  update debts
  set montant_restant = greatest(0, v_total - v_paid),
      status = case when v_total - v_paid <= 0 then 'PAYE' else 'EN_COURS' end
  where id = p_debt_id;
end;
$$ language plpgsql;

-- Après ajout ou suppression d'un paiement -> recalcule la dette concernée
create or replace function trg_payment_changed()
returns trigger as $$
begin
  perform recompute_debt(coalesce(new.debt_id, old.debt_id));
  return coalesce(new, old);
end;
$$ language plpgsql;

drop trigger if exists payments_after_insert on payments;
create trigger payments_after_insert
  after insert on payments
  for each row execute function trg_payment_changed();

drop trigger if exists payments_after_delete on payments;
create trigger payments_after_delete
  after delete on payments
  for each row execute function trg_payment_changed();

drop trigger if exists payments_after_update on payments;
create trigger payments_after_update
  after update on payments
  for each row execute function trg_payment_changed();

-- Si on modifie le montant_total d'une dette (édition) -> recalcule aussi
create or replace function trg_debt_total_changed()
returns trigger as $$
declare
  v_paid numeric;
begin
  if new.montant_total is distinct from old.montant_total then
    select coalesce(sum(montant), 0) into v_paid from payments where debt_id = new.id;
    new.montant_restant := greatest(0, new.montant_total - v_paid);
    new.status := case when new.montant_total - v_paid <= 0 then 'PAYE' else 'EN_COURS' end;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists debts_before_update on debts;
create trigger debts_before_update
  before update on debts
  for each row execute function trg_debt_total_changed();

-- -----------------------------------------------------------------
-- SÉCURITÉ (RLS)
-- Par défaut : accès libre avec la clé "anon" (pratique pour démarrer
-- vite, un seul boutiquier, pas de compte à créer). Avant un vrai
-- déploiement avec plusieurs employés, remplace ces policies par des
-- policies liées à auth.uid() — voir le commentaire en bas du fichier.
-- -----------------------------------------------------------------
alter table clients  enable row level security;
alter table debts    enable row level security;
alter table payments enable row level security;

drop policy if exists "clients_all" on clients;
create policy "clients_all" on clients for all using (true) with check (true);

drop policy if exists "debts_all" on debts;
create policy "debts_all" on debts for all using (true) with check (true);

drop policy if exists "payments_all" on payments;
create policy "payments_all" on payments for all using (true) with check (true);

-- -----------------------------------------------------------------
-- DONNÉES DE DÉMONSTRATION (facultatif — commente ce bloc si tu ne
-- veux pas de données d'exemple dans ta base)
-- -----------------------------------------------------------------
do $$
declare
  c1 uuid; c2 uuid; c3 uuid;
  d1 uuid; d2 uuid; d3 uuid;
begin
  insert into clients (nom, telephone, adresse) values
    ('Aminata Diop', '77 123 45 67', 'Sicap Liberté, Dakar') returning id into c1;
  insert into clients (nom, telephone, adresse) values
    ('Moussa Ndiaye', '76 234 56 78', 'Parcelles Assainies, Dakar') returning id into c2;
  insert into clients (nom, telephone, adresse) values
    ('Fatou Sarr', '70 345 67 89', 'Grand Yoff, Dakar') returning id into c3;

  insert into debts (client_id, description, montant_total, montant_restant) values
    (c1, 'Riz, huile, sucre', 15000, 15000) returning id into d1;
  insert into debts (client_id, description, montant_total, montant_restant) values
    (c2, 'Ciment, 2 sacs', 25000, 25000) returning id into d2;
  insert into debts (client_id, description, montant_total, montant_restant) values
    (c3, 'Épicerie diverse', 12000, 12000) returning id into d3;

  insert into payments (debt_id, montant) values (d1, 10000);
  insert into payments (debt_id, montant) values (d3, 12000);
end $$;

-- -----------------------------------------------------------------
-- RAPPELS WHATSAPP : on garde une trace de la dernière relance envoyée
-- pour chaque dette, pour éviter de relancer deux fois le même jour.
-- -----------------------------------------------------------------
alter table debts add column if not exists last_reminder_at timestamptz;

-- -----------------------------------------------------------------
-- POUR PLUS TARD : sécuriser avec l'authentification Supabase
-- -----------------------------------------------------------------
-- 1. Active l'auth par e-mail dans Supabase (Authentication > Providers)
-- 2. Remplace les policies "using (true)" ci-dessus par, par exemple :
--    create policy "clients_auth" on clients for all
--      using (auth.role() = 'authenticated')
--      with check (auth.role() = 'authenticated');
-- 3. Ajoute la connexion côté app avec supabase.auth.signInWithOtp(...)
