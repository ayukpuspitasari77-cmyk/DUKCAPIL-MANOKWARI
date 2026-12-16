
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../../services/api";

import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";

const DetailPengajuan = () => {
    const { id } = useParams();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDetail = async () => {
        try {
            const response = await api.get(`/applications/${id}`);

            setData(response.data.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Gagal mengambil detail pengajuan."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetail();
    }, [id]);

    const downloadDocument = async (fileId) => {
        try {
            const response = await api.get(
                `/applications/files/${fileId}/download`
            );

            window.open(
                response.data.download_url,
                "_blank",
                "noopener,noreferrer"
            );

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Dokumen tidak dapat diunduh."
            );
        }
    };

    if (loading) return <Loading />;

    if (error) {
        return (
            <div className="container section-padding">
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    if (!data) return null;

    const pemohon = typeof data.data_pemohon === "string"
        ? JSON.parse(data.data_pemohon)
        : data.data_pemohon;

    return (
        <section className="section-padding">
            <div className="container">

                <div className="form-header mb-4">
                    <span>DETAIL PELAYANAN</span>
                    <h2>Informasi Pengajuan</h2>
                    <p>Periksa informasi dan perkembangan permohonan Anda.</p>
                </div>

                <div className="content-card">

                    <div className="d-flex justify-content-between flex-wrap gap-3">
                        <div>
                            <small className="text-muted">
                                Kode Pengajuan
                            </small>

                            <h5>{data.kode_pengajuan}</h5>
                        </div>

                        <StatusBadge status={data.status} />
                    </div>

                    <hr />

                    <h5>Informasi Layanan</h5>

                    <p>
                        <strong>Jenis Layanan:</strong>{" "}
                        {data.nama_layanan}
                    </p>

                    <p>
                        <strong>Tanggal Pengajuan:</strong>{" "}
                        {new Date(data.created_at).toLocaleString("id-ID")}
                    </p>

                    <hr />

                    <h5>Data Pemohon</h5>

                    <div className="row">
                        {Object.entries(pemohon || {}).map(([key, value]) => (
                            <div className="col-md-6 mb-3" key={key}>
                                <small className="text-muted">
                                    {key.replaceAll("_", " ")}
                                </small>

                                <p className="mb-0">{String(value)}</p>
                            </div>
                        ))}
                    </div>

                    <hr />

                    {data.catatan_admin && (
                        <div className="alert alert-info">
                            <strong>Catatan Petugas:</strong>
                            <p className="mb-0">{data.catatan_admin}</p>
                        </div>
                    )}

                    {data.status === "Perlu Perbaikan" && (
                        <div className="alert alert-warning">
                            <strong>Dokumen Perlu Diperbaiki</strong>
                            <p>Silakan unggah kembali dokumen sesuai catatan petugas.</p>
                            <button
                                className="btn btn-primary"
                                onClick={() =>
                                    window.location.assign(
                                        `/pengajuan/${data.id}/perbaikan`
                                    )
                                }
                            >
                                Perbaiki Dokumen
                            </button>
                         </div>
                    )}

                    {data.status === "Ditolak" && (
                        <div className="alert alert-danger">
                            <strong>Alasan Penolakan:</strong>
                            <p className="mb-0">
                                {data.alasan_penolakan}
                            </p>
                        </div>
                    )}

                    <h5 className="mt-4">Jadwal Perekaman KTP</h5>

                    {data.jadwal_perekaman ? (
                        <div className="appointment-card">
                            <p>
                                <strong>Tanggal:</strong>{" "}
                                {new Date(
                                    `${data.jadwal_perekaman.tanggal}T00:00:00`
                                ).toLocaleDateString("id-ID")}
                            </p>

                            <p>
                                <strong>Waktu:</strong>{" "}
                                {data.jadwal_perekaman.waktu}
                            </p>

                            <p>
                                <strong>Lokasi:</strong>{" "}
                                {data.jadwal_perekaman.lokasi}
                            </p>

                            <p className="mb-0">
                                <strong>Catatan:</strong>{" "}
                                {data.jadwal_perekaman.catatan || "-"}
                            </p>
                        </div>
                    ) : (
                        <p className="text-muted">
                            Jadwal perekaman belum ditentukan.
                        </p>
                    )}

                    <hr />

                    <h5>Dokumen Pengajuan</h5>

                    {data.dokumen
                        .filter(file => file.jenis === "persyaratan")
                        .map(file => (
                            <div
                                className="document-item"
                                key={file.id}
                            >
                                <i className="bi bi-file-earmark-text"></i>

                                <span>{file.nama_dokumen}</span>

                                <button
                                    className="btn btn-sm btn-outline-primary ms-auto"
                                    onClick={() => downloadDocument(file.id)}
                                >
                                    Lihat / Unduh
                                </button>
                            </div>
                        ))}

                    <hr />

                    <h5>Dokumen Hasil Pelayanan</h5>

                    {data.status === "Selesai" ? (
                        data.dokumen
                            .filter(file => file.jenis === "hasil")
                            .map(file => (
                                <div
                                    className="document-item"
                                    key={file.id}
                                >
                                    <i className="bi bi-file-earmark-check"></i>

                                    <span>{file.nama_dokumen}</span>

                                    <button
                                        className="btn btn-sm btn-success ms-auto"
                                        onClick={() => downloadDocument(file.id)}
                                    >
                                        <i className="bi bi-download me-1"></i>
                                        Unduh
                                    </button>
                                </div>
                            ))
                    ) : (
                        <p className="text-muted">
                            Dokumen hasil belum tersedia.
                        </p>
                    )}

                    <hr />

                    <h5>Riwayat Perkembangan</h5>

                    <div className="timeline">
                        {data.riwayat_status.map((item, index) => (
                            <div className="timeline-item" key={index}>
                                <div className="timeline-dot"></div>

                                <div>
                                    <StatusBadge status={item.status} />

                                    <p className="mt-2 mb-1">
                                        {item.keterangan}
                                    </p>

                                    <small className="text-muted">
                                        {new Date(
                                            item.created_at
                                        ).toLocaleString("id-ID")}
                                    </small>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </section>
    );
};

export default DetailPengajuan;
