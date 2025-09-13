const express = require("express");
const { getHealth, postHealth } = require("../controllers/health.controllers.js");
const authMiddleware = require("../utils/auth.middleware.js");

const router = express.Router();

router.get("/:date", authMiddleware, getHealth);
router.get("/:id/:date", authMiddleware, getHealth);
router.post("/", postHealth);

module.exports = router;
