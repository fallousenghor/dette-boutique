# Ardoise — registre de crédit pour boutique

Application PWA (installable comme une app native) pour remplacer le cahier de
dettes clients : clients, dettes, paiements, tableau de bord avec graphiques.

Stack : **React + Vite**, **Supabase** (base de données + API), **Recharts**
(graphiques), **vite-plugin-pwa** (installation + mode hors ligne).

---

## 1. Créer le projet Supabase

1. Va sur [supabase.com](https://supabase.com) → crée un compte → **New project**.
2. Une fois le projet créé, ouvre **SQL Editor** (menu de gauche) → **New query**.
3. Colle tout le contenu du fichier [`supabase/schema.sql`](./supabase/schema.sql)
   de ce dossier, puis clique **Run**.
   - Ça crée les 3 tables (`clients`, `debts`, `payments`).
   - Ça crée des **triggers** qui recalculent automatiquement le montant
     restant et le statut d'une dette à chaque paiement — directement en
     base de données, donc fiable même si plusieurs employés utilisent
     l'app en même temps.
   - Ça insère 3 clients et 3 dettes de démonstration (tu peux commenter ce
     bloc dans le fichier si tu ne veux pas de données d'exemple).
4. Va dans **Project Settings → API**. Note :
   - l'**URL** du projet (`https://xxxx.supabase.co`)
   - la clé **`anon` `public`**

⚠️ Par défaut, le schéma autorise l'accès libre avec cette clé `anon` (pas de
compte à créer, pratique pour un seul boutiquier). Avant un vrai déploiement
avec plusieurs employés, active l'authentification Supabase et resserre les
policies — les instructions sont en commentaire à la fin de `schema.sql`.

## 2. Configurer le projet en local

```bash
npm install
cp .env.example .env
```

Ouvre `.env` et colle l'URL et la clé notées à l'étape 1 :

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxx...
```

## 3. Lancer en local

```bash
npm run dev
```

Ouvre l'URL affichée (`http://localhost:5173`). Si `.env` n'est pas encore
rempli, l'app affiche un écran d'aide avec les mêmes instructions au lieu de
planter.

Pour tester depuis ton téléphone sur le même Wi-Fi : l'option `host: true`
est déjà activée dans `vite.config.js`, donc utilise l'URL réseau que Vite
affiche (ex. `http://192.168.1.23:5173`).

## 4. Déployer en ligne (nécessaire pour installer la PWA sur un téléphone)

L'installation comme app native demande un vrai domaine en HTTPS (le
`localhost` ne suffit que pour tester sur le même ordinateur).

**Avec Vercel** (le plus simple) :
```bash
npm install -g vercel
vercel
```
Suis les instructions, puis ajoute les deux variables d'environnement
(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) dans le dashboard Vercel du
projet (Settings → Environment Variables), et redéploie.

**Avec Netlify** : glisse-dépose le résultat de `npm run build` (dossier
`dist/`) sur [app.netlify.com/drop](https://app.netlify.com/drop), ou utilise
`netlify deploy`. Ajoute les mêmes variables d'environnement dans Site
settings → Environment variables.

## 5. Installer l'app sur un téléphone

**Sur Android (Chrome)** : ouvre le site déployé → menu ⋮ → **Installer
l'application** (ou un bandeau "Ajouter à l'écran d'accueil" apparaît
automatiquement).

**Sur iPhone (Safari)** : ouvre le site → bouton **Partager** (carré avec
flèche) → **Sur l'écran d'accueil**.

Une fois installée, l'app s'ouvre en plein écran comme une app native, avec
sa propre icône, et continue de fonctionner (lecture des données déjà
chargées) même sans connexion, grâce au service worker.

## Structure du projet

```
├── supabase/schema.sql       ← à exécuter dans Supabase (tables + triggers + RLS)
├── src/
│   ├── supabaseClient.js     ← connexion à Supabase
│   ├── hooks/useArdoiseData.js  ← chargement + CRUD clients/dettes/paiements
│   ├── lib/                  ← formatage (FCFA, dates) et couleurs
│   ├── components/           ← Dashboard, ClientsTab, DebtsTab, PaymentsTab, formulaires
│   └── App.jsx                ← navigation par onglets + état des modales
├── vite.config.js            ← config PWA (manifest, icônes, service worker)
└── public/icons/              ← icônes de l'app (192, 512, maskable, iOS)
```

## Prochaines étapes possibles

- Authentification Supabase (email magique) pour plusieurs employés
- Notifications WhatsApp/SMS de relance (point 12 du cahier des charges)
- Export / impression de reçus PDF
- Filtrer les dettes par date dans l'onglet Dettes
