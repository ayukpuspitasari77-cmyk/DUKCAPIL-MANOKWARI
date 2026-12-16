
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function DashboardAdmin() {
  const [stats, setStats] = useState({
    total_user: 0,
    total_pengajuan: 0,
    pengajuan_baru: 0,
    sedang_diproses: 0,
    selesai: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getDashboard = async () => {
    try {
      const response = await api.get("/admin/dashboard");
      setStats(response.data.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal mengambil data dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDashboard();

    // Memperbarui statistik setiap 15 detik
    const interval = setInterval(getDashboard, 15000);

    return () => clearInterval(interval);
  }, []);

  const cards = [
    {
      title: "Total Pengguna",
      value: stats.total_user,
      icon: "bi-people",
      color: "blue"
    },
    {
      title: "Total Pengajuan",
      value: stats.total_pengajuan,
      icon: "bi-folder",
      color: "purple"
    },
    {
      title: "Pengajuan Baru",
      value: stats.pengajuan_baru,
      icon: "bi-file-earmark-plus",
      color: "orange"
    },
    {
      title: "Sedang Diproses",
      value: stats.sedang_diproses,
      icon: "bi-hourglass-split",
      color: "cyan"
    },
    {
      title: "Pengajuan Selesai",
      value: stats.selesai,
      icon: "bi-check-circle",
      color: "green"
    }
  ];

  if (loading) return <p>Memuat dashboard...</p>;

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h3>Dashboard Admin</h3>
          <p>Ringkasan data pelayanan administrasi kependudukan.</p>
        </div>

        <button className="btn btn-outline-primary" onClick={getDashboard}>
          <i className="bi bi-arrow-clockwise"></i> Perbarui
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="admin-stat-grid">
        {cards.map((card) => (
          <div className="admin-stat-card" key={card.title}>
            <div className={`admin-stat-icon ${card.color}`}>
              <i className={`bi ${card.icon}`}></i>
            </div>

            <div>
              <p>{card.title}</p>
              <h3>{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-welcome">
        <h4>Selamat Datang, Administrator!</h4>
        <p>
          Silakan periksa pengajuan masyarakat, verifikasi dokumen,
          dan perbarui status pelayanan melalui menu administrator.
        </p>
      </div>
    </div>
  );
}
