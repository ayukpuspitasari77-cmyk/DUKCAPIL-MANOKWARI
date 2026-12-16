
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";

const Dashboard = () => {
    const { user } = useAuth();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getApplications = async () => {
            try {
                const response = await api.get("/applications");

                setApplications(response.data.data);

            } catch (error) {
                console.error("Gagal mengambil pengajuan:", error);
            } finally {
                setLoading(false);
            }
        };

        getApplications();
    }, []);

    const total = applications.length;

    const diproses = applications.filter(item =>
        item.status === "Sedang Diproses"
    ).length;

    const selesai = applications.filter(item =>
        item.status === "Selesai"
    ).length;

    const stats = [
        {
            title: "Total Pengajuan",
            value: total,
            icon: "bi-file-earmark-text",
            color: "blue"
        },
        {
            title: "Sedang Diproses",
            value: diproses,
            icon: "bi-arrow-repeat",
            color: "orange"
        },
        {
            title: "Pengajuan Selesai",
            value: selesai,
            icon: "bi-check-circle",
            color: "green"
        }
    ];

    if (loading) {
        return <Loading />;
    }

    return (
        <section className="section-padding">
            <div className="container">

                <div className="dashboard-heading">
                    <div>
                        <span className="text-primary fw-semibold">
                            DASHBOARD MASYARAKAT
                        </span>

                        <h2>Selamat Datang, {user?.nama_lengkap}</h2>

                        <p>
                            Berikut ringkasan aktivitas pengajuan Anda.
                        </p>
                    </div>

                    <Link
                        to="/beranda"
                        className="btn btn-primary"
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Buat Pengajuan
                    </Link>
                </div>

                <div className="row g-4 mt-2">

                    {stats.map((item, index) => (
                        <div className="col-md-4" key={index}>
                            <div className="stat-card">

                                <div className={`stat-icon ${item.color}`}>
                                    <i className={`bi ${item.icon}`}></i>
                                </div>

                                <div>
                                    <p>{item.title}</p>
                                    <h3>{item.value}</h3>
                                </div>

                            </div>
                        </div>
                    ))}

                </div>

                <div className="content-card mt-5">

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5>Pengajuan Terbaru</h5>

                        <Link to="/riwayat">
                            Lihat Semua
                        </Link>
                    </div>

                    {applications.length === 0 ? (
                        <div className="empty-state">
                            <i className="bi bi-folder2-open"></i>

                            <h5>Belum Ada Pengajuan</h5>

                            <p>
                                Anda belum mengirimkan permohonan.
                            </p>

                            <Link
                                to="/beranda"
                                className="btn btn-primary"
                            >
                                Ajukan Sekarang
                            </Link>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th>Kode Pengajuan</th>
                                        <th>Jenis Layanan</th>
                                        <th>Tanggal</th>
                                        <th>Status</th>
                                        <th>Detail</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {applications.slice(0, 5).map(item => (
                                        <tr key={item.id}>
                                            <td>{item.kode_pengajuan}</td>

                                            <td>{item.nama_layanan}</td>

                                            <td>
                                                {new Date(item.created_at).toLocaleDateString("id-ID")}
                                            </td>

                                            <td>
                                                <StatusBadge status={item.status} />
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/pengajuan/${item.id}`}
                                                    className="btn btn-sm btn-outline-primary"
                                                >
                                                    Lihat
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

export default Dashboard;
