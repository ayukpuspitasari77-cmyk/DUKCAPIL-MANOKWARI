
const express = require("express");
const router = express.Router();

const serviceController = require("../controllers/serviceController");

const {
    verifyToken
} = require("../middleware/authMiddleware");

router.get("/", verifyToken, serviceController.getServices);

router.get("/:id", verifyToken, serviceController.getServiceById);

module.exports = router;
