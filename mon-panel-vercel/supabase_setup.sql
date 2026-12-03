-- 1. Table pour les commandes
create table commandes (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  client_ref text not null,
  produit text not null,
  prix_vente numeric not null,
  cout_achat numeric not null,
  statut text default 'En cours' not null
);

-- 2. Table pour les identifiants
create table identifiants (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  email text not null,
  mdp text not null,
  telephone text,
  statut text default 'Disponible' not null,
  notes text
);

-- 3. Désactiver le RLS (la protection est gérée par le mot de passe du panel)
alter table commandes disable row level security;
alter table identifiants disable row level security;
