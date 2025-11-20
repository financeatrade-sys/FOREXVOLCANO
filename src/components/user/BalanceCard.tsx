import React from 'react';
import { IoCashOutline, IoWalletOutline, IoRibbonOutline } from 'react-icons/io5';

interface BalanceCardProps {
    title: string;
    amount: number;
    color: "blue" | "red" | "green";
}

const getIconAndColor = (color: BalanceCardProps['color']) => {
    switch (color) {
        case 'blue':
            return { icon: IoCashOutline, tailwind: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' };
        case 'red':
            return { icon: IoWalletOutline, tailwind: 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300' };
        case 'green':
            return { icon: IoRibbonOutline, tailwind: 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300' };
        default:
            return { icon: IoCashOutline, tailwind: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300' };
    }
};

const BalanceCard: React.FC<BalanceCardProps> = ({ title, amount, color }) => {
    const { icon: Icon, tailwind } = getIconAndColor(color);

    return (
        <div className="bg-white dark:bg-gray-800 shadow rounded-xl p-6 transition duration-300 hover:shadow-xl">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
                <div className={`p-2 rounded-full ${tailwind}`}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
            <p className="mt-1 text-3xl font-extrabold text-gray-900 dark:text-white">
                ${amount.toFixed(2)}
            </p>
        </div>
    );
};

export default BalanceCard;