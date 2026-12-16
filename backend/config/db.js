
const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Menguji koneksi database
async function testConnection() {
    try {
        const connection = await db.getConnection();

        console.log("MySQL berhasil terhubung!");

        connection.release();
    } catch (error) {
        console.error("Koneksi MySQL gagal:", error.message);
    }
}

module.exports = db;
module.exports.testConnection = testConnection;


