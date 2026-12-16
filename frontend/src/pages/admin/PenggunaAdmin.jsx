
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function PenggunaAdmin() {
  const [pengguna, setPengguna] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getPengguna = async () => {
    try {
      const response = await api.get("/admin/users");
      setPengguna(response.data.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal mengambil data pengguna."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPengguna();
  }, []);

  if (loading) return <p>Memuat data pengguna...</p>;

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h3>Kelola Pengguna</h3>
          <p>Daftar masyarakat yang memiliki akun pada sistem.</p>
        </div>

        <button className="btn btn-outline-primary" onClick={getPengguna}>
          <i className="bi bi-arrow-clockwise"></i> Perbarui
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="admin-table-card">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Lengkap</th>
                <th>Email</th>
                <th>No. HP</th>
                <th>Tanggal Daftar</th>
              </tr>
            </thead>

            <tbody>
              {pengguna.length > 0 ? (
                pengguna.map((user, index) => (
                  <tr key={user.id}>
                    <td>{index + 1}</td>
                    <td>{user.nama_lengkap}</td>
                    <td>{user.email}</td>
                    <td>{user.no_hp}</td>
                    <td>
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString("id-ID")
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    Belum ada pengguna terdaftar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
