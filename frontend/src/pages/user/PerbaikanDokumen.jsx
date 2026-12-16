
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../../services/api";

const PerbaikanDokumen = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (files.length === 0) {
            setError("Pilih dokumen yang akan diperbaiki.");
            return;
        }

        if (
            files.some(file =>
                file.size > 5 * 1024 * 1024 ||
                ![
                    "application/pdf",
                    "image/jpeg",
                    "image/png"
                ].includes(file.type)
            )
        ) {
            setError("File harus PDF, JPG, JPEG, atau PNG maksimal 5 MB.");
            return;
        }

        const formData = new FormData();

        files.forEach(file => {
            formData.append("dokumen", file);
        });

        try {
            setLoading(true);

            await api.post(
                `/applications/${id}/repair`,
                formData
            );

            alert("Dokumen perbaikan berhasil dikirim.");

            navigate(`/pengajuan/${id}`);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Gagal mengirim dokumen perbaikan."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="section-padding">
            <div className="container">

                <div className="form-container">
                    <h3>Perbaikan Dokumen</h3>

                    <p>
                        Silakan unggah ulang dokumen sesuai catatan petugas.
                    </p>

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <label className="form-label">
                            Pilih Dokumen
                        </label>

                        <input
                            type="file"
                            className="form-control"
                            accept=".pdf,.jpg,.jpeg,.png"
                            multiple
                            onChange={e =>
                                setFiles(Array.from(e.target.files))
                            }
                            required
                        />

                        {files.map((file, index) => (
                            <p className="small mt-2" key={index}>
                                {file.name}
                            </p>
                        ))}

                        <button
                            className="btn btn-primary mt-4"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Mengirim..." : "Kirim Perbaikan"}
                        </button>

                    </form>
                </div>
            </div>
        </section>
    );
};

export default PerbaikanDokumen;
