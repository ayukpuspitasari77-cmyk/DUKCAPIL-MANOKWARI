
const StatusBadge = ({ status }) => {
    const statusColors = {
        "Menunggu Verifikasi": "warning",
        "Sedang Diproses": "primary",
        "Perlu Perbaikan": "info",
        "Disetujui": "success",
        "Selesai": "success",
        "Ditolak": "danger"
    };

    const color = statusColors[status] || "secondary";

    return (
        <span className={`badge text-bg-${color}`}>
            {status}
        </span>
    );
};

export default StatusBadge;
