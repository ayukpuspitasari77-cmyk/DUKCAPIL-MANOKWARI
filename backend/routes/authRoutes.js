
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

const {
    verifyToken
} = require("../middleware/authMiddleware");

// Registrasi masyarakat
router.post("/register", authController.register);

// Login masyarakat dan admin melalui satu halaman
router.post("/login", authController.login);

// Profil
router.get("/profile", verifyToken, authController.getProfile);

// Update profil
router.put("/profile", verifyToken, authController.updateProfile);

module.exports = router;
