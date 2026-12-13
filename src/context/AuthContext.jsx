import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USERS = [
  {
    id: 'u-admin',
    nama: 'Fadhilah Nurhidayah',
    email: 'fadhilahnurhidayah48@gmail.com',
    password: '123456',
    role: 'admin',
  },
  {
    id: 'u-mhs-1',
    nama: 'Andi',
    nim: '2024010001',
    email: 'andi@mhs.ac.id',
    password: 'mhs123',
    role: 'mahasiswa',
    mahasiswaId: 1,
  },
];

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('spk-users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(account => account.id === 'u-admin'
            ? {
                ...account,
                nama: 'Fadhilah Nurhidayah',
                email: 'fadhilahnurhidayah48@gmail.com',
                password: '123456',
              }
            : account);
        }
      }
    } catch {
      // ignore storage error
    }
    return DEFAULT_USERS;
  });

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('spk-session');
      if (!saved) return null;
      const session = JSON.parse(saved);
      return session?.id === 'u-admin'
        ? {
            ...session,
            nama: 'Fadhilah Nurhidayah',
            email: 'fadhilahnurhidayah48@gmail.com',
          }
        : session;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem('spk-users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('spk-session', JSON.stringify(user));
    } else {
      localStorage.removeItem('spk-session');
    }
  }, [user]);

  const login = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const found = users.find(
      u => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Email atau kata sandi tidak sesuai.' };
    }
    const sessionUser = {
      id: found.id,
      nama: found.nama,
      nim: found.nim || null,
      email: found.email,
      role: found.role,
      mahasiswaId: found.mahasiswaId || null,
    };
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const register = ({ nama, nim, email, password, mahasiswaId }) => {
    const cleanEmail = email.trim().toLowerCase();
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };
    }
    const newUser = {
      id: `u-${Date.now()}`,
      nama: nama.trim(),
      nim: nim?.trim() || '',
      email: cleanEmail,
      password,
      role: 'mahasiswa',
      mahasiswaId: mahasiswaId || null,
    };
    setUsers(prev => [...prev, newUser]);
    const sessionUser = {
      id: newUser.id,
      nama: newUser.nama,
      nim: newUser.nim,
      email: newUser.email,
      role: newUser.role,
      mahasiswaId: newUser.mahasiswaId,
    };
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const logout = () => {
    setUser(null);
  };

  const updateMahasiswaId = (mahasiswaId) => {
    setUser(prev => prev ? { ...prev, mahasiswaId } : prev);
    setUsers(prev => prev.map(account =>
      account.id === user?.id ? { ...account, mahasiswaId } : account
    ));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isMahasiswa: user?.role === 'mahasiswa',
        login,
        register,
        logout,
        updateMahasiswaId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}

