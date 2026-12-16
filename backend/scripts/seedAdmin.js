
require("dotenv").config();

const db = require("../config/db");
const bcrypt = require("bcryptjs");

async function seedAdmin() {
  try {
    const nama = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const noHp = process.env.ADMIN_PHONE;
    const password = process.env.ADMIN_PASSWORD;

    if (!nama || !email || !noHp || !password) {
      throw new Error("Konfigurasi ADMIN di .env belum lengkap.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [users] = await db.query(
      "SELECT id FROM users WHERE email = ? AND role = 'admin'",
      [email]
    );

    if (users.length > 0) {
      await db.query(
        `UPDATE users
         SET nama_lengkap = ?,
             no_hp = ?,
             password = ?,
             status_akun = 'aktif'
         WHERE id = ?`,
        [nama, noHp, hashedPassword, users[0].id]
      );

      console.log("Akun admin berhasil diperbarui.");
    } else {
      await db.query(
        `INSERT INTO users
         (nama_lengkap, email, no_hp, password, role, status_akun)
         VALUES (?, ?, ?, ?, 'admin', 'aktif')`,
        [nama, email, noHp, hashedPassword]
      );

      console.log("Akun admin berhasil dibuat.");
    }

  } catch (error) {
    console.error("Gagal membuat akun admin:", error.message);
  } finally {
    await db.end();
  }
}

seedAdmin();
