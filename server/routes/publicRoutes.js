import express from 'express';
import { getDb } from '../store/db.js';

const router = express.Router();

// GET /api/public/localities — active Patna localities managed by Super Admin
router.get('/localities', (_req, res) => {
  const db = getDb();
  const active = db.localities.filter((loc) => loc.active !== false);
  return res.json({ localities: active });
});

// GET /api/public/site-config — safe public website content & settings
router.get('/site-config', (_req, res) => {
  const db = getDb();
  return res.json({
    content: db.siteContent,
    settings: {
      websiteName: db.siteSettings.websiteName,
      logoUrl: db.siteSettings.logoUrl,
      brandNavy: db.siteSettings.brandNavy,
      brandTeal: db.siteSettings.brandTeal,
      contactEmail: db.siteSettings.contactEmail,
      supportPhone: db.siteSettings.supportPhone,
      defaultCity: db.siteSettings.defaultCity,
      defaultState: db.siteSettings.defaultState,
      defaultCountry: db.siteSettings.defaultCountry,
      defaultLanguage: db.siteSettings.defaultLanguage,
      maintenanceMode: db.siteSettings.maintenanceMode,
      isFreePlatform: true,
    },
  });
});

export default router;
