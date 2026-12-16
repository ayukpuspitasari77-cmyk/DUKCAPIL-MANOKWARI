
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminRoute() {
    const { user, token, loading } = useAuth();

    if (loading) {
        return <p className="text-center mt-5">
            Memeriksa akun...
        </p>;
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "admin") {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
