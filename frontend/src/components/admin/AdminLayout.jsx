
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="admin-wrapper">
      <aside className="admin-sidebar">
        <h4 className="admin-brand">Dukcapil Online</h4>
        <p className="admin-label">ADMINISTRATOR</p>

        <NavLink to="/admin/dashboard">
          <i className="bi bi-speedometer2"></i> Dashboard
        </NavLink>

        <NavLink to="/admin/pengajuan">
          <i className="bi bi-folder2-open"></i> Data Pengajuan
        </NavLink>

        <NavLink to="/admin/pengguna">
          <i className="bi bi-people"></i> Kelola Pengguna
        </NavLink>

        <button className="admin-logout" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right"></i> Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <span>Panel Administrator</span>
          <span><i className="bi bi-person-circle"></i> Admin</span>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
