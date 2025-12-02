'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { syncFirebaseUser } from '@/actions/auth-actions';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isPro: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    isPro: false,
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isPro, setIsPro] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                try {
                    const token = await firebaseUser.getIdToken();
                    const dbUser = await syncFirebaseUser(token);
                    setIsPro(dbUser?.isPro || false);
                } catch (error) {
                    console.error('Failed to sync user:', error);
                }
            } else {
                setUser(null);
                setIsPro(false);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, isPro }}>
            {children}
        </AuthContext.Provider>
    );
}
