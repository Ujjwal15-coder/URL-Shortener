const express = require("express");
const URL = require("../models/url");
const { handleGenerateNewShortUrl } = require("../controllers/url");
const router = express.Router();

router.post("/", async (req, res) => {
  const body = req.body;
  if (!body.url) return res.status(400).json({ error: "URL is required" });
  const shortId = await handleGenerateNewShortUrl(req, res);
  return res.json({ id: shortId });
});

module.exports = router;
