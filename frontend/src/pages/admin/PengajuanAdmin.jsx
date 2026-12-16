
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

export default function PengajuanAdmin() {
  const [pengajuan, setPengajuan] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getPengajuan = async () => {
    try {
      const response = await api.get("/admin/applications");
      setPengajuan(response.data.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal mengambil data pengajuan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPengajuan();
  }, []);

  const filteredData = pengajuan.filter((item) => {
    const keyword = search.toLowerCase();

    const cocokPencarian =
      item.kode_pengajuan?.toLowerCase().includes(keyword) ||
      item.nama_pemohon?.toLowerCase().includes(keyword) ||
      item.nama_layanan?.toLowerCase().includes(keyword);

    const cocokStatus =
      filter === "Semua" || item.status === filter;

    return cocokPencarian && cocokStatus;
  });

  if (loading) return <p>Memuat data pengajuan...</p>;

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h3>Data Pengajuan</h3>
          <p>Daftar permohonan administrasi dari masyarakat.</p>
        </div>

        <button className="btn btn-outline-primary" onClick={getPengajuan}>
          <i className="bi bi-arrow-clockwise"></i> Perbarui
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="admin-table-card">
        <div className="row g-2 mb-3">
          <div className="col-md-7">
            <input
              type="text"
              className="form-control"
              placeholder="Cari kode, nama pemohon, atau layanan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-md-5">
            <select
              className="form-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
              <option value="Sedang Diproses">Sedang Diproses</option>
              <option value="Perlu Perbaikan">Perlu Perbaikan</option>
              <option value="Disetujui">Disetujui</option>
              <option value="Selesai">Selesai</option>
              <option value="Ditolak">Ditolak</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>No.</th>
                <th>Kode Pengajuan</th>
                <th>Nama Pemohon</th>
                <th>Layanan</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.kode_pengajuan}</td>
                    <td>{item.nama_pemohon}</td>
                    <td>{item.nama_layanan}</td>
                    <td>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString("id-ID")
                        : "-"}
                    </td>
                    <td>
                      <span className="admin-status">
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/admin/pengajuan/${item.id}`}
                        className="btn btn-sm btn-primary"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    Tidak ada data pengajuan.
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
