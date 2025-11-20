import React from 'react';
import { IoPersonCircleOutline } from 'react-icons/io5';

interface HeaderProps {
    userName: string;
}

const Header: React.FC<HeaderProps> = ({ userName }) => {
    return (
        <header className="flex justify-end items-center h-16 bg-white dark:bg-gray-800 shadow-sm px-6 border-b dark:border-gray-700">
            <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-200">
                <IoPersonCircleOutline className="w-6 h-6" />
                <span className="font-medium">{userName}</span>
            </div>
        </header>
    );
};

export default Header;