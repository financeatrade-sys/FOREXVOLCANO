import React, { ReactNode } from 'react';
import Sidebar from '../navigation/Sidebar';
import Header from '../navigation/Header';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';

interface DashboardLayoutProps {
    children: ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
    const { appUser, loading } = useAuth();
    const router = useRouter();

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">Loading Application...</div>;
    }

    // Redirect unauthenticated users
    if (!appUser && !router.pathname.startsWith('/auth')) {
        router.push('/auth/login');
        return null;
    }

    // Basic admin protection (for admin routes)
    if (appUser && router.pathname.startsWith('/admin') && !appUser.isAdmin) {
        router.push('/user/dashboard');
        return null;
    }

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
            <Sidebar isAdmin={appUser?.isAdmin || false} />
            
            <div className="flex flex-col flex-1 overflow-hidden">
                <Header userName={appUser?.name || 'Guest'} />
                
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;