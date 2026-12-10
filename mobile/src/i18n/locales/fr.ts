const fr = {
  app: {
    name: 'Daara Serigne Mor Diop',
    tagline: 'Enseigner • Transmettre • Bâtir',
  },
  tabs: {
    home: 'Accueil',
    library: 'Bibliothèque',
    activities: 'Activités',
    profile: 'Profil',
  },
  common: {
    comingSoon: 'Bientôt disponible',
    retry: 'Réessayer',
    back: 'Retour',
    cancel: 'Annuler',
    seeAll: 'Voir tout',
    loading: 'Chargement…',
  },
  errors: {
    generic: 'Une erreur est survenue. Veuillez réessayer.',
    network: 'Connexion impossible. Vérifiez votre connexion internet.',
    server: 'Le serveur rencontre un problème. Réessayez dans un instant.',
    tooManyRequests: 'Trop de tentatives. Patientez une minute avant de réessayer.',
  },
  welcome: {
    subtitle: 'Bienvenue sur votre application',
    signIn: 'Se connecter',
    createAccount: 'Créer un compte',
    continueAsGuest: 'Continuer sans compte',
  },
  auth: {
    login: {
      title: 'Connexion',
      subtitle: 'Heureux de vous revoir',
      submit: 'Se connecter',
      noAccount: 'Pas encore de compte ?',
      createLink: 'Créer un compte',
    },
    register: {
      title: 'Inscription',
      subtitle: 'Rejoignez notre communauté',
      submit: "S'inscrire",
      haveAccount: 'Déjà un compte ?',
      loginLink: 'Se connecter',
    },
    fields: {
      fullName: 'Nom complet',
      email: 'Adresse e-mail',
      password: 'Mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
    },
    terms: "J'accepte les conditions d'utilisation et la politique de confidentialité",
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    passwordHint: 'Au moins 8 caractères, avec une lettre et un chiffre',
    errors: {
      nameRequired: 'Saisissez votre nom complet',
      nameTooShort: 'Le nom doit contenir au moins 2 caractères',
      emailRequired: 'Saisissez votre adresse e-mail',
      emailInvalid: 'Adresse e-mail invalide',
      passwordRequired: 'Saisissez votre mot de passe',
      passwordTooShort: 'Le mot de passe doit contenir au moins 8 caractères',
      passwordWeak: 'Le mot de passe doit contenir au moins une lettre et un chiffre',
      passwordMismatch: 'Les mots de passe ne correspondent pas',
      termsRequired: "Vous devez accepter les conditions d'utilisation",
      invalidCredentials: 'E-mail ou mot de passe incorrect',
      suspended: 'Ce compte est suspendu',
      emailTaken: 'Un compte existe déjà avec cette adresse e-mail',
    },
  },
  home: {
    greeting: 'Assalamou Aleykoum',
    welcome: 'Bienvenue dans votre espace de savoir et de spiritualité',
    api: {
      title: 'Connexion au serveur',
      checking: 'Vérification…',
      online: 'Connecté',
      offline: 'Serveur injoignable',
    },
  },
  profile: {
    language: 'Langue',
    visitorTitle: 'Mode visiteur',
    visitorText: 'Connectez-vous pour enregistrer vos favoris et gérer vos préférences.',
    logout: 'Se déconnecter',
    logoutTitle: 'Se déconnecter ?',
    logoutMessage: 'Vous pourrez continuer à consulter les contenus publics en mode visiteur.',
    devGallery: 'Galerie de composants',
  },
  roles: {
    member: 'Membre du Dahira',
    editor: 'Éditeur',
    admin: 'Administrateur',
  },
  prayers: {
    fajar: 'Fajar',
    sobha: 'Sobha',
    tisbar: 'Tisbar',
    takoussane: 'Takoussane',
    timis: 'Timis',
    gue: 'Gué',
    next: 'Prochaine prière',
  },
  events: {
    status: {
      upcoming: 'À venir',
      ongoing: 'En cours',
      finished: 'Terminé',
      cancelled: 'Annulé',
    },
  },
  library: {
    pages: '{{count}} p.',
  },
  search: {
    placeholder: 'Rechercher…',
    clear: 'Effacer',
  },
  empty: {
    title: 'Rien à afficher pour le moment',
    description: 'Le contenu apparaîtra ici dès qu’il sera disponible.',
  },
};

export default fr;
export type Translations = typeof fr;
