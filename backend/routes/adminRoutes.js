
const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");
const userController = require("../controllers/userController");
const applicationController = require("../controllers/applicationController");

const {
    verifyToken,
    adminOnly
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

// Semua route di bawah hanya bisa diakses admin
router.use(verifyToken, adminOnly);

// Dashboard
router.get(
    "/dashboard",
    adminController.getDashboard
);

// Data pengajuan
router.get(
    "/applications",
    adminController.getAllApplications
);

// Detail pengajuan
router.get(
    "/applications/:id",
    adminController.getApplicationDetail
);

// Mengubah status
router.put(
    "/applications/:id/status",
    adminController.updateApplicationStatus
);

// Mengatur jadwal KTP
router.post(
    "/applications/:id/appointment",
    adminController.setAppointment
);

// Upload dokumen hasil
router.post(
    "/applications/:id/result",
    upload.single("dokumen_hasil"),
    adminController.uploadResult
);

// Mengunduh dokumen
router.get(
    "/files/:id/download",
    applicationController.downloadFile
);

// Data masyarakat
router.get(
    "/users",
    userController.getAllUsers
);

// Detail masyarakat
router.get(
    "/users/:id",
    userController.getUserDetail
);

// Mengubah status akun masyarakat
router.put(
    "/users/:id/status",
    userController.updateUserStatus
);

module.exports = router;
