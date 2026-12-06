import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
  type LoginPayload,
  type RegisterPayload,
} from "../services/api";

export interface User {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  githubUsername?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      const savedToken = getStoredToken();
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();
        setUser(data.user ?? data);
      } catch {
        setStoredToken(null);
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function login(payload: LoginPayload) {
    const data = await loginUser(payload);
    const newToken = data.token || data.accessToken || null;
    if (newToken) {
      setStoredToken(newToken);
      setToken(newToken);
    }
    if (data.user) {
      setUser(data.user);
    } else if (newToken) {
      const me = await getCurrentUser();
      setUser(me.user ?? me);
    }
  }

  async function register(payload: RegisterPayload) {
    const data = await registerUser(payload);
    const newToken = data.token || data.accessToken || null;
    if (newToken) {
      setStoredToken(newToken);
      setToken(newToken);
    }
    if (data.user) {
      setUser(data.user);
    } else if (newToken) {
      const me = await getCurrentUser();
      setUser(me.user ?? me);
    }
  }

  function logout() {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}