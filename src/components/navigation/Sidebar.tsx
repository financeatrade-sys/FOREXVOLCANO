import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { IoHomeOutline, IoWalletOutline, IoPeopleOutline, IoSettingsOutline, IoLogOutOutline, IoLinkOutline, IoServerOutline } from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
    isAdmin: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isAdmin }) => {
    const router = useRouter();
    const { logout } = useAuth();
    
    const navItems = [
        { name: 'Dashboard', href: isAdmin ? '/admin/dashboard' : '/user/dashboard', icon: IoHomeOutline },
        { name: 'Wallet', href: '/wallet/deposit', icon: IoWalletOutline },
        { name: 'Brokers', href: '/brokers/link', icon: IoLinkOutline },
    ];

    const adminItems = [
        { name: 'Members', href: '/admin/members', icon: IoPeopleOutline },
        { name: 'Transactions', href: '/admin/transactions', icon: IoServerOutline },
        { name: 'Settings', href: '/admin/settings', icon: IoSettingsOutline },
    ];

    return (
        <div className="w-64 flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
            <div className="p-6 text-2xl font-bold text-red-600 dark:text-red-500 border-b dark:border-gray-700">
                🌋 ForexVolcano
            </div>
            
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = router.pathname.startsWith(item.href.replace(/\/\w+$/, '')); // Highlights based on major path
                    return (
                        <Link key={item.name} href={item.href} legacyBehavior>
                            <a className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                                isActive ? 'bg-red-500 text-white shadow-md' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                            }`}>
                                <Icon className="w-5 h-5" />
                                <span>{item.name}</span>
                            </a>
                        </Link>
                    );
                })}
                
                {isAdmin && (
                    <>
                        <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700 text-gray-500 text-sm font-semibold uppercase">Admin Panel</div>
                        {adminItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = router.pathname.startsWith(item.href);
                            return (
                                <Link key={item.name} href={item.href} legacyBehavior>
                                    <a className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                                        isActive ? 'bg-red-500 text-white shadow-md' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`}>
                                        <Icon className="w-5 h-5" />
                                        <span>{item.name}</span>
                                    </a>
                                </Link>
                            );
                        })}
                    </>
                )}
            </nav>
            
            <div className="p-4 border-t dark:border-gray-700">
                <button
                    onClick={logout}
                    className="w-full flex items-center justify-center space-x-3 p-3 rounded-lg text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                    <IoLogOutOutline className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;