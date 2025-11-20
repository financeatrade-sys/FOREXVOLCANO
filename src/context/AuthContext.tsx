import React, { createContext, useState, useEffect, useContext, ReactNode } from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { auth } from "../firebase/config";
import { User } from "../types/user";
import { fetchUser } from "../firebase/userQueries";
import { logoutUser } from "../services/authService"; // Use the service method

interface AuthContextType {
    currentUser: FirebaseUser | null;
    appUser: User | null;
    loading: boolean;
    refreshUser: () => Promise<void>; // Added utility for refreshing user data
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
    const [appUser, setAppUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = async (uid: string = currentUser?.uid): Promise<void> => {
        if (!uid) return;
        const userData = await fetchUser(uid);
        setAppUser(userData);
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);
            if (user) {
                // Fetch full User data from Firestore
                await refreshUser(user.uid);
            } else {
                setAppUser(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        appUser,
        loading,
        refreshUser,
        logout: logoutUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};