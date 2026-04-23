const photos = [
  { id:1, title:"Brume matinale",    cat:"Nature",       featured:true,  url:"images/photo1.jpg", thumb:"images/photo1.jpg" },
  { id:2, title:"Géométrie urbaine", cat:"Architecture", featured:true,  url:"images/photo2.jpg", thumb:"images/photo2.jpg" },
  { id:3, title:"Portrait doux",     cat:"Portrait",     featured:false, url:"images/photo3.jpg", thumb:"images/photo3.jpg" },
];

const categories = ["Nature","Architecture","Portrait","Urbain","Voyage","Abstrait"];
const site = { name:"Genesis Galerie", email:"contact@genesis.gallery" };

function getAll()          { return photos; }
function getById(id)       { return photos.find(p => p.id === Number(id)) || null; }
function getByCategory(cat){ return photos.filter(p => p.cat.toLowerCase() === cat.toLowerCase()); }
function getFeatured()     { return photos.filter(p => p.featured); }
function search(term)      { const t = term.toLowerCase(); return photos.filter(p => p.title.toLowerCase().includes(t) || p.cat.toLowerCase().includes(t)); }

module.exports = { getAll, getById, getByCategory, getFeatured, search, categories, site };