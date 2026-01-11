"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

interface AuthContextType {
    isLoggedIn: boolean;
    login: (email: string, pass: string) => boolean;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    const login = (email: string, pass: string) => {
        if (email === "akshaykalson@gmail.com" && pass === "password") {
            setIsLoggedIn(true);
            router.push("/dashboard");
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsLoggedIn(false);
        router.push("/");
    };

    useEffect(() => {
        // Simple protected route logic
        if (pathname.startsWith("/dashboard") && !isLoggedIn) {
            router.push("/");
        }
    }, [pathname, isLoggedIn]);

    return (
        <AuthContext.Provider value={{ isLoggedIn, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
