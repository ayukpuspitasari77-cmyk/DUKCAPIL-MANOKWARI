
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import ServiceCard from "../../components/ServiceCard";
import Loading from "../../components/Loading";

const serviceIcons = [
    "bi-person-vcard",
    "bi-people",
    "bi-file-earmark-person",
    "bi-file-earmark-x",
    "bi-person-badge",
    "bi-house-door"
];

const Beranda = () => {
    const { user } = useAuth();

    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const getServices = async () => {
            try {
                const response = await api.get("/services");

                const data = response.data.data.map((service, index) => ({
                    ...service,
                    icon: serviceIcons[index] || "bi-file-text"
                }));

                setServices(data);

            } catch (err) {
                setError("Gagal memuat jenis layanan.");
            } finally {
                setLoading(false);
            }
        };

        getServices();
    }, []);

    return (
        <>
            <section className="hero-section">
                <div className="container">
                    <div className="row align-items-center">

                        <div className="col-lg-7">
                            <span className="hero-label">
                                PELAYANAN ADMINISTRASI KEPENDUDUKAN KABUPATEN MANOKWARI
                            </span>

                            <h1>
                                Pelayanan Kependudukan
                                <span> Menjadi Lebih Mudah</span>
                            </h1>

                            <p>
                                Selamat datang, {user?.nama_lengkap}.
                                Ajukan berbagai layanan administrasi
                                kependudukan secara online dan pantau
                                perkembangan permohonan Anda.
                            </p>

                            <Link
                                to="/dashboard"
                                className="btn btn-light btn-lg"
                            >
                                Lihat Dashboard
                                <i className="bi bi-arrow-right ms-2"></i>
                            </Link>
                        </div>

                        <div className="col-lg-5 text-center mt-4 mt-lg-0">
                            <div className="hero-illustration">
                                <img
                                    src="/dukcapil1.jpg"
                                    alt="Kantor Dinas Kependudukan dan Pencatatan Sipil Kabupaten Manokwari"
                                    className="img-fluid rounded-4 shadow"
                                    style={{
                                        width: "100%",
                                        maxWidth: "450px",
                                        height: "320px",
                                        objectFit: "cover"
                                    }}
                                />
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            <section className="section-padding">
                <div className="container">

                    <div className="section-heading">
                        <span>LAYANAN KAMI</span>

                        <h2>Jenis Layanan Administrasi</h2>

                        <p>
                            Pilih layanan administrasi kependudukan
                            sesuai kebutuhan Anda.
                        </p>
                    </div>

                    {loading ? (
                        <Loading />
                    ) : error ? (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    ) : (
                        <div className="row g-4">
                            {services.map(service => (
                                <ServiceCard
                                    key={service.id}
                                    service={service}
                                />
                            ))}
                        </div>
                    )}

                </div>
            </section>

            <section className="info-section">
                <div className="container text-center">

                    <h2>Urus Dokumen Lebih Mudah</h2>

                    <p>
                        Ajukan permohonan, unggah persyaratan,
                        dan pantau status pelayanan melalui satu akun.
                    </p>

                    <Link
                        to="/status"
                        className="btn btn-primary"
                    >
                        Pantau Pengajuan
                    </Link>

                </div>
            </section>
        </>
    );
};

export default Beranda;
