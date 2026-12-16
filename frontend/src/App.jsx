
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Login from "./pages/user/Login";
import Register from "./pages/user/Register";
import Dashboard from "./pages/user/Dashboard";
import Beranda from "./pages/user/Beranda";
import Layanan from "./pages/user/Layanan";
import StatusPengajuan from "./pages/user/StatusPengajuan";
import Riwayat from "./pages/user/Riwayat";
import DetailPengajuan from "./pages/user/DetailPengajuan";
import Profil from "./pages/user/Profil";
import PerbaikanDokumen from "./pages/user/PerbaikanDokumen";


import LoginAdmin from "./pages/admin/LoginAdmin";
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import PengajuanAdmin from "./pages/admin/PengajuanAdmin";
import DetailAdmin from "./pages/admin/DetailAdmin";
import PenggunaAdmin from "./pages/admin/PenggunaAdmin";

import AdminRoute from "./components/admin/AdminRoute";
import AdminLayout from "./components/admin/AdminLayout";

// Layout halaman masyarakat
const UserLayout = () => {
    return (
        <>
            <Navbar />

            <main className="main-content">
                <Outlet />
            </main>

            <Footer />
        </>
    );
};

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>

                <Routes>

                    {/* Halaman publik */}
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    {/* Halaman khusus masyarakat */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<UserLayout />}>

                            <Route
                                path="/dashboard"
                                element={<Dashboard />}
                            />

                            <Route
                                path="/beranda"
                                element={<Beranda />}
                            />

                            <Route
                                path="/layanan/:id"
                                element={<Layanan />}
                            />

                            <Route
                                path="/status"
                                element={<StatusPengajuan />}
                            />

                            <Route
                                path="/riwayat"
                                element={<Riwayat />}
                            />

                            <Route
                                path="/pengajuan/:id"
                                element={<DetailPengajuan />}
                            />

                            <Route
                                path="/pengajuan/:id/perbaikan"
                                element={<PerbaikanDokumen />}
                            />

                            <Route
                                path="/profil"
                                element={<Profil />}
                            />

                        </Route>
                    </Route>

                    {/* Halaman tidak ditemukan */}
                    <Route
                        path="*"
                        element={
                            <div className="container text-center py-5">
                                <h2>404</h2>
                                <p>Halaman tidak ditemukan.</p>
                            </div>
                        }
                    />

                    {/* HALAMAN LOGIN ADMIN */}
                    <Route path="/admin/login" element={<LoginAdmin />} />

                    {/* HALAMAN YANG HANYA DAPAT DIAKSES ADMIN */}
                    <Route element={<AdminRoute />}>
                      <Route element={<AdminLayout />}>
                        <Route
                          path="/admin/dashboard"
                          element={<DashboardAdmin />}
                        />

                        <Route
                          path="/admin/pengajuan"
                          element={<PengajuanAdmin />}
                        />

                        <Route
                          path="/admin/pengajuan/:id"
                          element={<DetailAdmin />}
                        />

                        <Route
                          path="/admin/pengguna"
                          element={<PenggunaAdmin />}
                        />
                      </Route>
                    </Route>


                </Routes>

            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
