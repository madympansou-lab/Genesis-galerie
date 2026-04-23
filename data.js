// ============================================================
//  BASE DE DONNÉES — toutes tes photos sont ici
//  Pour ajouter une photo : copie un objet {} et modifie-le
// ============================================================

const DB = {

  // ── Infos du site ──────────────────────────────────────
  site: {
    name:        "Lumière",
    tagline:     "Galerie photographique — 2024",
    description: "Une collection soigneusement sélectionnée de photographies d'art.",
    email:       "contact@lumiere.gallery",
    instagram:   "@lumiere.gallery",
    location:    "Paris, France",
  },

  // ── Statistiques (page À propos) ──────────────────────
  stats: [
    { value: "240+", label: "Photos" },
    { value: "12",   label: "Catégories" },
    { value: "∞",    label: "Téléchargements" },
  ],

  // ── Catégories disponibles ────────────────────────────
  categories: ["Nature", "Architecture", "Portrait", "Urbain", "Voyage", "Abstrait"],

  // ── Photos ────────────────────────────────────────────
  // Chaque photo a :
  //   id       → identifiant unique (number)
  //   title    → nom affiché
  //   cat      → doit correspondre à une valeur de categories[]
  //   featured → true = apparaît sur la page d'accueil
  //   url      → image haute résolution (pour téléchargement)
  //   thumb    → image compressée (pour affichage rapide)
  photos: [
    {
      id: 1,
      title:    "Brume matinale",
      cat:      "Nature",
      featured: true,
      url:      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=500&q=75",
    },
    {
      id: 2,
      title:    "Géométrie urbaine",
      cat:      "Architecture",
      featured: true,
      url:      "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=500&q=75",
    },
    {
      id: 3,
      title:    "Portrait doux",
      cat:      "Portrait",
      featured: false,
      url:      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=500&q=75",
    },
    {
      id: 4,
      title:    "Nuit de ville",
      cat:      "Urbain",
      featured: true,
      url:      "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=500&q=75",
    },
    {
      id: 5,
      title:    "Forêt dense",
      cat:      "Nature",
      featured: false,
      url:      "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1448375240586-882707db888b?w=500&q=75",
    },
    {
      id: 6,
      title:    "Couloir de lumière",
      cat:      "Architecture",
      featured: false,
      url:      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=75",
    },
    {
      id: 7,
      title:    "Horizon océan",
      cat:      "Nature",
      featured: true,
      url:      "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=500&q=75",
    },
    {
      id: 8,
      title:    "Rue étroite",
      cat:      "Urbain",
      featured: false,
      url:      "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=500&q=75",
    },
    {
      id: 9,
      title:    "Fleur sauvage",
      cat:      "Nature",
      featured: false,
      url:      "https://images.unsplash.com/photo-1490750967868-88df5691cc17?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1490750967868-88df5691cc17?w=500&q=75",
    },
    {
      id: 10,
      title:    "Regard intense",
      cat:      "Portrait",
      featured: false,
      url:      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&q=75",
    },
    {
      id: 11,
      title:    "Arche de pierre",
      cat:      "Architecture",
      featured: false,
      url:      "https://images.unsplash.com/photo-1548013146-72479768bada?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1548013146-72479768bada?w=500&q=75",
    },
    {
      id: 12,
      title:    "Marché nocturne",
      cat:      "Urbain",
      featured: false,
      url:      "https://images.unsplash.com/photo-1533777419517-3c4d7b40b9b1?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1533777419517-3c4d7b40b9b1?w=500&q=75",
    },
    {
      id: 13,
      title:    "Temples d'Asie",
      cat:      "Voyage",
      featured: false,
      url:      "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=500&q=75",
    },
    {
      id: 14,
      title:    "Désert de sel",
      cat:      "Voyage",
      featured: false,
      url:      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=500&q=75",
    },
    {
      id: 15,
      title:    "Lignes abstraites",
      cat:      "Abstrait",
      featured: false,
      url:      "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=500&q=75",
    },
    {
      id: 16,
      title:    "Couleurs fondues",
      cat:      "Abstrait",
      featured: false,
      url:      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=1600&q=90",
      thumb:    "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=500&q=75",
    },
  ],
};