
const express = require("express");
const router = express.Router();

const applicationController = require("../controllers/applicationController");

const {
    verifyToken,
    userOnly
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

// Semua route hanya untuk masyarakat yang login
router.use(verifyToken, userOnly);

// Mengirim pengajuan dan dokumen
router.post(
    "/",
    upload.array("dokumen", 10),
    applicationController.createApplication
);

// Melihat seluruh pengajuan milik sendiri
router.get(
    "/",
    applicationController.getMyApplications
);

// Upload ulang dokumen perbaikan
router.post(
    "/:id/repair",
    upload.array("dokumen", 10),
    applicationController.reuploadDocuments
);

// Melihat detail pengajuan
router.get(
    "/:id",
    applicationController.getMyApplicationDetail
);

// Mengunduh dokumen
router.get(
    "/files/:id/download",
    applicationController.downloadFile
);

module.exports = router;
