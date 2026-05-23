# Plateforme de Gestion des Congés et Absences des Employés pour le Service RH

Une application web complète permettant de gérer les demandes de congés et d'absences au sein d'une entreprise. L'application propose des interfaces adaptées pour trois rôles distincts : **Employé**, **Manager** et **Administrateur RH**.

## 🚀 Fonctionnalités Principales

### 👤 Employé
* **Tableau de bord :** Vue d'ensemble des soldes de congés, demandes récentes et notifications.
* **Nouvelle Demande :** Formulaire de demande de congé avec sélection du type (Annuel, Maladie, etc.), dates, et calcul automatique de la durée (hors week-ends et jours fériés).
* **Mes Demandes :** Historique des demandes avec leur statut (En attente, Approuvé, Refusé) et possibilité d'annulation.
* **Mes Soldes :** Suivi détaillé des soldes de congés disponibles, consommés et restants.

### 👥 Manager
* **Tableau de bord :** Statistiques sur les demandes de l'équipe et les congés imminents.
* **Demandes en Attente :** Interface pour approuver ou refuser (avec motif) les demandes des membres de l'équipe.
* **Toutes les Demandes :** Historique complet des demandes de l'équipe.
* **Mon Équipe :** Liste des employés sous sa responsabilité avec leurs informations de contact.
* **Calendrier :** Vue mensuelle globale affichant les congés validés de tous les membres de l'équipe.

### 🛡️ Administrateur RH
* **Tableau de bord :** Métriques globales (taux d'approbation, répartition par département, etc.).
* **Gestion des Demandes :** Validation finale (niveau 2) des demandes approuvées par les managers.
* **Gestion des Utilisateurs :** Création, modification, activation/désactivation des comptes (Employés, Managers, autres Admins).
* **Configuration :** 
    * Gestion des types de congés (couleur, durée, justificatif requis).
    * Gestion des jours fériés annuels.
* **Rapports :** Génération et export PDF d'attestations et de bilans.
* **Calendrier Global :** Vue sur l'ensemble des congés approuvés de toute l'entreprise, avec filtres par type.

## 🛠️ Stack Technique

### Frontend
* **React 18** avec **TypeScript**
* **Vite** pour la construction et le développement
* **React Router v6** pour la navigation
* **Axios** pour les requêtes API
* **Lucide React** pour les icônes
* **CSS Natif (Vanilla)** avec variables CSS, effets Glassmorphism et thématique moderne
* Gestion de l'état d'authentification via Context API

### Backend
* **Java 17** avec **Spring Boot 3.2**
* **Spring Security** avec **JWT (JSON Web Tokens)** pour l'authentification et l'autorisation
* **Spring Data JPA** & **Hibernate**
* **Base de données MySQL**
* **Lombok** pour réduire le boilerplate
* **MapStruct** pour le mapping DTO/Entité
* **iTextPDF** pour la génération de rapports

## 📦 Installation et Lancement

### Prérequis
* Node.js (v18+)
* Java 17 (JDK)
* MySQL Server (port 3306)

### 1. Configuration de la base de données
Assurez-vous que le serveur MySQL est démarré. Les identifiants par défaut sont :
* Utilisateur : `root`
* Mot de passe : `root`
*(Ces paramètres peuvent être modifiés dans `backend/src/main/resources/application.properties`)*.

La base de données `conges_rh` sera créée automatiquement au démarrage du backend.

### 2. Lancement du Backend
Dans le répertoire `backend` :
```powershell
# Utiliser le script PowerShell fourni (qui télécharge Maven localement si nécessaire)
.\run-backend.ps1
```
Le backend démarrera sur le port **8088**.

### 3. Lancement du Frontend
Dans le répertoire `frontend` :
```bash
npm install
npm run dev
```
Le frontend sera accessible à l'adresse : **http://localhost:5173**

## 🔐 Identifiants de Test (Démonstration)
Au premier lancement du backend, des données de démonstration sont automatiquement injectées.

* **Administrateur RH :** `admin@entreprise.fr` / `password123`
* **Manager :** `manager@entreprise.fr` / `password123`
* **Employé :** `employe@entreprise.fr` / `password123`

---
*Développé pour la gestion optimale des ressources humaines.*
