
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";

import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";

const Riwayat = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await api.get("/applications");

                setData(response.data.data);

            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    if (loading) return <Loading />;

    return (
        <section className="section-padding">
            <div className="container">

                <div className="form-header mb-4">
                    <span>RIWAYAT PELAYANAN</span>

                    <h2>Riwayat Pengajuan</h2>

                    <p>
                        Berikut seluruh permohonan yang pernah Anda ajukan.
                    </p>
                </div>

                <div className="content-card">

                    {data.length === 0 ? (
                        <div className="empty-state">
                            <i className="bi bi-clock-history"></i>

                            <h5>Belum Ada Riwayat</h5>

                            <p>
                                Riwayat pengajuan Anda akan muncul di sini.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table align-middle">

                                <thead>
                                    <tr>
                                        <th>No.</th>
                                        <th>Kode Pengajuan</th>
                                        <th>Jenis Layanan</th>
                                        <th>Tanggal</th>
                                        <th>Status</th>
                                        <th>Detail</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {data.map((item, index) => (
                                        <tr key={item.id}>
                                            <td>{index + 1}</td>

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

export default Riwayat;
