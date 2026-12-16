
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

export default function DetailAdmin() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [catatan, setCatatan] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [waktu, setWaktu] = useState("");
  const [lokasi, setLokasi] = useState("Kantor Dukcapil");
  const [dokumenHasil, setDokumenHasil] = useState(null);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Mengambil detail pengajuan
  const getDetail = async () => {
    try {
      setError("");

      const response = await api.get(`/admin/applications/${id}`);
      const result = response.data.data;

      setData(result);
      setStatus(result.status || "Menunggu Verifikasi");
      setCatatan(result.catatan_admin || "");

      if (result.jadwal_perekaman) {
        setTanggal(
          String(result.jadwal_perekaman.tanggal).slice(0, 10)
        );
        setWaktu(
          String(result.jadwal_perekaman.waktu).slice(0, 5)
        );
        setLokasi(result.jadwal_perekaman.lokasi || "Kantor Dukcapil");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal mengambil detail pengajuan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDetail();
  }, [id]);

  // Mengubah status pengajuan
  const ubahStatus = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await api.put(`/admin/applications/${id}/status`, {
        status,
        keterangan: catatan
      });

      setMessage("Status pengajuan berhasil diperbarui.");
      await getDetail();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal memperbarui status."
      );
    }
  };

  // Menyimpan jadwal perekaman KTP
  const simpanJadwal = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await api.post(`/admin/applications/${id}/appointment`, {
        tanggal,
        waktu,
        lokasi
      });

      setMessage("Jadwal perekaman berhasil disimpan.");
      await getDetail();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal menyimpan jadwal perekaman."
      );
    }
  };

  // Upload dokumen hasil pelayanan
  const uploadHasil = async (e) => {
    e.preventDefault();

    if (!dokumenHasil) {
      setError("Pilih dokumen hasil terlebih dahulu.");
      return;
    }

    const formData = new FormData();
    formData.append("dokumen_hasil", dokumenHasil);

    setMessage("");
    setError("");

    try {
      await api.post(
        `/admin/applications/${id}/result`,
        formData
      );

      setMessage("Dokumen hasil berhasil diunggah.");
      setDokumenHasil(null);

      await getDetail();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Gagal mengunggah dokumen hasil."
      );
    }
  };

  // Melihat dokumen persyaratan
  const lihatDokumen = async (fileId) => {
    setError("");

    try {
      const response = await api.get(
        `/admin/files/${fileId}/download`
      );

      const url = response.data.download_url;

      if (!url) {
        throw new Error("URL dokumen tidak tersedia.");
      }

      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Dokumen tidak dapat dibuka."
      );
    }
  };

  if (loading) {
    return <p>Memuat detail pengajuan...</p>;
  }

  if (!data) {
    return (
      <div className="alert alert-danger">
        {error || "Data pengajuan tidak ditemukan."}
      </div>
    );
  }

  // Membaca data pemohon
  let pemohon = data.data_pemohon || {};

  if (typeof pemohon === "string") {
    try {
      pemohon = JSON.parse(pemohon);
    } catch {
      pemohon = {};
    }
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h3>Detail Pengajuan</h3>
          <p>Kode: {data.kode_pengajuan}</p>
        </div>

        <Link
          to="/admin/pengajuan"
          className="btn btn-outline-secondary"
        >
          Kembali
        </Link>
      </div>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* INFORMASI PEMOHON */}
      <div className="admin-detail-card">
        <h5>Informasi Pemohon</h5>

        <p>
          <strong>Nama:</strong>{" "}
          {data.nama_lengkap || "-"}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          {data.email || "-"}
        </p>

        <p>
          <strong>No. HP:</strong>{" "}
          {data.no_hp || "-"}
        </p>

        <p>
          <strong>Layanan:</strong>{" "}
          {data.nama_layanan || "-"}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          {data.status}
        </p>

        <hr />

        <h5>Data yang Diajukan</h5>

        {Object.entries(pemohon).map(([key, value]) => (
          <p key={key}>
            <strong>{key.replaceAll("_", " ")}:</strong>{" "}
            {String(value ?? "-")}
          </p>
        ))}

        <hr />

        {/* DOKUMEN PERSYARATAN */}
        <h5>Dokumen Persyaratan</h5>

        {data.dokumen?.filter(file => file.jenis === "persyaratan").length > 0 ? (
          <div className="list-group mb-4">
            {data.dokumen
              .filter(file => file.jenis === "persyaratan")
              .map(file => (
                <div
                  className="list-group-item d-flex justify-content-between align-items-center"
                  key={file.id}
                >
                  <div>
                    <strong>Persyaratan</strong>
                    <div className="small text-muted">
                      {file.nama_dokumen}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => lihatDokumen(file.id)}
                  >
                    Lihat Dokumen
                  </button>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-muted">
            Belum ada dokumen persyaratan.
          </p>
        )}

        {/* DOKUMEN HASIL */}
        {data.dokumen?.some(file => file.jenis === "hasil") && (
          <>
            <h5>Dokumen Hasil Pelayanan</h5>

            {data.dokumen
              .filter(file => file.jenis === "hasil")
              .map(file => (
                <div
                  className="list-group-item d-flex justify-content-between align-items-center mb-2"
                  key={file.id}
                >
                  <span>{file.nama_dokumen}</span>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success"
                    onClick={() => lihatDokumen(file.id)}
                  >
                    Lihat Dokumen
                  </button>
                </div>
              ))}
          </>
        )}
      </div>

      {/* UBAH STATUS */}
      <div className="admin-detail-card">
        <h5>Verifikasi dan Perubahan Status</h5>

        <form onSubmit={ubahStatus}>
          <div className="mb-3">
            <label className="form-label">
              Status Pengajuan
            </label>

            <select
              className="form-select"
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option>Menunggu Verifikasi</option>
              <option>Sedang Diproses</option>
              <option>Perlu Perbaikan</option>
              <option>Disetujui</option>
              <option>Ditolak</option>
              <option>Selesai</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">
              Catatan Admin / Alasan Perbaikan
            </label>

            <textarea
              className="form-control"
              rows="3"
              value={catatan}
              onChange={e => setCatatan(e.target.value)}
              placeholder="Masukkan catatan untuk pemohon..."
            />
          </div>

          <button className="btn btn-primary" type="submit">
            Simpan Perubahan Status
          </button>
        </form>
      </div>

      {/* JADWAL KTP */}
      {data.nama_layanan?.toLowerCase().includes("ktp") && (
        <div className="admin-detail-card">
          <h5>Jadwal Perekaman KTP</h5>

          <p className="text-muted">
            Isi jadwal setelah dokumen persyaratan dinyatakan valid.
          </p>

          {data.jadwal_perekaman && (
            <div className="alert alert-info">
              Jadwal saat ini: {tanggal} pukul {waktu},
              lokasi {lokasi}
            </div>
          )}

          <form onSubmit={simpanJadwal}>
            <div className="mb-3">
              <label className="form-label">
                Tanggal Perekaman
              </label>

              <input
                type="date"
                className="form-control"
                value={tanggal}
                onChange={e => setTanggal(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Waktu Perekaman
              </label>

              <input
                type="time"
                className="form-control"
                value={waktu}
                onChange={e => setWaktu(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Lokasi</label>

              <input
                type="text"
                className="form-control"
                value={lokasi}
                onChange={e => setLokasi(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-primary" type="submit">
              Simpan Jadwal
            </button>
          </form>
        </div>
      )}

      {/* UPLOAD HASIL */}
      <div className="admin-detail-card">
        <h5>Upload Dokumen Hasil</h5>

        <p className="text-muted">
          Unggah dokumen resmi yang sudah selesai diterbitkan.
        </p>

        <form onSubmit={uploadHasil}>
          <div className="mb-3">
            <label className="form-label">
              Pilih Dokumen Hasil
            </label>

            <input
              type="file"
              className="form-control"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={e =>
                setDokumenHasil(e.target.files[0] || null)
              }
              required
            />
          </div>

          <button className="btn btn-success" type="submit">
            <i className="bi bi-upload"></i>{" "}
            Upload Dokumen Hasil
          </button>
        </form>
      </div>
    </div>
  );
}
