
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function LoginAdmin() {
  const navigate = useNavigate();
  const { setSession } = useAuth();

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
  setLoading(true);

  try {
    const response = await api.post("/auth/admin/login", form);

    const result = response.data;

    if (!result.success || result.user.role !== "admin") {
      setError("Akun bukan administrator.");
      return;
    }

    setSession(result.token, result.user);
    navigate("/admin/dashboard");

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
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="text-center mb-4">
          <i className="bi bi-shield-lock admin-login-icon"></i>
          <h3>Login Administrator</h3>
          <p>Masuk untuk mengelola pelayanan Dukcapil Online</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Nama Lengkap</label>
            <input
              type="text"
              name="nama_lengkap"
              className="form-control"
              value={form.nama_lengkap}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Login Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}
