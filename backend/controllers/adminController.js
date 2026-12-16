const db = require("../config/db");

// DASHBOARD STATISTIK ADMIN
exports.getDashboard = async (req, res) => {
    try {
        const [statistics] = await db.query(`
            SELECT
                (SELECT COUNT(*)
                 FROM users
                 WHERE role = 'user') AS total_user,

                (SELECT COUNT(*)
                 FROM applications) AS total_pengajuan,

                (SELECT COUNT(*)
                 FROM applications
                 WHERE status = 'Menunggu Verifikasi')
                 AS pengajuan_baru,

                (SELECT COUNT(*)
                 FROM applications
                 WHERE status = 'Sedang Diproses')
                 AS sedang_diproses,

                (SELECT COUNT(*)
                 FROM applications
                 WHERE status = 'Selesai')
                 AS pengajuan_selesai,

                (SELECT COUNT(*)
                 FROM applications
                 WHERE status = 'Perlu Perbaikan')
                 AS perlu_perbaikan,

                (SELECT COUNT(*)
                 FROM applications
                 WHERE status = 'Disetujui')
                 AS disetujui,

                (SELECT COUNT(*)
                 FROM applications
                 WHERE status = 'Ditolak')
                 AS ditolak
        `);

        res.json({
            success: true,
            data: statistics[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil statistik dashboard."
        });
    }
};

// MELIHAT SEMUA PENGAJUAN
exports.getAllApplications = async (req, res) => {
    try {
        const { status, search } = req.query;

        let query = `
            SELECT
                a.id,
                a.kode_pengajuan,
                a.status,
                a.created_at,
                u.nama_lengkap,
                u.email,
                u.no_hp,
                s.nama_layanan
            FROM applications a
            JOIN users u ON a.user_id = u.id
            JOIN services s ON a.service_id = s.id
            WHERE 1=1
        `;

        const params = [];

        if (status) {
            query += " AND a.status = ?";
            params.push(status);
        }

        if (search) {
            query += ` AND (
                a.kode_pengajuan LIKE ?
                OR u.nama_lengkap LIKE ?
                OR s.nama_layanan LIKE ?
            )`;

            const keyword = `%${search}%`;

            params.push(keyword, keyword, keyword);
        }

        query += " ORDER BY a.created_at DESC";

        const [applications] = await db.query(query, params);

        res.json({
            success: true,
            total: applications.length,
            data: applications
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil data pengajuan."
        });
    }
};

// MELIHAT DETAIL PENGAJUAN
exports.getApplicationDetail = async (req, res) => {
    try {
        const { id } = req.params;

        const [applications] = await db.query(
            `SELECT
                a.*,
                u.nama_lengkap,
                u.email,
                u.no_hp,
                s.nama_layanan
             FROM applications a
             JOIN users u ON a.user_id = u.id
             JOIN services s ON a.service_id = s.id
             WHERE a.id = ?`,
            [id]
        );

        if (applications.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Pengajuan tidak ditemukan."
            });
        }

        const [files] = await db.query(
            `SELECT id, nama_dokumen, jenis, created_at
             FROM application_files
             WHERE application_id = ?`,
            [id]
        );

        const [history] = await db.query(
            `SELECT
                h.status,
                h.keterangan,
                h.created_at,
                u.nama_lengkap AS petugas
             FROM status_history h
             LEFT JOIN users u ON h.changed_by = u.id
             WHERE h.application_id = ?
             ORDER BY h.created_at ASC, h.id ASC`,
            [id]
        );

        const [appointments] = await db.query(
            `SELECT *
             FROM appointments
             WHERE application_id = ?`,
            [id]
        );

        res.json({
            success: true,
            data: {
                ...applications[0],
                dokumen: files,
                riwayat_status: history,
                jadwal_perekaman: appointments[0] || null
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil detail pengajuan."
        });
    }
};

// DAFTAR STATUS YANG DIIZINKAN
const ALLOWED_STATUSES = [
    "Menunggu Verifikasi",
    "Sedang Diproses",
    "Perlu Perbaikan",
    "Disetujui",
    "Selesai",
    "Ditolak"
];

// MENGUBAH STATUS PENGAJUAN
exports.updateApplicationStatus = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { id } = req.params;

        const {
            status,
            keterangan
        } = req.body;

        if (!ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status pengajuan tidak valid."
            });
        }

        if (
            ["Perlu Perbaikan", "Ditolak"].includes(status) &&
            !keterangan?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Alasan atau keterangan wajib diisi."
            });
        }

        await connection.beginTransaction();

        const [applications] = await connection.query(
            `SELECT id, status
             FROM applications
             WHERE id = ?
             FOR UPDATE`,
            [id]
        );

        if (applications.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Pengajuan tidak ditemukan."
            });
        }

        const application = applications[0];

        if (application.status === "Selesai") {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Pengajuan yang sudah selesai tidak dapat diubah."
            });
        }

        const [serviceRows] = await connection.query(
            `SELECT s.nama_layanan
             FROM applications a
             JOIN services s ON a.service_id = s.id
             WHERE a.id = ?`,
            [id]
        );

        // Pengajuan KTP harus memiliki jadwal
        // sebelum dapat masuk status Disetujui.
        if (
            status === "Disetujui" &&
            serviceRows[0].nama_layanan === "Pembuatan KTP-el"
        ) {
            const [appointments] = await connection.query(
                `SELECT id FROM appointments
                 WHERE application_id = ?`,
                [id]
            );

            if (appointments.length === 0) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "Atur jadwal perekaman KTP terlebih dahulu."
                });
            }
        }

        await connection.query(
            `UPDATE applications
             SET status = ?,
                 catatan_admin = ?,
                 alasan_penolakan = ?
             WHERE id = ?`,
            [
                status,
                keterangan || null,
                status === "Ditolak" ? keterangan : null,
                id
            ]
        );

        await connection.query(
            `INSERT INTO status_history
             (application_id, status, keterangan, changed_by)
             VALUES (?, ?, ?, ?)`,
            [
                id,
                status,
                keterangan || `Status diubah menjadi ${status}.`,
                req.user.id
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Status pengajuan berhasil diperbarui.",
            data: {
                id,
                status
            }
        });

    } catch (error) {
        await connection.rollback();

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal memperbarui status pengajuan."
        });

    } finally {
        connection.release();
    }
};


const isValidDate = (value) =>
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;

const isValidTime = (value) =>
    typeof value === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value);

// MEMBUAT ATAU MENGUBAH JADWAL PEREKAMAN
exports.setAppointment = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { id } = req.params;

        const {
            tanggal,
            waktu,
            lokasi,
            catatan
        } = req.body;

        if (
            !tanggal ||
            !waktu ||
            !lokasi?.trim() ||
            !isValidDate(tanggal) ||
            !isValidTime(waktu)
        ) {
            return res.status(400).json({
                success: false,
                message: "Tanggal, waktu, dan lokasi harus diisi dengan benar."
            });
        }

        await connection.beginTransaction();

        const [applications] = await connection.query(
            `SELECT a.id, a.status, s.nama_layanan
             FROM applications a
             JOIN services s ON a.service_id = s.id
             WHERE a.id = ?
             FOR UPDATE`,
            [id]
        );

        if (
            applications.length === 0 ||
            applications[0].nama_layanan !== "Pembuatan KTP-el"
        ) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Pengajuan KTP tidak ditemukan."
            });
        }

        if (
            ["Selesai", "Ditolak"].includes(applications[0].status)
        ) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Jadwal tidak dapat diubah untuk pengajuan ini."
            });
        }

        await connection.query(
            `INSERT INTO appointments
             (application_id, tanggal, waktu, lokasi, catatan)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                tanggal = VALUES(tanggal),
                waktu = VALUES(waktu),
                lokasi = VALUES(lokasi),
                catatan = VALUES(catatan)`,
            [
                id,
                tanggal,
                waktu,
                lokasi.trim(),
                catatan || null
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Jadwal perekaman berhasil disimpan."
        });

    } catch (error) {
        await connection.rollback();

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal menyimpan jadwal perekaman."
        });

    } finally {
        connection.release();
    }
};


const cloudinary = require("../config/cloudinary");

// UPLOAD DOKUMEN HASIL
exports.uploadResult = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { id } = req.params;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Pilih dokumen hasil terlebih dahulu."
            });
        }

        await connection.beginTransaction();

        const [applications] = await connection.query(
            `SELECT id, status
             FROM applications
             WHERE id = ?
             FOR UPDATE`,
            [id]
        );

        if (applications.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Pengajuan tidak ditemukan."
            });
        }

        // Pengajuan yang ditolak tidak boleh menerima dokumen hasil
        if (applications[0].status === "Ditolak") {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Pengajuan yang ditolak tidak dapat menerima dokumen hasil."
            });
        }

       // Periksa apakah dokumen hasil sudah pernah diunggah
       const [existingResult] = await connection.query(
           `SELECT id FROM application_files
            WHERE application_id = ? AND jenis = 'hasil'`,
           [id]
       );

       if (existingResult.length > 0) {
           await connection.rollback();

           return res.status(400).json({
               success: false,
               message: "Dokumen hasil sudah pernah diunggah."
           });
       }

        await connection.query(
            `INSERT INTO application_files
             (application_id, nama_dokumen, file_url, public_id, jenis)
             VALUES (?, ?, ?, ?, 'hasil')`,
            [
                id,
                req.file.originalname,
                req.file.path,
                req.file.filename
            ]
        );

        await connection.query(
            `UPDATE applications
             SET status = 'Selesai',
                 catatan_admin = 'Dokumen hasil pelayanan telah diterbitkan.'
             WHERE id = ?`,
            [id]
        );

        await connection.query(
            `INSERT INTO status_history
             (application_id, status, keterangan, changed_by)
             VALUES (?, 'Selesai', ?, ?)`,
            [
                id,
                "Dokumen hasil pelayanan telah diunggah dan dapat diunduh.",
                req.user.id
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Dokumen hasil berhasil diunggah. Pengajuan selesai."
        });

    } catch (error) {
        await connection.rollback();

        if (req.file?.filename) {
            try {
                await cloudinary.uploader.destroy(
                    req.file.filename,
                    {
                        resource_type: "raw",
                        type: "authenticated"
                    }
                );
            } catch (deleteError) {
                console.error(deleteError);
            }
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengunggah dokumen hasil."
        });

    } finally {
        connection.release();
    }
};