# Gestion des Emplois du Temps — EST Agadir

Application web de gestion des emplois du temps de l'**École Supérieure de Technologie - Agadir**
(المدرسة العليا للتكنولوجيا - أكادير).

Elle permet à l'administrateur de gérer les professeurs, salles, groupes, matières et séances,
de détecter automatiquement les conflits d'horaires et d'imprimer les emplois du temps.
Chaque professeur dispose d'un compte en lecture seule et consulte uniquement son propre emploi du temps.

## Technologies

- **Backend** : Laravel 11 (PHP 8.2+), MySQL, Laravel Sanctum (authentification par token)
- **Frontend** : React 18 + Vite, React Router, Axios, Tailwind CSS
- La grille hebdomadaire est construite à la main avec CSS Grid (aucune bibliothèque de calendrier)

## Fonctionnalités

- Authentification par token, deux rôles : `admin` et `teacher`
- Tableau de bord (compteurs + alerte en cas de conflits)
- Emploi du temps en grille, filtrable par groupe, professeur ou salle
- Création / modification / suppression de séances avec vérification des conflits en direct
- Gestion des professeurs (avec création automatique du compte de connexion), salles, groupes et matières
- Page des conflits et impression des emplois du temps (logo + noms de l'école)
- Changement de mot de passe par chaque utilisateur

## Prérequis

- PHP 8.2 ou supérieur, Composer
- MySQL 8 (ou MariaDB 10.6+)
- Node.js 18 ou supérieur, npm

## Installation

### 1. Base de données

Créez la base (une seule fois) :

```bash
mysql -u root -p -e "CREATE DATABASE timetable_est_agadir CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 2. Backend

```bash
cd backend
composer install
cp .env.example .env
```

Adaptez `.env` :

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=timetable_est_agadir
DB_USERNAME=root
DB_PASSWORD=

# Les tokens Sanctum sont utilisés, la session peut rester sur fichier
SESSION_DRIVER=file

FRONTEND_URL=http://localhost:5173
```

Puis :

```bash
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

L'API répond sur **http://localhost:8000** (préfixe `/api`).

### 3. Frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

L'application est accessible sur **http://localhost:5173**.

> Utilisez `localhost` (et non `127.0.0.1`) pour le frontend : le CORS du backend autorise
> l'origine `http://localhost:5173`.

## Compte administrateur par défaut

| Email | Mot de passe |
|---|---|
| `admin@example.com` | `password` |

⚠️ **Changez ce mot de passe avant toute utilisation réelle** : connectez-vous, puis
« Changer mon mot de passe » dans la barre du haut.

Les données de démonstration (professeurs, salles, groupes, matières et 15 séances)
sont créées par `php artisan migrate:fresh --seed`, dont **2 conflits volontaires** pour
la page « Conflits ».

## Comptes professeurs

Il n'existe **aucune inscription publique**. Seul l'administrateur crée les comptes :

1. Menu **Professeurs** → **+ Ajouter un enseignant**
2. Renseignez prénom, nom, email, téléphone et mot de passe (8 caractères minimum)
3. Le compte de connexion est créé en même temps que la fiche professeur
4. Communiquez l'email et le mot de passe au professeur

Le professeur se connecte avec cet email/mot de passe et ne voit que « Mon emploi du temps ».
L'administrateur peut modifier son mot de passe (laisser vide pour ne pas le changer),
désactiver son compte (connexion refusée) ou le supprimer (impossible s'il a encore des séances).

## Logo

Déposez le fichier du logo ici :

```
frontend/public/logo.png
```

Il est utilisé dans la barre latérale, sur la page de connexion, comme favicon et sur les
emplois du temps imprimés. Si le fichier est absent, l'image est simplement masquée et seuls
les noms de l'école restent affichés.

## Règles horaires

- Les cours ont lieu du **lundi au samedi**, de **08:00 à 18:00**.
- La pause déjeuner **12:00 – 14:00 est libre** : aucun cours ne peut la chevaucher, même partiellement.
- Un cours dure **1, 2, 3 ou 4 heures**, en heures pleines uniquement.
- Les créneaux valides sont donc le matin `08:00-12:00` et l'après-midi `14:00-18:00`.
- Un cours de 4 heures n'est possible que de `08:00` à `12:00` ou de `14:00` à `18:00`.

Ces valeurs sont définies à un seul endroit :

- backend : `backend/config/school.php`
- frontend : `frontend/src/config/school.js`

## Détection des conflits

Le principe est simple : **deux cours se chevauchent s'ils ont lieu le même jour et si l'un
commence avant que l'autre ne se termine et se termine après que l'autre a commencé.**
Deux cours qui se touchent (10:00-12:00 puis 12:00-14:00) ne sont **pas** en conflit.

Un cours est refusé (erreur 422, message en français) dans trois cas :

1. le **professeur** a déjà un cours sur ce créneau ;
2. la **salle** est déjà occupée sur ce créneau ;
3. le **groupe** a déjà un cours sur ce créneau.

S'y ajoutent les règles horaires (pause déjeuner, 08:00-18:00, durée 1 à 4 heures, heures pleines).

Enfin, si la **capacité de la salle est inférieure au nombre d'étudiants du groupe**, le cours est
enregistré quand même mais un **avertissement orange** est affiché (ce n'est pas bloquant).

Toute la logique est centralisée dans `backend/app/Services/ConflictDetector.php`.

## Structure

```
backend/    API Laravel (modèles, contrôleurs, requêtes, ressources, service de conflits)
frontend/   Application React (pages, composants, context d'authentification, API Axios)
```

## Sécurité

- Les mots de passe sont hachés (bcrypt) et ne sont jamais renvoyés par l'API.
- Seul l'administrateur peut créer, modifier ou supprimer des données.
- Un compte désactivé ne peut plus se connecter et ses tokens existants sont refusés.
- Les routes d'écriture sont protégées par le middleware `admin`.
