const express = require("express");
const { myInfo, updateProfile } = require("../controllers/user.controllers.js");
const authMiddleware = require("../utils/auth.middleware.js");

const router = express.Router();

router.get("/myInfo", authMiddleware, myInfo);
router.put("/updateProfile", authMiddleware, updateProfile);

module.exports = router;
