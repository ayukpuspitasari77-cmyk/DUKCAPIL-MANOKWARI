require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const { testConnection } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Keamanan HTTP
app.use(helmet());

// Konfigurasi CORS
const allowedOrigins = (
    process.env.FRONTEND_URL || "http://localhost:5173"
).split(",").map(origin => origin.trim());

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Origin tidak diizinkan oleh CORS.")
        );
    },
    credentials: true
}));

// Membaca JSON
app.use(express.json({
    limit: "1mb"
}));

// Pembatasan permintaan login
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Terlalu banyak percobaan login. Coba lagi nanti."
    }
});

// Halaman utama API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "API Dukcapil Online berhasil dijalankan."
    });
});

// Pengecekan server
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Server aktif."
    });
});

// ROUTES
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth/admin/login", loginLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/admin", adminRoutes);

// Route tidak ditemukan
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint tidak ditemukan."
    });
});

// Penanganan error upload dan server
app.use((error, req, res, next) => {
    console.error(error);

    if (error instanceof require("multer").MulterError) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.message.includes("Format file harus")) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.message.includes("Origin tidak diizinkan")) {
        return res.status(403).json({
            success: false,
            message: error.message
        });
    }

    res.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server."
    });
});

// Menjalankan server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", async () => {
    console.log(`Server berjalan pada port ${PORT}`);

    await testConnection();
});
