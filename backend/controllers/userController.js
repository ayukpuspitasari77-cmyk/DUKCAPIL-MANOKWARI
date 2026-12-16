
const db = require("../config/db");

// MELIHAT SEMUA PENGGUNA
exports.getAllUsers = async (req, res) => {
    try {
        const { search } = req.query;

        let query = `
            SELECT
                id,
                nama_lengkap,
                email,
                no_hp,
                status_akun,
                created_at
            FROM users
            WHERE role = 'user'
        `;

        const params = [];

        if (search) {
            query += ` AND (
                nama_lengkap LIKE ?
                OR email LIKE ?
                OR no_hp LIKE ?
            )`;

            const keyword = `%${search}%`;

            params.push(keyword, keyword, keyword);
        }

        query += " ORDER BY created_at DESC";

        const [users] = await db.query(query, params);

        res.json({
            success: true,
            total: users.length,
            data: users
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil data pengguna."
        });
    }
};

// MELIHAT DETAIL PENGGUNA
exports.getUserDetail = async (req, res) => {
    try {
        const { id } = req.params;

        const [users] = await db.query(
            `SELECT id, nama_lengkap, email, no_hp,
                    status_akun, created_at
             FROM users
             WHERE id = ? AND role = 'user'`,
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Pengguna tidak ditemukan."
            });
        }

        const [summary] = await db.query(
            `SELECT
                COUNT(*) AS total_pengajuan,
                SUM(status = 'Sedang Diproses') AS sedang_diproses,
                SUM(status = 'Selesai') AS selesai
             FROM applications
             WHERE user_id = ?`,
            [id]
        );

        res.json({
            success: true,
            data: {
                ...users[0],
                statistik: summary[0]
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil detail pengguna."
        });
    }
};

// MENGUBAH STATUS AKUN
exports.updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status_akun } = req.body;

        if (!["aktif", "nonaktif"].includes(status_akun)) {
            return res.status(400).json({
                success: false,
                message: "Status akun tidak valid."
            });
        }

        const [result] = await db.query(
            `UPDATE users
             SET status_akun = ?
             WHERE id = ? AND role = 'user'`,
            [status_akun, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Pengguna tidak ditemukan."
            });
        }

        res.json({
            success: true,
            message: `Akun berhasil diubah menjadi ${status_akun}.`
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengubah status akun."
        });
    }
};
