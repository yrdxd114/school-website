// Réglages généraux du site : coordonnées, liens externes, menu.

export const site = {
  nom: 'Lycée Bonaparte de Doha',
  adresse: 'Al Intisar Street · BP 6110, Doha, Qatar',
  telephone: '+974 4496 0300',

  // Tant que le lycée n'a pas validé le site : mention « Maquette conceptuelle »
  // en pied de page et pas d'indexation par Google. Passer à `true` après validation.
  officiel: false,
};

export const liens = {
  pronote: 'https://e974003c.index-education.net/pronote/',
  messagerie: 'https://outlook.office365.com/mail/',
  anglais: 'https://lycee-bonaparte.fr/en',
  facebook: 'https://www.facebook.com/LyceeBonaparteDoha/',
  instagram: 'https://www.instagram.com/lyceebonapartedoha/',
  youtube: 'https://www.youtube.com/channel/UCDXYh42xGhTfoXzFezhlO4g',
  linkedin: 'https://www.linkedin.com/company/lycee-francais-doha',
  spotify: 'https://open.spotify.com/show/3QkJcT2d1YJobvON1E5iS1',
};

export const menu = [
  { url: '/', libelle: 'Accueil' },
  { url: '/vie-au-lycee/', libelle: 'Vie au lycée' },
  { url: '/inscriptions/', libelle: 'Inscriptions' },
  { url: '/recrutement/', libelle: 'Recrutement' },
  { url: '/personnel/', libelle: 'Personnel' },
  { url: '/contact/', libelle: 'Contactez-nous', style: 'nav__contact' },
  { url: '/admin/', libelle: 'Admin', style: 'nav__admin' },
];
