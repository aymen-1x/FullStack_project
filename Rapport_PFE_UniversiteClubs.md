# Conception et Développement d’une Plateforme Sociale Web pour la Gestion et la Communication des Clubs Universitaires

---

**Étudiant :** Aymen Abdessami
**Encadrant :** M. Mustapha Hanoune
**Établissement :** Faculté des Sciences Ben M’Sik
**Formation :** Licence en Développement Informatique
**Année universitaire :** 2025 – 2026

---

## Remerciements

Je tiens tout d'abord à exprimer ma profonde gratitude à mon encadrant, M. Mustapha Hanoune, pour son suivi, ses conseils précieux et son soutien tout au long de la réalisation de ce projet de fin d'études.

Mes remerciements s'adressent également à l'ensemble du corps professoral de la Faculté des Sciences Ben M’Sik pour la qualité de l'enseignement dispensé durant ma formation en Licence en Développement Informatique.

Enfin, je remercie ma famille et mes amis pour leur encouragement constant.

---

## Résumé

Ce projet de fin d'études s'inscrit dans le cadre de la conception et du développement d'une plateforme sociale web nommée **UniversitéClubs**. L'objectif principal est de fournir un espace numérique centralisé et moderne pour la gestion, la communication et l'interaction au sein des clubs universitaires. La solution proposée repose sur une architecture robuste et évolutive, utilisant **React 18** pour le frontend et **Spring Boot** pour le backend, avec une base de données relationnelle. La plateforme intègre des fonctionnalités avancées telles que la messagerie en temps réel via WebSocket, la gestion des événements, et un système de sécurité basé sur JWT. Ce rapport détaille les différentes phases du projet, de l'analyse des besoins à la réalisation technique, en passant par la conception architecturale.

**Mots-clés :** Plateforme sociale, Clubs universitaires, React, Spring Boot, JWT, WebSocket, REST API.

---

## Introduction Générale

La vie estudiantine ne se limite pas uniquement au cursus académique ; elle est fortement enrichie par les activités parascolaires et l'engagement au sein des clubs universitaires. Ces clubs jouent un rôle crucial dans le développement personnel et professionnel des étudiants. Cependant, la gestion de ces entités et la communication entre leurs membres se heurtent souvent à des défis organisationnels, dus à l'utilisation d'outils disparates et non adaptés.

C'est dans ce contexte que s'inscrit notre projet **UniversitéClubs**, une plateforme sociale web dédiée à la gestion et à la communication des clubs universitaires. Ce projet vise à centraliser les activités, faciliter les interactions et moderniser la gestion administrative des clubs.

Le présent rapport s'articule autour de quatre chapitres principaux :
1. **Contexte Général et Étude de l'Existant :** Présentation de la problématique et de la solution proposée.
2. **Analyse et Spécification des Besoins :** Définition des acteurs et des exigences fonctionnelles et non fonctionnelles.
3. **Conception et Architecture :** Modélisation du système et choix architecturaux.
4. **Réalisation et Déploiement :** Présentation de l'environnement technique, de l'implémentation et des tests.

---

## Chapitre 1 : Contexte Général et Étude de l'Existant

### 1.1 Introduction
Ce chapitre pose le cadre général du projet. Il met en lumière les difficultés rencontrées par les clubs universitaires dans leur gestion quotidienne et justifie la nécessité d'une solution numérique unifiée.

### 1.2 Problématique
Actuellement, les clubs universitaires de la Faculté des Sciences Ben M’Sik gèrent leurs activités via une multitude de canaux (groupes Facebook, WhatsApp, fichiers Excel, affichage papier). Cette fragmentation entraîne plusieurs problèmes :
* **Perte d'information :** Les annonces importantes sont souvent noyées dans les flux de messagerie.
* **Gestion administrative lourde :** Le suivi des adhésions et des cotisations est fastidieux.
* **Manque de visibilité :** Les étudiants ont du mal à découvrir les clubs et leurs événements.
* **Absence d'un espace collaboratif dédié :** Les membres manquent d'outils pour collaborer efficacement sur des projets.

### 1.3 Étude de l'existant
L'analyse des solutions actuelles montre qu'il n'existe pas de plateforme institutionnelle centralisée répondant spécifiquement aux besoins des clubs de notre faculté. Les réseaux sociaux classiques, bien que populaires, ne sont pas conçus pour la gestion administrative et manquent de fonctionnalités spécifiques au contexte universitaire.

### 1.4 Solution proposée : UniversitéClubs
Pour pallier ces lacunes, nous proposons **UniversitéClubs**, une plateforme web sur mesure offrant :
* Un annuaire des clubs avec des pages dédiées.
* Un système de gestion des membres et des adhésions.
* Un fil d'actualité pour la publication de contenus (posts, annonces).
* Un module de gestion des événements avec billetterie/inscription.
* Une messagerie instantanée et des notifications en temps réel.

---

## Chapitre 2 : Analyse et Spécification des Besoins

### 2.1 Introduction
Cette phase est cruciale pour définir le périmètre du projet. Elle détaille ce que le système doit accomplir (besoins fonctionnels) et les contraintes qu'il doit respecter (besoins non fonctionnels).

### 2.2 Identification des acteurs
* **Visiteur :** Utilisateur non authentifié pouvant consulter la liste des clubs et les événements publics.
* **Étudiant (Membre) :** Utilisateur authentifié pouvant rejoindre des clubs, interagir avec les publications, s'inscrire aux événements et utiliser la messagerie.
* **Responsable de Club :** Étudiant ayant des droits d'administration sur un club spécifique (gestion des membres, création d'événements, publication d'annonces).
* **Administrateur Système :** Super-utilisateur gérant la plateforme (validation de la création de nouveaux clubs, gestion des utilisateurs, modération).

### 2.3 Besoins fonctionnels
* **Gestion des utilisateurs :** Inscription, authentification, gestion du profil.
* **Gestion des clubs :** Création (soumise à validation), modification, suppression, personnalisation de la page du club.
* **Gestion des adhésions :** Demande d'adhésion, validation par le responsable, gestion des rôles au sein du club.
* **Publications et interactions :** Création de posts (texte, image), commentaires, likes.
* **Gestion des événements :** Création d'événements, gestion des inscriptions, calendrier.
* **Communication :** Messagerie privée et de groupe en temps réel, système de notifications live.

### 2.4 Besoins non fonctionnels
* **Performance :** Temps de réponse rapide, support d'un grand nombre d'utilisateurs simultanés.
* **Sécurité :** Protection des données personnelles, authentification robuste (JWT), protection contre les failles courantes (XSS, CSRF).
* **Ergonomie :** Interface utilisateur intuitive, moderne et responsive (adaptée aux mobiles).
* **Maintenabilité :** Code structuré, modulaire et documenté pour faciliter les évolutions futures.

### 2.5 Diagrammes des cas d'utilisation (UML)
*(Note pour l'intégration Word : Insérer ici les diagrammes de cas d'utilisation générés via un outil comme Draw.io ou PlantUML, illustrant les interactions des acteurs avec le système).*

---

## Chapitre 3 : Conception et Architecture

### 3.1 Introduction
Ce chapitre détaille l'architecture logicielle choisie pour répondre aux exigences de scalabilité et de maintenabilité, ainsi que la modélisation de la base de données.

### 3.2 Architecture Globale
Le projet adopte une architecture **Client-Serveur** basée sur le modèle **RESTful**, séparant distinctement le frontend du backend.

#### 3.2.1 Architecture Frontend (React 18)
Le frontend est développé avec **React 18** et **Vite**, structuré de manière modulaire :
* `src/components/` : Composants UI réutilisables (boutons, modales, cartes).
* `src/pages/` : Vues principales de l'application (Accueil, Profil, Page Club).
* `src/hooks/` : Custom hooks pour la logique métier réutilisable.
* `src/services/` : Appels API vers le backend (Axios).
* `src/context/` : State management global (Context API) pour l'authentification et le thème.
* `src/layouts/` : Structures de page (Navbar, Sidebar, Footer).
* `src/utils/` : Fonctions utilitaires.

Le design est assuré par **Tailwind CSS**, garantissant une interface moderne et responsive. Le routage est géré par **React Router v6**.

#### 3.2.2 Architecture Backend (Spring Boot)
Le backend repose sur **Spring Boot**, suivant une architecture multicouche (N-Tier) :
* `controller/` : Expose les endpoints REST API et gère les requêtes HTTP.
* `service/` : Contient la logique métier de l'application.
* `repository/` : Interfaces Spring Data JPA pour l'accès à la base de données.
* `dto/` (Data Transfer Object) : Objets utilisés pour le transfert de données entre le client et le serveur.
* `entity/` : Classes modèles mappées aux tables de la base de données (Hibernate).
* `security/` : Configuration de Spring Security, filtres JWT.
* `config/` : Configurations globales (CORS, WebSocket).
* `websocket/` : Gestion des connexions en temps réel pour le chat et les notifications.
* `exception/` : Gestion centralisée des erreurs (GlobalExceptionHandler).

### 3.3 Conception de la Base de Données
La base de données relationnelle (MySQL/PostgreSQL) est modélisée pour assurer l'intégrité des données.

**Tables principales :**
* `users` : id, email, password, firstName, lastName, role, createdAt.
* `clubs` : id, name, description, logoUrl, coverUrl, status, createdAt.
* `memberships` : id, user_id, club_id, role (MEMBER, ADMIN), joinedAt.
* `posts` : id, club_id, author_id, content, imageUrl, createdAt.
* `comments` : id, post_id, author_id, content, createdAt.
* `likes` : id, post_id, user_id.
* `events` : id, club_id, title, description, date, location.
* `registrations` : id, event_id, user_id, registeredAt.
* `conversations` : id, type (PRIVATE, GROUP), name.
* `messages` : id, conversation_id, sender_id, content, sentAt.
* `notifications` : id, user_id, content, type, isRead, createdAt.

*(Note pour l'intégration Word : Insérer ici le Modèle Conceptuel de Données (MCD) et le Modèle Logique de Données (MLD)).*

---

## Chapitre 4 : Réalisation et Déploiement

### 4.1 Introduction
Ce chapitre présente les technologies utilisées, les aspects cruciaux de l'implémentation tels que la sécurité et le temps réel, ainsi que les phases de test et de déploiement.

### 4.2 Environnement de Développement
* **IDE :** IntelliJ IDEA (Backend), VS Code (Frontend).
* **Gestion de versions :** Git & GitHub.
* **Outils de test API :** Postman / Swagger.

### 4.3 Sécurité et Authentification
La sécurité est un pilier de la plateforme. Elle est implémentée via **Spring Security** et **JWT (JSON Web Token)**.
1. Lors de la connexion, le serveur vérifie les identifiants (mot de passe haché avec **BCrypt**).
2. En cas de succès, un Access Token et un Refresh Token sont générés et renvoyés au client.
3. Le client stocke ces tokens de manière sécurisée et les inclut dans l'en-tête `Authorization` des requêtes subséquentes.
4. Le backend valide le token via un filtre de sécurité personnalisé avant d'autoriser l'accès aux ressources protégées (RBAC - Role-Based Access Control).
5. Une configuration **CORS** stricte est mise en place pour n'autoriser que les requêtes provenant du domaine frontend.

### 4.4 Implémentation du Temps Réel (WebSocket)
Pour la messagerie et les notifications, l'API REST classique (requête/réponse) n'est pas adaptée. Nous avons intégré **WebSocket** avec le protocole **STOMP** (Simple Text Oriented Messaging Protocol) via Spring Boot.
* Côté serveur, un `MessageBroker` est configuré pour router les messages vers les abonnés spécifiques.
* Côté client, des bibliothèques comme `SockJS` et `stompjs` sont utilisées pour maintenir une connexion persistante et réagir instantanément aux nouveaux messages et notifications.

### 4.5 Tests
Des tests rigoureux ont été menés pour garantir la fiabilité de l'application :
* **Tests Unitaires :** Utilisation de JUnit et Mockito pour tester la logique métier des services Spring Boot.
* **Tests d'Intégration :** Validation du bon fonctionnement des endpoints API et des interactions avec la base de données.
* **Tests Frontend :** Vérification du rendu des composants React et de la gestion de l'état.

### 4.6 Déploiement
*(À adapter selon votre configuration réelle)*
L'application est conçue pour être déployée dans un environnement cloud moderne :
* **Backend :** Conteneurisé avec Docker et déployé sur une plateforme comme Heroku, AWS ou un VPS.
* **Frontend :** Build optimisé via Vite et déployé sur Vercel ou Netlify.
* **Base de données :** Hébergée sur un service managé (ex: AWS RDS, Supabase).

---

## Conclusion Générale et Perspectives

Le projet **UniversitéClubs** a permis de concevoir et de développer une plateforme sociale complète, répondant aux besoins spécifiques de gestion et de communication des clubs universitaires. En adoptant une architecture moderne séparant le frontend (React) du backend (Spring Boot), nous avons construit une solution robuste, performante et évolutive.

L'intégration de technologies avancées telles que JWT pour la sécurité et WebSocket pour les interactions en temps réel a considérablement enrichi l'expérience utilisateur, offrant un outil professionnel digne des standards actuels du web.

Ce projet de fin d'études a été une opportunité exceptionnelle de mettre en pratique les connaissances acquises durant la formation, tout en se confrontant aux défis réels du développement logiciel full-stack.

**Perspectives d'évolution :**
Bien que la plateforme soit fonctionnelle, plusieurs améliorations peuvent être envisagées pour les versions futures :
* Développement d'une application mobile native (React Native ou Flutter).
* Intégration d'un module de gestion financière pour les trésoriers des clubs.
* Mise en place d'un système de recommandation d'événements basé sur l'intelligence artificielle.
* Ajout de fonctionnalités de visioconférence pour les réunions à distance.
