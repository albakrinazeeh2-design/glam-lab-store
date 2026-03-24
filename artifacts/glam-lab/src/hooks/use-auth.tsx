import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface UserInfo {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "employee" | "customer";
}

interface AuthContextValue {
  user: UserInfo | null;
  token: string | null;
  login: (token: string, user: UserInfo) => void;
  logout: () => void;
  updateUser: (user: UserInfo) => void;
  isAdmin: boolean;
  isEmployee: boolean;
  isStaff: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
  isAdmin: false,
  isEmployee: false,
  isStaff: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("glamlab_token"));
  const [user, setUser] = useState<UserInfo | null>(() => {
    try {
      const raw = localStorage.getItem("glamlab_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (token) {
      fetch(`${import.meta.env.BASE_URL}api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data) {
            setUser(data);
            localStorage.setItem("glamlab_user", JSON.stringify(data));
          } else {
            logout();
          }
        })
        .catch(() => logout());
    }
  }, []);

  function login(newToken: string, newUser: UserInfo) {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("glamlab_token", newToken);
    localStorage.setItem("glamlab_user", JSON.stringify(newUser));
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("glamlab_token");
    localStorage.removeItem("glamlab_user");
    localStorage.removeItem("glamlab-admin-authenticated");
  }

  function updateUser(newUser: UserInfo) {
    setUser(newUser);
    localStorage.setItem("glamlab_user", JSON.stringify(newUser));
  }

  const isAdmin = user?.role === "admin";
  const isEmployee = user?.role === "employee";
  const isStaff = isAdmin || isEmployee;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, isAdmin, isEmployee, isStaff }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
