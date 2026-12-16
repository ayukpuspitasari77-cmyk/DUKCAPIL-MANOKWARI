
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        nama_lengkap: "",
        email: "",
        no_hp: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        try {
            setLoading(true);

            await register(form);

            setSuccess("Registrasi berhasil. Silakan login.");

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registrasi gagal. Periksa kembali data Anda."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="text-center mb-4">
                    <div className="auth-icon">
                        <i className="bi bi-person-plus"></i>
                    </div>

                    <h3>Daftar Akun</h3>

                    <p className="text-muted">
                        Buat akun untuk menggunakan layanan Dukcapil Online.
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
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
                            placeholder="Masukkan nama lengkap"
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
                            placeholder="nama@email.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Nomor HP
                        </label>

                        <input
                            type="tel"
                            name="no_hp"
                            className="form-control"
                            placeholder="08xxxxxxxxxx"
                            value={form.no_hp}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label">
                            Buat Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            placeholder="Minimal 8 karakter"
                            minLength="8"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100 py-2"
                        disabled={loading}
                    >
                        {loading ? "Memproses..." : "Daftar Sekarang"}
                    </button>

                </form>

                <p className="text-center mt-4 mb-0">
                    Sudah memiliki akun?
                    <Link to="/login" className="ms-1 fw-semibold">
                        Login
                    </Link>
                </p>

            </div>
        </div>
    );
};

export default Register;
