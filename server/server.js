require("dotenv").config();

const express      = require("express");
const helmet       = require("helmet");
const cors         = require("cors");
const morgan       = require("morgan");
const cookieParser = require("cookie-parser");
const path         = require("path");

const { globalLimiter, securityLogger } = require("./middleware/security");
const authRoutes   = require("./routes/auth");
const photosRoutes = require("./routes/photos");

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  ["'self'"],
      styleSrc:   ["'self'", "https://fonts.googleapis.com"],
      fontSrc:    ["'self'", "https://fonts.gstatic.com"],
      imgSrc:     ["'self'", "data:", "blob:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin:         process.env.ALLOWED_ORIGIN || "http://127.0.0.1:5500",
  methods:        ["GET", "POST", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials:    true,
}));

app.use(globalLimiter);
app.use(morgan("dev"));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(securityLogger);

app.use("/images", express.static(
  path.join(__dirname, "../client/images"),
  { maxAge: "1d" }
));

app.use("/api/auth",   authRoutes);
app.use("/api/photos", photosRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route introuvable.", code: 404 });
});

app.use((err, req, res, next) => {
  console.error("Erreur :", err.message);
  res.status(500).json({ error: "Erreur serveur.", code: 500 });
});

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║  Genesis Galerie — Serveur sécurisé  ║
  ║  http://localhost:${PORT}               ║
  ║  JWT + Bcrypt + Helmet actifs        ║
  ╚══════════════════════════════════════╝
  `);
});