# Cabinet Dentaire Spécialisé — Dr. Akram Lefrarni

Site vitrine trilingue (FR / AR / EN) + espace d'administration complet pour le cabinet dentaire du Dr. Akram Lefrarni à Oujda.

- **Site public** : accueil, soins (pages détaillées), le cabinet, résultats avant/après, avis, contact, prise de rendez-vous en ligne, mentions légales.
- **Espace admin** (`/admin`) : tableau de bord, rendez-vous (liste + semaine), patients & notes, messages, soins, galerie, avis, horaires & fermetures, paramètres, équipe & rôles, journal d'activité, profil & sessions.

## Stack

| Élément | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components / PPR, Server Actions) |
| UI | React 19, Tailwind CSS v4, Motion, Lucide |
| Base de données | PostgreSQL + Prisma 6 |
| Auth | Sessions en base (cookie httpOnly, jeton haché SHA-256), bcrypt, verrouillage après 5 échecs |
| Images | Vercel Blob (ou `public/uploads` en local) |
| Fuseau horaire | `Africa/Casablanca` (gère le passage GMT du Ramadan) |

## Rôles

| Rôle | Accès |
| --- | --- |
| **Propriétaire** (OWNER) | Tout, y compris l'équipe et les autres propriétaires |
| **Administrateur** (ADMIN) | Tout sauf la gestion des propriétaires |
| **Dentiste** (DENTIST) | Agenda, patients + dossier médical, contenu des soins |
| **Secrétaire** (SECRETARY) | Rendez-vous, patients (sans dossier médical), messages |
| **Assistant(e)** (ASSISTANT) | Consultation de l'agenda et des patients |

La matrice complète est visible dans **Admin → Équipe** et définie dans `src/lib/auth/permissions.ts`.
Chaque nouveau membre reçoit un mot de passe temporaire et doit le changer à sa première connexion.

## Développement local

Prérequis : Node.js 20+ et PostgreSQL.

```bash
cp .env.example .env          # puis adapter DATABASE_URL / DIRECT_URL
npm install
npx prisma migrate dev        # crée les tables
npm run db:seed               # contenu du cabinet + compte propriétaire
npm run db:seed -- --demo     # (optionnel) comptes, patients et RDV de démonstration
npm run dev
```

- Site : http://localhost:3000 (redirige vers `/fr`, `/ar` ou `/en` selon la langue du navigateur)
- Admin : http://localhost:3000/admin/login

Comptes de démonstration (`--demo`, mot de passe `Demo2027!`) : `secretaire@demo.ma`, `assistante@demo.ma`, `gestion@demo.ma`.

## Déploiement sur Vercel

1. **Importer le dépôt** dans Vercel (framework détecté automatiquement).
2. **Base de données** : Vercel → *Storage* → *Neon (Postgres)* → connecter au projet.
   Neon ajoute `DATABASE_URL` (pooled) et `DATABASE_URL_UNPOOLED`. Ajouter manuellement :
   - `DIRECT_URL` = la valeur de `DATABASE_URL_UNPOOLED`
3. **Variables d'environnement** :
   - `NEXT_PUBLIC_SITE_URL` = l'URL finale (ex. `https://www.drakramlefrarni.com`)
   - `SEED_OWNER_EMAIL`, `SEED_OWNER_NAME`, `SEED_OWNER_PASSWORD` (utilisés uniquement par le seed)
   - `BLOB_READ_WRITE_TOKEN` : Vercel → *Storage* → *Blob* (nécessaire pour uploader des images depuis l'admin)
4. **Déployer**. Le script `build` exécute `prisma migrate deploy` : les tables sont créées automatiquement.
5. **Seed initial (une seule fois)**, depuis votre machine avec les variables de production :
   ```bash
   npx vercel env pull .env.production.local
   npx tsx --env-file=.env.production.local prisma/seed.ts
   ```
   (ou copier temporairement `DATABASE_URL` / `DIRECT_URL` de production dans `.env` puis `npm run db:seed`).
   Sans `--demo` : uniquement le contenu réel du cabinet et le compte propriétaire.
6. Se connecter sur `/admin/login`, puis créer les comptes de l'équipe dans **Équipe**.

## Migration vers l'hébergement du client

Le projet est une application Next.js standard (Node.js) : il ne dépend pas de Vercel.

- **Serveur Node / VPS / hébergeur avec Node.js** :
  ```bash
  npm ci
  npm run build      # génère Prisma, applique les migrations, compile
  npm run start      # écoute sur le port 3000 (PORT=xxxx pour changer)
  ```
  À placer derrière Nginx/Apache (reverse proxy) avec HTTPS, et lancer via PM2 ou systemd.
- **Base de données** : n'importe quel PostgreSQL (Neon, Supabase, serveur du client…).
  Pour transférer les données : `pg_dump` depuis l'ancienne base puis `pg_restore` vers la nouvelle.
- **Images uploadées** : avec Vercel Blob, les URLs restent valides tant que le store existe ;
  sans jeton Blob, les fichiers sont écrits dans `public/uploads` (le disque du serveur doit donc être persistant).
- **Hébergement mutualisé sans Node.js** (PHP uniquement) : non compatible — il faut un hébergement Node.js ou un VPS.
- Penser à mettre à jour `NEXT_PUBLIC_SITE_URL` et les DNS du domaine.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production (avec `prisma migrate deploy`) |
| `npm run build:local` | Build sans appliquer les migrations |
| `npm run db:migrate` | Créer / appliquer une migration en développement |
| `npm run db:seed` | Contenu initial + compte propriétaire (`-- --demo` pour les données de démo) |
| `npm run db:studio` | Explorer la base avec Prisma Studio |
| `npm run typecheck` / `npm run lint` | Vérifications |

## Structure

```
prisma/                 schéma, migrations, seed (contenu réel du cabinet)
public/images/          logo, photos de l'équipe et cas cliniques
src/proxy.ts            redirection de langue + protection /admin
src/app/[lang]/         site public (fr / ar / en)
src/app/admin/          espace d'administration
src/app/api/            créneaux disponibles, recherche patients
src/lib/                accès aux données, auth, i18n, disponibilités, actions serveur
src/components/site/    composants du site public
src/components/admin/   composants de l'admin
```

## Sécurité

- Mots de passe hachés (bcrypt, coût 12), règle : 10 caractères min. avec majuscule, minuscule et chiffre.
- Sessions révocables (Profil → « Déconnecter les autres appareils »).
- Verrouillage 15 min après 5 tentatives échouées.
- Toutes les autorisations sont vérifiées côté serveur (DAL + Server Actions), pas seulement dans l'interface.
- Formulaires publics : validation Zod, champ piège anti-spam, limitation par IP / téléphone.
- `/admin` est exclu de l'indexation (`noindex`, `robots.txt`).
