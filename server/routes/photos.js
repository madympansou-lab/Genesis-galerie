const express  = require("express");
const router   = express.Router();
const path     = require("path");
const db       = require("../data");
const { verifyToken, verifyRole }        = require("../middleware/auth");
const { downloadLimiter, validateParams } = require("../middleware/security");

router.use(verifyToken);

router.get("/", (req, res) => {
  res.json({ success: true, count: db.getAll().length, data: db.getAll() });
});

router.get("/featured", (req, res) => {
  res.json({ success: true, data: db.getFeatured() });
});

router.get("/search", (req, res) => {
  const term = req.query.q || "";
  if (!term.trim()) {
    return res.status(400).json({ error: "Terme manquant." });
  }
  res.json({ success: true, data: db.search(term) });
});

router.get("/cat/:cat", validateParams, (req, res) => {
  res.json({ success: true, data: db.getByCategory(req.params.cat) });
});

router.get("/download/:id", downloadLimiter, validateParams, (req, res) => {
  const photo = db.getById(req.params.id);
  if (!photo) return res.status(404).json({ error: "Photo introuvable." });
  const filePath = path.join(__dirname, "../../client", photo.url);
  res.download(filePath, `${photo.title}.jpg`);
});

router.get("/:id", validateParams, (req, res) => {
  const photo = db.getById(req.params.id);
  if (!photo) return res.status(404).json({ error: "Photo introuvable." });
  res.json({ success: true, data: photo });
});

router.delete("/:id", verifyRole("admin"), validateParams, (req, res) => {
  res.json({ success: true, message: `Photo ${req.params.id} supprimée.` });
});

module.exports = router;