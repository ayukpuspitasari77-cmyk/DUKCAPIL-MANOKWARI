
const db = require("../config/db");

// Mengambil semua jenis layanan
exports.getServices = async (req, res) => {
    try {
        const [services] = await db.query(
            `SELECT id, nama_layanan, deskripsi
             FROM services
             WHERE aktif = TRUE
             ORDER BY id ASC`
        );

        res.json({
            success: true,
            data: services
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil jenis layanan."
        });
    }
};

// Mengambil detail layanan berdasarkan ID
exports.getServiceById = async (req, res) => {
    try {
        const { id } = req.params;

        const [services] = await db.query(
            `SELECT * FROM services
             WHERE id = ? AND aktif = TRUE`,
            [id]
        );

        if (services.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Jenis layanan tidak ditemukan."
            });
        }

        res.json({
            success: true,
            data: services[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil detail layanan."
        });
    }
};
