
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Membuat token login
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            nama_lengkap: user.nama_lengkap,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"
        }
    );
};

// REGISTRASI MASYARAKAT
exports.register = async (req, res) => {
    try {
        const {
            nama_lengkap,
            email,
            no_hp,
            password
        } = req.body;

        if (!nama_lengkap || !email || !no_hp || !password) {
            return res.status(400).json({
                success: false,
                message: "Semua data wajib diisi."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password minimal 8 karakter."
            });
        }

        const [existing] = await db.query(
            `SELECT id FROM users
             WHERE nama_lengkap = ? OR email = ?`,
            [nama_lengkap.trim(), email.trim()]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Nama lengkap atau email sudah digunakan."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const [result] = await db.query(
            `INSERT INTO users
            (nama_lengkap, email, no_hp, password, role)
            VALUES (?, ?, ?, ?, 'user')`,
            [
                nama_lengkap.trim(),
                email.trim().toLowerCase(),
                no_hp.trim(),
                hashedPassword
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Registrasi berhasil. Silakan login.",
            userId: result.insertId
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan saat registrasi."
        });
    }
};


 // LOGIN MASYARAKAT DAN ADMIN DALAM SATU ENDPOINT
exports.login = async (req, res) => {
    try {
        const { nama_lengkap, password } = req.body;

        if (!nama_lengkap || !password) {
            return res.status(400).json({
                success: false,
                message: "Nama lengkap dan password wajib diisi."
            });
        }

        // Mencari akun berdasarkan nama lengkap
        const [users] = await db.query(
            `SELECT * FROM users
             WHERE nama_lengkap = ?`,
            [nama_lengkap.trim()]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Nama lengkap atau password salah."
            });
        }

        const user = users[0];

        // Memeriksa status akun
        if (user.status_akun !== "aktif") {
            return res.status(403).json({
                success: false,
                message: "Akun Anda sedang dinonaktifkan."
            });
        }

        // Memeriksa password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Nama lengkap atau password salah."
            });
        }

        // Membuat token berdasarkan role akun
        const token = generateToken(user);

        return res.json({
            success: true,
            message: "Login berhasil.",
            token,

            user: {
                id: user.id,
                nama_lengkap: user.nama_lengkap,
                email: user.email,
                no_hp: user.no_hp,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan saat login."
        });
    }
};


// MENGAMBIL DATA AKUN YANG SEDANG LOGIN
exports.getProfile = async (req, res) => {
    try {
        const [users] = await db.query(
            `SELECT id, nama_lengkap, email, no_hp, role, created_at
             FROM users WHERE id = ?`,
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Pengguna tidak ditemukan."
            });
        }

        res.json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil profil."
        });
    }
};

// MENGUBAH PROFIL
exports.updateProfile = async (req, res) => {
    try {
        const {
            nama_lengkap,
            email,
            no_hp
        } = req.body;

        if (!nama_lengkap || !email || !no_hp) {
            return res.status(400).json({
                success: false,
                message: "Nama, email, dan nomor HP wajib diisi."
            });
        }

        const [existing] = await db.query(
            `SELECT id FROM users
             WHERE (nama_lengkap = ? OR email = ?)
             AND id != ?`,
            [
                nama_lengkap.trim(),
                email.trim().toLowerCase(),
                req.user.id
            ]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Nama lengkap atau email sudah digunakan."
            });
        }

        await db.query(
            `UPDATE users
             SET nama_lengkap = ?, email = ?, no_hp = ?
             WHERE id = ?`,
            [
                nama_lengkap.trim(),
                email.trim().toLowerCase(),
                no_hp.trim(),
                req.user.id
            ]
        );

        res.json({
            success: true,
            message: "Profil berhasil diperbarui."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal memperbarui profil."
        });
    }
};
