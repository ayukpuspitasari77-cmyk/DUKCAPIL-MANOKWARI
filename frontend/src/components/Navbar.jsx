
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        const confirmLogout = window.confirm(
            "Apakah Anda yakin ingin keluar?"
        );

        if (confirmLogout) {
            logout();
            navigate("/login");
        }
    };

    return (
        <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
            <div className="container">

                <Link className="navbar-brand brand-logo" to="/beranda">
                    <i className="bi bi-building-fill-check me-2"></i>
                    DUKCAPIL KAB.MANOKWARI
                </Link>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarMenu"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div
                    className="collapse navbar-collapse"
                    id="navbarMenu"
                >
                    <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/beranda">
                                Beranda
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/dashboard">
                                Dashboard
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/status">
                                Status Pengajuan
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/riwayat">
                                Riwayat
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/profil">
                                <i className="bi bi-person-circle me-1"></i>
                                Profil
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <button
                                className="btn btn-danger btn-sm px-3"
                                onClick={handleLogout}
                            >
                                <i className="bi bi-box-arrow-right me-1"></i>
                                Logout
                            </button>
                        </li>

                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
