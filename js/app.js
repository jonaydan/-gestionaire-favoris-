// Sélection des éléments du DOM
const formFavori = document.querySelector('#favoriForm');
const inputTitre = document.querySelector('#titre');
const inputUrl = document.querySelector('#url');
const selectCategorie = document.querySelector('#categorie');
const filtreCategorie = document.querySelector('#filtreCategorie');
const listeFavoris = document.querySelector('#listeFavoris');

// Tableau pour stocker les favoris
let favoris = [];

/**
 * Échappe le HTML pour éviter l'injection depuis un titre ou une URL saisis.
 * @param {string} valeur
 * @returns {string}
 */
function echapper(valeur) {
  return String(valeur)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Charger les favoris depuis le localStorage
function chargerFavoris() {
  const favorisString = localStorage.getItem('favoris');
  try {
    favoris = favorisString !== null ? JSON.parse(favorisString) : [];
  } catch (error) {
    // Données corrompues dans le localStorage : on repart d'une liste vide
    console.error('Favoris illisibles dans le localStorage :', error);
    favoris = [];
  }
  afficherFavoris();
}

// Sauvegarder les favoris dans le localStorage
function sauvegarderFavoris() {
  localStorage.setItem('favoris', JSON.stringify(favoris));
}

// Afficher les favoris (filtrés par catégorie si nécessaire)
function afficherFavoris() {
  const categorieSelectionnee = filtreCategorie.value;
  listeFavoris.innerHTML = '';

  favoris
    .filter(favori => categorieSelectionnee === 'toutes' || favori.categorie === categorieSelectionnee)
    .forEach((favori) => {
      const favoriElement = document.createElement('div');
      favoriElement.className = 'favori';
      favoriElement.innerHTML = `
        <a href="${echapper(favori.url)}" target="_blank" rel="noopener noreferrer">${echapper(favori.titre)}</a>
        <p><small>Catégorie: ${echapper(favori.categorie)}</small></p>
        <div class="actions">
          <button class="supprimer" data-id="${favori.id}">Supprimer</button>
        </div>
      `;
      listeFavoris.appendChild(favoriElement);
    });

  // Écouter les clics sur les boutons "Supprimer"
  listeFavoris.querySelectorAll('.supprimer').forEach(bouton => {
    bouton.addEventListener('click', (e) => {
      // On supprime par identifiant, pas par position dans la liste filtrée
      const id = e.target.getAttribute('data-id');
      supprimerFavori(id);
    });
  });
}

// Ajouter un favori
function ajouterFavori(titre, url, categorie) {
  // Vérifier si l'URL est valide
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    alert('Veuillez entrer une URL valide (ex: https://exemple.com)');
    return;
  }

  // Vérifier si le favori existe déjà
  const favoriExistant = favoris.find(favori => favori.url === url);
  if (favoriExistant) {
    alert('Ce favori existe déjà !');
    return;
  }

  // Ajouter le favori (identifiant unique pour la suppression)
  favoris.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    titre: titre,
    url: url,
    categorie: categorie,
    dateAjout: new Date().toISOString()
  });

  sauvegarderFavoris();
  afficherFavoris();
}

// Supprimer un favori par son identifiant
function supprimerFavori(id) {
  const index = favoris.findIndex(favori => favori.id === id);
  if (index === -1) {
    return;
  }
  favoris.splice(index, 1);
  sauvegarderFavoris();
  afficherFavoris();
}

// Écouter la soumission du formulaire
formFavori.addEventListener('submit', (e) => {
  e.preventDefault();
  const titre = inputTitre.value.trim();
  const url = inputUrl.value.trim();
  const categorie = selectCategorie.value;

  if (titre !== '' && url !== '') {
    ajouterFavori(titre, url, categorie);
    formFavori.reset(); // Réinitialiser le formulaire
  }
});

// Écouter les changements de filtre
filtreCategorie.addEventListener('change', afficherFavoris);

// Initialiser l'application
window.addEventListener('DOMContentLoaded', chargerFavoris);
