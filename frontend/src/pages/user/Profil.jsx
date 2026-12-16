
import { useEffect, useState } from "react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const Profil = () => {
    const { user } = useAuth();

    const [form, setForm] = useState({
        nama_lengkap: "",
        email: "",
        no_hp: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const getProfile = async () => {
            try {
                const response = await api.get("/auth/profile");

                setForm({
                    nama_lengkap: response.data.user.nama_lengkap,
                    email: response.data.user.email,
                    no_hp: response.data.user.no_hp
                });

            } catch (err) {
                setError("Gagal mengambil data profil.");
            } finally {
                setLoading(false);
            }
        };

        getProfile();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            setSaving(true);

            await api.put("/auth/profile", form);

            setMessage("Profil berhasil diperbarui.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Gagal memperbarui profil."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p className="text-center py-5">Memuat profil...</p>;
    }

    return (
        <section className="section-padding">
            <div className="container">

                <div className="form-header mb-4">
                    <span>INFORMASI AKUN</span>
                    <h2>Profil Masyarakat</h2>
                    <p>Kelola informasi akun Anda.</p>
                </div>

                <div className="form-container">

                    <div className="profile-header">
                        <div className="profile-avatar">
                            <i className="bi bi-person-fill"></i>
                        </div>

                        <div>
                            <h5>{form.nama_lengkap}</h5>
                            <span className="text-muted">
                                {user?.role === "user"
                                    ? "Masyarakat"
                                    : user?.role}
                            </span>
                        </div>
                    </div>

                    <hr />

                    {message && (
                        <div className="alert alert-success">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">
                            <label className="form-label">
                                Nama Lengkap
                            </label>

                            <input
                                type="text"
                                name="nama_lengkap"
                                className="form-control"
                                value={form.nama_lengkap}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Email
                            </label>

                            <input
                                type="email"
                                name="email"
                                className="form-control"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label">
                                Nomor HP
                            </label>

                            <input
                                type="tel"
                                name="no_hp"
                                className="form-control"
                                value={form.no_hp}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button
                            className="btn btn-primary"
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>

                    </form>

                </div>
            </div>
        </section>
    );
};

export default Profil;
