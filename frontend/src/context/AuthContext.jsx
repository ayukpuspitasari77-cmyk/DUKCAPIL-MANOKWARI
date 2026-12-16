
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(
        localStorage.getItem("token")
    );
    const [loading, setLoading] = useState(true);

    // Memeriksa login ketika aplikasi dibuka
    useEffect(() => {
        const checkLogin = async () => {
            const savedToken = localStorage.getItem("token");

            if (!savedToken) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/profile");

                setUser(response.data.user);
                setToken(savedToken);

            } catch (error) {
                localStorage.removeItem("token");
                setToken(null);
                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        checkLogin();
    }, []);

    // Login masyarakat
    const login = async (nama_lengkap, password) => {
        const response = await api.post("/auth/login", {
            nama_lengkap,
            password
        });

        const { token: newToken, user: newUser } = response.data;

        localStorage.setItem("token", newToken);

        setToken(newToken);
        setUser(newUser);

        return response.data;
    };

    // Menyimpan sesi login admin
    const setSession = (newToken, newUser) => {
        localStorage.setItem("token", newToken);

        setToken(newToken);
        setUser(newUser);
    };

    // Registrasi masyarakat
    const register = async (data) => {
        const response = await api.post(
            "/auth/register",
            data
        );

        return response.data;
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                login,
                setSession,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
