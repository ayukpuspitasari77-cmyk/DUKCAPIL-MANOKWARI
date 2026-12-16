
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import api from "../../services/api";
import { serviceConfigs } from "./serviceConfig";

const Layanan = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const config = serviceConfigs[id];

    const [form, setForm] = useState({});
    const [files, setFiles] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    // Mengambil kolom tambahan berdasarkan jenis permohonan
    const conditionalFields =
        config?.conditionalFields?.[form.jenis_permohonan] || [];

    const visibleFields = [
        ...(config?.fields || []),
        ...conditionalFields
    ];

    // Mengambil dokumen persyaratan sesuai jenis permohonan
    const conditionalDocuments =
        config?.conditionalDocuments?.[form.jenis_permohonan] || [];

    const visibleDocuments = [
        ...(config?.documents || []),
        ...conditionalDocuments
    ];

    if (!config) {
        return (
            <div className="container section-padding">
                <div className="alert alert-danger">
                    Jenis layanan tidak ditemukan.
                </div>
            </div>
        );
    }

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "jenis_permohonan") {
            // Menghapus data tambahan dari pilihan sebelumnya
            const updatedForm = { ...form };

            Object.values(config.conditionalFields || {})
                .flat()
                .forEach(field => {
                    delete updatedForm[field.name];
                });

            updatedForm[name] = value;

            setForm(updatedForm);
            return;
        }

        setForm({
            ...form,
            [name]: value
        });
    };

    const handleFiles = (e) => {
        const selectedFiles = Array.from(e.target.files);

        setFiles(selectedFiles);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (files.length === 0) {
            setError("Silakan unggah dokumen persyaratan.");
            return;
        }

        if (files.length > 10) {
            setError("Maksimal 10 dokumen.");
            return;
        }

        const maxSize = 5 * 1024 * 1024;

        const invalidFile = files.find(file =>
            file.size > maxSize ||
            ![
                "application/pdf",
                "image/jpeg",
                "image/png"
            ].includes(file.type)
        );

        if (invalidFile) {
            setError(
                "Dokumen harus PDF, JPG, JPEG, atau PNG dan maksimal 5 MB per file."
            );
            return;
        }

        if (
            config.title === "Pembuatan KTP-el" &&
            !/^\d{16}$/.test(form.nik || "")
        ) {
            setError("NIK harus terdiri dari 16 digit.");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();

            formData.append("service_id", id);

            formData.append(
                "data_pemohon",
                JSON.stringify(form)
            );

            files.forEach(file => {
                formData.append("dokumen", file);
            });

            const response = await api.post(
                "/applications",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setResult(response.data.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Pengajuan gagal dikirim. Silakan coba lagi."
            );
        } finally {
            setLoading(false);
        }
    };

    if (result) {
        return (
            <section className="section-padding">
                <div className="container">
                    <div className="success-card">

                        <div className="success-icon">
                            <i className="bi bi-check-circle-fill"></i>
                        </div>

                        <h3>Pengajuan Berhasil Dikirim!</h3>

                        <p>
                            Permohonan Anda telah berhasil dikirim
                            dan sedang menunggu verifikasi petugas.
                        </p>

                        <div className="application-code">
                            <span>Kode Pengajuan</span>
                            <h4>{result.kode_pengajuan}</h4>
                        </div>

                        <button
                            className="btn btn-primary mt-3"
                            onClick={() =>
                                navigate(`/pengajuan/${result.id}`)
                            }
                        >
                            Lihat Detail Pengajuan
                        </button>

                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="section-padding">
            <div className="container">

                <div className="form-header mb-4">
                    <span>FORMULIR PELAYANAN</span>

                    <h2>{config.title}</h2>

                    <p>{config.description}</p>
                </div>

                <div className="form-container">

                    <form onSubmit={handleSubmit}>

                        <div className="form-section">
                            <h5>
                                <i className="bi bi-person-lines-fill me-2"></i>
                                Data Pemohon
                            </h5>

                            <p className="text-muted">
                                Silakan isi data sesuai dokumen kependudukan.
                            </p>

                            <div className="row g-3">

                                {visibleFields.map(field => (
                                    <div
                                        className={
                                            field.type === "textarea"
                                                ? "col-12"
                                                : "col-md-6"
                                        }
                                        key={field.name}
                                    >
                                        <label className="form-label">
                                            {field.label}

                                            {field.required && (
                                                <span className="text-danger"> *</span>
                                            )}
                                        </label>

                                        {field.type === "select" ? (
                                            <select
                                                name={field.name}
                                                className="form-select"
                                                value={form[field.name] || ""}
                                                onChange={handleChange}
                                                required={field.required}
                                            >
                                                <option value="">
                                                    Pilih {field.label}
                                                </option>

                                                {field.options.map(option => (
                                                    <option
                                                        key={option}
                                                        value={option}
                                                    >
                                                        {option}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : field.type === "textarea" ? (
                                            <textarea
                                                name={field.name}
                                                className="form-control"
                                                rows="3"
                                                placeholder={`Masukkan ${field.label.toLowerCase()}`}
                                                value={form[field.name] || ""}
                                                onChange={handleChange}
                                                required={field.required}
                                            />
                                        ) : (
                                            <input
                                                type={field.type}
                                                name={field.name}
                                                className="form-control"
                                                placeholder={`Masukkan ${field.label.toLowerCase()}`}
                                                value={form[field.name] || ""}
                                                onChange={handleChange}
                                                maxLength={field.maxLength}
                                                required={field.required}
                                            />
                                        )}

                                    </div>
                                ))}

                            </div>
                        </div>

                        <hr />

                        <div className="form-section">

                            <h5>
                                <i className="bi bi-file-earmark-text me-2"></i>
                                Persyaratan Dokumen
                            </h5>

                            <p className="text-muted">
                                Siapkan dokumen persyaratan sesuai
                                jenis pelayanan.
                            </p>

                            <div className="document-requirements">
                                {visibleDocuments.map((doc, index) => (
                                    <div key={index}>
                                        <i className="bi bi-check-circle text-success me-2"></i>
                                        {doc}
                                    </div>
                                ))}
                            </div>

                            <div className="upload-area mt-4">

                                <i className="bi bi-cloud-arrow-up"></i>

                                <h6>Unggah Dokumen Persyaratan</h6>

                                <p>
                                    Pilih dokumen PDF, JPG, JPEG, atau PNG.
                                    Maksimal 5 MB per file.
                                </p>

                                <input
                                    type="file"
                                    className="form-control"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    multiple
                                    onChange={handleFiles}
                                />

                                {files.length > 0 && (
                                    <div className="mt-3 text-start">
                                        <strong>Dokumen dipilih:</strong>

                                        {files.map((file, index) => (
                                            <div key={index} className="small mt-2">
                                                <i className="bi bi-file-earmark me-2"></i>
                                                {file.name}
                                            </div>
                                        ))}
                                    </div>
                                )}

                            </div>
                        </div>

                        {error && (
                            <div className="alert alert-danger mt-3">
                                {error}
                            </div>
                        )}

                        <div className="form-actions">

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => navigate("/beranda")}
                            >
                                Kembali
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? (
                                    "Mengirim..."
                                ) : (
                                    <>
                                        Kirim Pengajuan
                                        <i className="bi bi-send ms-2"></i>
                                    </>
                                )}
                            </button>

                        </div>

                    </form>

                </div>
            </div>
        </section>
    );
};

export default Layanan;
