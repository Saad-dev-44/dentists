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
| **Propriétaire** (OWNER) | Tout. **Seul le propriétaire crée et gère les comptes de l'équipe.** |
| **Administrateur** (ADMIN) | Tout sauf la gestion des comptes |
| **Dentiste** (DENTIST) | Agenda, patients + dossier médical, horaires |
| **Secrétaire** (SECRETARY) | Rendez-vous, patients (sans dossier médical), messages |
| **Assistant(e)** (ASSISTANT) | Consultation de l'agenda et des patients |

La matrice complète est visible dans **Admin → Équipe & accès** et définie dans `src/lib/auth/permissions.ts`.
Le propriétaire choisit le mot de passe du membre (ou le laisse générer) et peut exiger qu'il soit changé à la première connexion.

## Mise en ligne sur Vercel (sans terminal)

1. **Importer le dépôt** dans Vercel (framework détecté automatiquement).
2. **Base de données** : Vercel → *Storage* → *Create* → **Neon (Postgres)** → connecter au projet.
   Cocher **Production** et **Preview**, puis **Redeploy**. Les variables sont ajoutées automatiquement
   (le nom exact importe peu : `DATABASE_URL`, `POSTGRES_URL`, avec ou sans préfixe — voir `src/lib/db-url.mjs`).
   Sans base connectée, le build s'arrête avec un message expliquant quoi faire.
3. **Variables d'environnement** (Settings → Environment Variables) :
   - `SETUP_KEY` : un code secret de votre choix, demandé à l'écran d'installation (recommandé).
   - `NEXT_PUBLIC_SITE_URL` : l'URL finale, ex. `https://www.drakramlefrarni.com` (optionnel au début).
   - `BLOB_READ_WRITE_TOKEN` : Vercel → *Storage* → *Blob* (pour uploader des images depuis l'admin).
4. **Deploy**. Les tables sont créées automatiquement pendant le build.
5. Ouvrir **`/admin`** → l'écran **Installation** s'affiche :
   saisir le code `SETUP_KEY`, le nom, l'e-mail et le mot de passe du propriétaire.
   Le contenu du site (soins, galerie, avis, horaires, adresse) est installé automatiquement.
   Cet écran se ferme définitivement dès que le compte propriétaire existe.
6. Le tableau de bord guide ensuite : **créer les comptes de l'équipe**, vérifier les horaires, compléter les paramètres.

## En cas de problème

Le déploiement **ne bloque jamais** à cause de la base de données :
sans base (ou base injoignable), le site public est publié avec son contenu par défaut,
et **`/admin` affiche ce qui ne va pas et comment le corriger** (base non connectée,
tables manquantes, base injoignable). Le log du build signale aussi le problème par un encadré `⚠`.

- Après avoir connecté une base ou modifié une variable : **Redeploy** (les variables ne s'appliquent qu'aux nouveaux déploiements).
- « Redeploy » sur un ancien déploiement reconstruit **l'ancien commit** : vérifier la ligne `Cloning … Commit:` du log.
- `STRICT_MIGRATIONS=1` : faire échouer le build si les migrations échouent.

## Développement local

Prérequis : Node.js 20+ et PostgreSQL.

```bash
cp .env.example .env          # puis adapter DATABASE_URL
npm install
npx prisma migrate dev        # crée les tables
npm run dev                   # puis ouvrir http://localhost:3000/admin → installation
```

Données de démonstration (optionnel, uniquement en local) : `npm run db:seed -- --demo`
ajoute des comptes (`secretaire@demo.ma`, `assistante@demo.ma`, `gestion@demo.ma`, mot de passe `Demo2027!`), des patients et des rendez-vous.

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
| `npm run db:seed` | (dev) Contenu initial, `-- --demo` pour les données de démonstration |
| `npm run db:studio` | Explorer la base avec Prisma Studio |
| `npm run typecheck` / `npm run lint` | Vérifications |

## Structure

```
prisma/                 schéma, migrations, seed (contenu réel du cabinet)
public/images/          logo, photos de l'équipe et cas cliniques
src/proxy.ts            redirection de langue + protection /admin
src/app/admin/setup/    écran d'installation (premier lancement)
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
- L'écran d'installation n'existe que tant qu'aucun compte n'a été créé, et peut être protégé par `SETUP_KEY`.
