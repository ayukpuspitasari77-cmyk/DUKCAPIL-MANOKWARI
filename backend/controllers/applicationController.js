const db = require("../config/db");
const generateCode = require("../utils/generateCode");
const cloudinary = require("../config/cloudinary");

// MEMBUAT PENGAJUAN BARU
exports.createApplication = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { service_id, data_pemohon } = req.body;
        console.log("SERVICE ID:", req.body.service_id);
        console.log("DATA PEMOHON:", req.body.data_pemohon);
        console.log("FILES:", req.files);

        if (!service_id || !data_pemohon || !req.files?.length) {
            return res.status(400).json({
                success: false,
                message: "Lengkapi formulir dan dokumen persyaratan."
            });
        }

        let formData;

        try {
            formData = JSON.parse(data_pemohon);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Format data formulir tidak valid."
            });
        }

        if (
            !formData ||
            typeof formData !== "object" ||
            Array.isArray(formData)
        ) {
            return res.status(400).json({
                success: false,
                message: "Data pemohon harus berbentuk objek."
            });
        }

        const [services] = await connection.query(
            `SELECT id, nama_layanan
             FROM services
             WHERE id = ? AND aktif = TRUE`,
            [service_id]
        );

        if (services.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Jenis layanan tidak tersedia."
            });
        }

        const serviceName = services[0].nama_layanan;

        if (
            serviceName === "Pembuatan KTP-el" &&
            (!formData.nama || !formData.nik)
        ) {
            return res.status(400).json({
                success: false,
                message: "Data nama dan NIK wajib dilengkapi."
            });
        }

        await connection.beginTransaction();

        const kode_pengajuan = generateCode();

        const [result] = await connection.query(
            `INSERT INTO applications
            (kode_pengajuan, user_id, service_id, data_pemohon)
            VALUES (?, ?, ?, ?)`,
            [
                kode_pengajuan,
                req.user.id,
                service_id,
                JSON.stringify(formData)
            ]
        );

        const applicationId = result.insertId;

        for (const file of req.files) {
            await connection.query(
                `INSERT INTO application_files
                (application_id, nama_dokumen, file_url, public_id, jenis)
                VALUES (?, ?, ?, ?, 'persyaratan')`,
                [
                    applicationId,
                    file.originalname,
                    file.path,
                    file.filename
                ]
            );
        }

        await connection.query(
            `INSERT INTO status_history
            (application_id, status, keterangan, changed_by)
            VALUES (?, ?, ?, ?)`,
            [
                applicationId,
                "Menunggu Verifikasi",
                "Pengajuan berhasil dikirim.",
                req.user.id
            ]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Pengajuan berhasil dikirim.",
            data: {
                id: applicationId,
                kode_pengajuan,
                status: "Menunggu Verifikasi"
            }
        });

    } catch (error) {
        await connection.rollback();

        // Hapus file dari Cloudinary jika transaksi gagal
        if (req.files) {
            for (const file of req.files) {
                if (file.filename) {
                    try {
                        await cloudinary.uploader.destroy(
                            file.filename,
                            {
                                resource_type: "raw",
                                type: "authenticated"
                            }
                        );
                    } catch (deleteError) {
                        console.error("Gagal menghapus file:", deleteError);
                    }
                }
            }
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Pengajuan gagal disimpan."
        });

    } finally {
        connection.release();
    }
};

// MELIHAT SEMUA PENGAJUAN MILIK USER
exports.getMyApplications = async (req, res) => {
    try {
        const [applications] = await db.query(
            `SELECT
                a.id,
                a.kode_pengajuan,
                a.status,
                a.catatan_admin,
                a.alasan_penolakan,
                a.created_at,
                a.updated_at,
                s.nama_layanan
             FROM applications a
             JOIN services s ON a.service_id = s.id
             WHERE a.user_id = ?
             ORDER BY a.created_at DESC`,
            [req.user.id]
        );

        res.json({
            success: true,
            data: applications
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengambil riwayat pengajuan."
        });
    }
};

// MELIHAT DETAIL PENGAJUAN USER
exports.getMyApplicationDetail = async (req, res) => {
    try {
        const { id } = req.params;

        const [applications] = await db.query(
            `SELECT
                a.*,
                s.nama_layanan
             FROM applications a
             JOIN services s ON a.service_id = s.id
             WHERE a.id = ? AND a.user_id = ?`,
            [id, req.user.id]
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
            `SELECT status, keterangan, created_at
             FROM status_history
             WHERE application_id = ?
             ORDER BY created_at ASC, id ASC`,
            [id]
        );

        const [appointments] = await db.query(
            `SELECT tanggal, waktu, lokasi, catatan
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

// DOWNLOAD DOKUMEN DENGAN PEMERIKSAAN HAK AKSES

exports.downloadFile = async (req, res) => {
    try {
        const { id } = req.params;

        let query = `
            SELECT
                f.public_id,
                f.nama_dokumen,
                f.jenis,
                a.user_id,
                a.status
            FROM application_files f
            JOIN applications a ON f.application_id = a.id
            WHERE f.id = ?
        `;

        const params = [id];

        // Masyarakat hanya boleh mengakses dokumennya sendiri
        if (req.user.role === "user") {
            query += " AND a.user_id = ?";
            params.push(req.user.id);
        }

        const [files] = await db.query(query, params);

        if (files.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Dokumen tidak ditemukan."
            });
        }

        const file = files[0];

        // Dokumen hasil hanya dapat diakses jika sudah selesai
        if (
            file.jenis === "hasil" &&
            req.user.role === "user" &&
            file.status !== "Selesai"
        ) {
            return res.status(403).json({
                success: false,
                message: "Dokumen hasil belum tersedia."
            });
        }

        // Mengambil format file dari nama dokumen
        const format = file.nama_dokumen
            .split(".")
            .pop()
            .toLowerCase();

        if (!["pdf", "png", "jpg", "jpeg"].includes(format)) {
            return res.status(400).json({
                success: false,
                message: "Format dokumen tidak didukung."
            });
        }

        // Membuat URL akses sementara untuk Cloudinary
        const signedUrl = cloudinary.utils.private_download_url(
            file.public_id,
            format,
            {
                resource_type: "raw",
                type: "authenticated",
                expires_at: Math.floor(Date.now() / 1000) + 300
            }
        );

        return res.json({
            success: true,
            download_url: signedUrl,
            nama_dokumen: file.nama_dokumen
        });

    } catch (error) {
        console.error("Download dokumen error:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengakses dokumen."
        });
    }
};

// MENGUNGGAH ULANG DOKUMEN PERBAIKAN
exports.reuploadDocuments = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { id } = req.params;

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Pilih dokumen yang ingin diunggah ulang."
            });
        }

        await connection.beginTransaction();

        const [applications] = await connection.query(
            `SELECT id, status
             FROM applications
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [id, req.user.id]
        );

        if (applications.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Pengajuan tidak ditemukan."
            });
        }

        if (applications[0].status !== "Perlu Perbaikan") {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Pengajuan ini tidak sedang meminta perbaikan."
            });
        }

        for (const file of req.files) {
            await connection.query(
                `INSERT INTO application_files
                 (application_id, nama_dokumen, file_url, public_id, jenis)
                 VALUES (?, ?, ?, ?, 'persyaratan')`,
                [
                    id,
                    file.originalname,
                    file.path,
                    file.filename
                ]
            );
        }

        await connection.query(
            `UPDATE applications
             SET status = 'Menunggu Verifikasi',
                 catatan_admin = NULL,
                 alasan_penolakan = NULL
             WHERE id = ?`,
            [id]
        );

        await connection.query(
            `INSERT INTO status_history
             (application_id, status, keterangan, changed_by)
             VALUES (?, ?, ?, ?)`,
            [
                id,
                "Menunggu Verifikasi",
                "Masyarakat telah mengunggah ulang dokumen perbaikan.",
                req.user.id
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Dokumen perbaikan berhasil dikirim."
        });

    } catch (error) {
        await connection.rollback();

        if (req.files) {
            for (const file of req.files) {
                if (file.filename) {
                    try {
                        await cloudinary.uploader.destroy(
                            file.filename,
                            {
                                resource_type: "raw",
                                type: "authenticated"
                            }
                        );
                    } catch (deleteError) {
                        console.error(deleteError);
                    }
                }
            }
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Gagal mengunggah dokumen perbaikan."
        });

    } finally {
        connection.release();
    }
};
