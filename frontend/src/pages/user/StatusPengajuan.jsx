
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";

import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";

const StatusPengajuan = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getData = async () => {
            try {
                const response = await api.get("/applications");

                setApplications(response.data.data);

            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        getData();
    }, []);

    if (loading) return <Loading />;

    return (
        <section className="section-padding">
            <div className="container">

                <div className="form-header mb-4">
                    <span>INFORMASI PELAYANAN</span>

                    <h2>Status Pengajuan</h2>

                    <p>
                        Pantau perkembangan permohonan administrasi
                        kependudukan Anda.
                    </p>
                </div>

                <div className="content-card">

                    {applications.length === 0 ? (
                        <div className="empty-state">
                            <i className="bi bi-folder2-open"></i>
                            <h5>Belum Ada Pengajuan</h5>
                            <p>Silakan ajukan layanan terlebih dahulu.</p>
                            <Link to="/beranda" className="btn btn-primary">
                                Pilih Layanan
                            </Link>
                        </div>
                    ) : (
                        <div className="table-responsive">

                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th>Kode</th>
                                        <th>Layanan</th>
                                        <th>Tanggal Pengajuan</th>
                                        <th>Status</th>
                                        <th>Informasi</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {applications.map(item => (
                                        <tr key={item.id}>

                                            <td>{item.kode_pengajuan}</td>

                                            <td>{item.nama_layanan}</td>

                                            <td>
                                                {new Date(
                                                    item.created_at
                                                ).toLocaleDateString("id-ID")}
                                            </td>

                                            <td>
                                                <StatusBadge status={item.status} />
                                            </td>

                                            <td>
                                                {item.status === "Ditolak"
                                                    ? item.alasan_penolakan
                                                    : item.catatan_admin || "-"}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/pengajuan/${item.id}`}
                                                    className="btn btn-sm btn-primary"
                                                >
                                                    Detail
                                                </Link>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                        </div>
                    )}

                </div>
            </div>
        </section>
    );
};

export default StatusPengajuan;
