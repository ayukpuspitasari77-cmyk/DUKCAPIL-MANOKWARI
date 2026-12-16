
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Footer from "../../components/Footer";

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        nama_lengkap: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        try {
            setLoading(true);

            const result = await login(
                form.nama_lengkap,
                form.password
            );

            // Mengarahkan pengguna berdasarkan role
            if (result.user.role === "admin") {
                navigate("/admin/dashboard");
            } else {
                navigate("/dashboard");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login gagal. Periksa nama dan password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="auth-page">
                <div className="auth-card">

                    <div className="text-center mb-4">
                        <div className="auth-icon">
                            <i className="bi bi-person-circle"></i>
                        </div>

                        <h3>Login Dukcapil Manokwari</h3>

                        <p className="text-muted">
                            Masuk untuk mengakses layanan kependudukan.
                        </p>
                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} autoComplete="off">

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
            autoComplete="off"
            required
        />
    </div>

    <div className="mb-4">
        <label className="form-label">
            Password
        </label>

        <input
            type="password"
            name="password"
            className="form-control"
            placeholder="Masukkan password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
        />
    </div>

    <button
        type="submit"
        className="btn btn-primary w-100 py-2"
        disabled={loading}
    >
        {loading ? "Memproses..." : "Login"}
    </button>

</form>
                        
                    <p className="text-center mt-4 mb-0">
                        Belum memiliki akun?
                        <Link to="/register" className="ms-1 fw-semibold">
                            Daftar
                        </Link>
                    </p>

                </div>
            </div>

            <Footer />
        </>
    );
};

export default Login;
