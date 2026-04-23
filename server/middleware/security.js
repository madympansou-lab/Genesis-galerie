const rateLimit = require("express-rate-limit");
const { v4: uuidv4 } = require("uuid");

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Trop de requêtes. Réessaie dans 15 minutes.", code: 429 },
});

const downloadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: "Trop de téléchargements. Réessaie dans 1 minute.", code: 429 },
});

const securityLogger = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const requestId = uuidv4().slice(0, 8);
  const suspicious = ["../", "<script", "SELECT ", "DROP ", "UNION ", "eval(", "document."];
  const fullUrl = req.url + JSON.stringify(req.body || {});
  const isSuspicious = suspicious.some(s => fullUrl.toLowerCase().includes(s.toLowerCase()));

  if (isSuspicious) {
    console.warn(`⛔ [${requestId}] TENTATIVE SUSPECTE — IP: ${ip} — URL: ${req.url}`);
    return res.status(403).json({ error: "Requête bloquée.", code: 403 });
  }

  console.log(`✅ [${requestId}] ${req.method} ${req.url} — IP: ${ip}`);
  req.requestId = requestId;
  next();
};

const validateParams = (req, res, next) => {
  const { id, cat } = req.params;
  if (id && (isNaN(id) || !Number.isInteger(Number(id)))) {
    return res.status(400).json({ error: "Paramètre invalide.", code: 400 });
  }
  if (cat && !/^[a-zA-ZÀ-ÿ\s]+$/.test(cat)) {
    return res.status(400).json({ error: "Catégorie invalide.", code: 400 });
  }
  next();
};

module.exports = { globalLimiter, downloadLimiter, securityLogger, validateParams };