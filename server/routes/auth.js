const express = require("express");
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const router  = express.Router();
const { verifyRefreshToken } = require("../middleware/auth");

const users = [
  {
    id: 1,
    username: "admin",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.",
    role: "admin",
    email: "admin@genesis.gallery",
  },
];

const validRefreshTokens = new Set();

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username },
    process.env.REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_EXPIRES_IN || "7d" }
  );
}

router.post("/register", async (req, res) => {
  const { username, password, email } = req.body;

  if (!username || !password || !email) {
    return res.status(400).json({ error: "Tous les champs sont obligatoires." });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Mot de passe trop court (8 caractères min)." });
  }
  if (!email.includes("@")) {
    return res.status(400).json({ error: "Email invalide." });
  }

  const exists = users.find(u => u.username === username || u.email === email);
  if (exists) {
    return res.status(409).json({ error: "Nom d'utilisateur ou email déjà utilisé." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: users.length + 1, username, password: hashedPassword, role: "visitor", email };
  users.push(newUser);

  res.status(201).json({
    success: true,
    message: "Compte créé avec succès.",
    user: { id: newUser.id, username: newUser.username, role: newUser.role },
  });
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username et mot de passe requis." });
  }

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(401).json({ error: "Identifiants incorrects." });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: "Identifiants incorrects." });
  }

  const accessToken  = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  validRefreshTokens.add(refreshToken);

  res.json({
    success: true,
    message: `Bienvenue ${user.username} !`,
    accessToken,
    refreshToken,
    user: { id: user.id, username: user.username, role: user.role },
  });
});

router.post("/refresh", verifyRefreshToken, (req, res) => {
  const { refreshToken } = req.body;

  if (!validRefreshTokens.has(refreshToken)) {
    return res.status(403).json({ error: "Refresh token non reconnu." });
  }

  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(403).json({ error: "Utilisateur introuvable." });

  res.json({ success: true, accessToken: generateAccessToken(user) });
});

router.post("/logout", (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) validRefreshTokens.delete(refreshToken);
  res.json({ success: true, message: "Déconnecté avec succès." });
});

module.exports = router;