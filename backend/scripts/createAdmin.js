
require("dotenv").config();

const db = require("../config/db");
const bcrypt = require("bcryptjs");

async function createAdmin() {
    try {
        const nama = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const noHp = process.env.ADMIN_PHONE;
        const password = process.env.ADMIN_PASSWORD;

        if (!nama || !email || !noHp || !password) {
            throw new Error(
                "Lengkapi ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, dan ADMIN_PASSWORD di .env"
            );
        }

        if (password.length < 12) {
            throw new Error(
                "Password admin minimal 12 karakter."
            );
        }

        const [existing] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            console.log("Admin dengan email tersebut sudah ada.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await db.query(
            `INSERT INTO users
            (nama_lengkap, email, no_hp, password, role)
            VALUES (?, ?, ?, ?, 'admin')`,
            [nama, email, noHp, hashedPassword]
        );

        console.log("Akun admin berhasil dibuat!");

    } catch (error) {
        console.error("Gagal membuat admin:", error.message);

    } finally {
        await db.end();
    }
}

createAdmin();
