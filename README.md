# EduCMS - Système de Gestion de Contenu Éducatif

Un CMS complet et moderne conçu pour permettre aux établissements d'enseignement de gérer les cours, articles, annonces et ressources étudiantes avec un contrôle d'accès avancé basé sur les rôles.

## Caractéristiques Principales

- **Authentification et Autorisation** - JWT avec refresh tokens
- **Contrôle d'Accès basé sur les Rôles** - Admin, Éditeur, Auteur, Abonné
- **Gestion Complète du Contenu** - Articles, Catégories, Tags, Commentaires
- **Gestion des Médias** - Upload de fichiers avec support AWS S3
- **Versioning du Contenu** - Suivi des modifications et drafts
- **SEO Optimisé** - Meta descriptions, keywords, structured data
- **Tableau de Bord Analytique** - Statistiques de vue, engagement
- **Cache avec Redis** - Performance optimisée
- **API RESTful Complète** - Documentation Swagger
- **Recherche Avancée** - Avec Elasticsearch (optionnel)
- **WebSockets en Temps Réel** - Notifications et mises à jour
- **Sécurité** - Rate limiting, CORS, Helmet, validation

## Stack Technologique

### Backend
- **Runtime**: Node.js >= 16.0.0
- **Framework**: Express.js 4.18.2
- **Base de Données**: PostgreSQL 12+
- **Cache**: Redis (optionnel)
- **Authentification**: JWT
- **Upload**: Multer
- **Validation**: Express-validator, Joi
- **Logging**: Winston
- **Performance**: Compression, Morgan

### Frontend (À venir)
- React.js
- Material-UI
- Redux ou Context API
- Axios pour les API calls

## ⚙️ Installation et Configuration

### Prérequis

```bash
# NodeJS et NPM
node --version  # >= 16.0.0
npm --version   # >= 8.0.0

# PostgreSQL
psql --version  # >= 12.0

# Redis (optionnel)
redis-server --version
```

### 1. Cloner le projet

```bash
git clone <repository-url>
cd CMScheckpoint
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration des Variables d'Environnement

```bash
cp .env.example .env
```

Éditer le fichier `.env` avec vos configurations:

```env
# Server
PORT=5000
NODE_ENV=development
API_VERSION=v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=educms_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_secret_key_min_32_chars
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRE=30d

# Redis (optionnel)
REDIS_ENABLED=false
REDIS_HOST=localhost
REDIS_PORT=6379

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 4. Créer la Base de Données

```bash
createdb educms_db
```

### 5. Démarrer le Serveur

```bash
# Développement (avec nodemon)
npm run dev

# Production
npm start
```

Le serveur démarre sur `http://localhost:5000`

## Endpoints API

### Authentification
```
POST   /api/v1/auth/register          # Créer un compte
POST   /api/v1/auth/login             # Connexion
POST   /api/v1/auth/refresh-token     # Rafraîchir le token
GET    /api/v1/auth/me                # Profil actuel
POST   /api/v1/auth/change-password   # Changer le mot de passe
POST   /api/v1/auth/logout            # Déconnexion
```

### Articles
```
GET    /api/v1/articles                # Lister les articles
POST   /api/v1/articles                # Créer un article
GET    /api/v1/articles/:id            # Détail article
PUT    /api/v1/articles/:id            # Modifier article
DELETE /api/v1/articles/:id            # Supprimer article
PATCH  /api/v1/articles/:id/publish    # Publier article
GET    /api/v1/articles/slug/:slug     # Article par slug
```

### Catégories
```
GET    /api/v1/categories              # Lister les catégories
POST   /api/v1/categories              # Créer une catégorie
GET    /api/v1/categories/:id          # Détail catégorie
PUT    /api/v1/categories/:id          # Modifier catégorie
DELETE /api/v1/categories/:id          # Supprimer catégorie
GET    /api/v1/categories/tree         # Hiérarchie des catégories
```

### Tags
```
GET    /api/v1/tags                    # Lister les tags
POST   /api/v1/tags                    # Créer un tag
GET    /api/v1/tags/popular            # Tags populaires
GET    /api/v1/tags/:id                # Détail tag
PUT    /api/v1/tags/:id                # Modifier tag
DELETE /api/v1/tags/:id                # Supprimer tag
```

### Commentaires
```
GET    /api/v1/comments/article/:id    # Commentaires d'un article
POST   /api/v1/comments                # Créer un commentaire
GET    /api/v1/comments/:id            # Détail commentaire
PUT    /api/v1/comments/:id            # Modifier commentaire
DELETE /api/v1/comments/:id            # Supprimer commentaire
PATCH  /api/v1/comments/:id/status     # Changer le statut (admin)
PATCH  /api/v1/comments/:id/pin        # Épingler commentaire (admin)
```

### Médias
```
GET    /api/v1/media/:id               # Détail média
GET    /api/v1/media/folder/:folder    # Médias par dossier
GET    /api/v1/media/recent            # Médias récents
POST   /api/v1/media/upload            # Charger un fichier
PUT    /api/v1/media/:id               # Modifier média
DELETE /api/v1/media/:id               # Supprimer média
GET    /api/v1/media/user/media        # Mes médias
```

### Utilisateurs
```
GET    /api/v1/users/me                # Mon profil
PUT    /api/v1/users/me                # Modifier mon profil
GET    /api/v1/users                   # Lister users (admin)
GET    /api/v1/users/:id               # Détail user (admin)
PATCH  /api/v1/users/:id/role          # Changer rôle (admin)
PATCH  /api/v1/users/:id/status        # Changer statut (admin)
DELETE /api/v1/users/:id               # Supprimer user (admin)
```

## Rôles et Permissions

### Admin
- Gestion complète du système
- Gestion des utilisateurs
- Modération des commentaires
- Accès à tous les articles
- Statistiques et analytics

### Éditeur
- Créer et modifier des articles
- Publier des articles
- Modérer les commentaires
- Gérer les catégories et tags

### Auteur
- Créer des articles (drafts)
- Modifier ses propres articles
- Voir ses statistiques
- Commenter

### Abonné
- Lire les articles
- Commenter les articles
- Consulter les ressources

## Structure des Données

### Utilisateurs
- ID, Email, Username, Password
- Prénom, Nom, Avatar
- Rôle, Statut, Date d'inscription

### Articles
- ID, Titre, Slug, Contenu
- Auteur, Catégorie, Tags
- Statut (draft/published), Visibilité
- Métadonnées SEO, Temps de lecture

### Catégories
- ID, Nom, Slug, Description
- Parent (hiérarchie)
- Couleur, Icône, Position

### Tags
- ID, Nom, Slug, Description
- Nombre d'articles associés

### Commentaires
- ID, Contenu, Auteur
- Article, Parent (réponses)
- Statut (pending/approved/rejected)
- Note/Rating optionnel

### Médias
- ID, Filename, Type MIME, Size
- URL, Clé S3
- Métadonnées (alt, title, dimensions)
- Uploadé par, Dossier

## Sécurité

- **JWT Authentication** - Tokens d'authentification sécurisés
- **CORS Configuration** - Contrôle des origines
- **Rate Limiting** - Protection contre les abus
- **Input Validation** - Express-validator
- **Helmet.js** - Headers de sécurité HTTP
- **SQL Injection Prevention** - Requêtes paramétrées
- **BCRYPT** - Hash sécurisé des mots de passe
- **Environment Variables** - Secrets protégés

## Documentation

### Fichiers de Configuration
- `src/config/database.js` - Pool PostgreSQL
- `src/config/redis.js` - Client Redis
- `src/utils/logger.js` - Logging Winston
- `src/utils/helpers.js` - Fonctions utilitaires

### Modèles de Données
- `src/models/schema.js` - Création des tables
- `src/models/User.js` - Modèle utilisateur
- `src/models/Article.js` - Modèle articles
- `src/models/Category.js` - Modèle catégories
- `src/models/Tag.js` - Modèle tags
- `src/models/Comment.js` - Modèle commentaires
- `src/models/Media.js` - Modèle médias

### Middleware
- `src/middleware/auth.js` - Vérification JWT
- `src/middleware/authorization.js` - Contrôle d'accès par rôles
- `src/middleware/validation.js` - Validation des données

### Contrôleurs
- `src/controllers/AuthController.js` - Authentification
- `src/controllers/ArticleController.js` - Gestion articles
- `src/controllers/CategoryController.js` - Gestion catégories
- `src/controllers/TagController.js` - Gestion tags
- `src/controllers/CommentController.js` - Gestion commentaires
- `src/controllers/MediaController.js` - Gestion médias
- `src/controllers/UserController.js` - Gestion utilisateurs

### Routes
- `src/routes/authRoutes.js` - Routes d'authentification
- `src/routes/articleRoutes.js` - Routes articles
- `src/routes/categoryRoutes.js` - Routes catégories
- `src/routes/tagRoutes.js` - Routes tags
- `src/routes/commentRoutes.js` - Routes commentaires
- `src/routes/mediaRoutes.js` - Routes médias
- `src/routes/userRoutes.js` - Routes utilisateurs

## Commandes Utiles

```bash
# Installation des dépendances
npm install

# Développement avec hot-reload
npm run dev

# Linter le code
npm run lint

# Exécuter les tests
npm test

# Tests avec coverage
npm test -- --coverage

# Production
npm start

# Migrations DB
npm run migrate
```

## Exemples de Requêtes

### Créer un compte
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "username",
    "password": "SecurePassword123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Se connecter
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }'
```

### Créer un article (authentifié)
```bash
curl -X POST http://localhost:5000/api/v1/articles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Mon Premier Article",
    "content": "Contenu de l'article...",
    "excerpt": "Résumé court",
    "categoryId": 1,
    "status": "draft"
  }'
```

### Charger un média
```bash
curl -X POST http://localhost:5000/api/v1/media/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@image.jpg" \
  -F "folder=articles" \
  -F "altText=Une belle image"
```

## Troubleshooting

### Erreur de connexion à la BD
```bash
# Vérifier PostgreSQL
sudo service postgresql status

# Réinitialiser la BD
dropdb educms_db
createdb educms_db
npm run dev
```

### Port déjà utilisé
```bash
# Modifier le PORT dans .env
PORT=5001
```

### Redis connection error
```bash
# Désactiver Redis dans .env
REDIS_ENABLED=false
```

## Licence

MIT

## 👨‍💻 Support

Pour les questions ou problèmes, veuillez consulter la documentation complète ou créer une issue sur le repository.

---

**EduCMS** - Empower Education with Better Content Management
