import { NextPage } from 'next';
import Head from 'next/head';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { IoPeopleOutline, IoWalletOutline, IoRibbonOutline, IoCashOutline, IoLinkOutline } from 'react-icons/io5';
import useSWR from 'swr';
import { fetchAllUsers } from '../../firebase/userQueries';
import { fetchPendingTransactions } from '../../firebase/walletQueries';

// Helper component for statistics
interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ElementType;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white dark:bg-gray-800 shadow rounded-xl p-6 flex items-center justify-between">
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
    </div>
);

// Fetchers
const fetchUsers = () => fetchAllUsers();
const fetchPendingTx = () => fetchPendingTransactions();


const AdminDashboard: NextPage = () => {
    const { data: users = [], isLoading: usersLoading } = useSWR('/api/admin/users', fetchUsers, { refreshInterval: 60000 });
    const { data: pendingTx = [], isLoading: txLoading } = useSWR('/api/admin/pending-tx', fetchPendingTx, { refreshInterval: 15000 });

    // Calculate Global Statistics
    const totalCash = users.reduce((sum, user) => sum + user.cashBalance, 0);
    const totalFreezed = users.reduce((sum, user) => sum + user.freezedBalance, 0);
    const totalCredit = users.reduce((sum, user) => sum + user.creditBalance, 0);

    const pendingDeposits = pendingTx.filter(tx => tx.type === 'deposit').length;
    const pendingWithdrawals = pendingTx.filter(tx => tx.type === 'withdraw').length;
    const pendingCreditTransfers = pendingTx.filter(tx => tx.type === 'credit_transfer').length;
    const pendingBrokerLinks = users.filter(user => user.linkedBrokers.some(b => b.status === 'pending')).length;

    return (
        <DashboardLayout>
            <Head><title>Admin Dashboard | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-8">System Overview</h1>

            {/* Global Financial Statistics */}
            <h2 className="text-xl font-semibold mb-4">Global Balances</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                <StatCard 
                    title="Total Users" 
                    value={usersLoading ? '...' : users.length} 
                    icon={IoPeopleOutline} 
                    color="bg-red-500"
                />
                 <StatCard 
                    title="Total Cash Pool" 
                    value={usersLoading ? '...' : `$${totalCash.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    icon={IoCashOutline} 
                    color="bg-blue-500"
                />
                <StatCard 
                    title="Total Freezed Funds" 
                    value={usersLoading ? '...' : `$${totalFreezed.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    icon={IoWalletOutline} 
                    color="bg-red-700"
                />
                <StatCard 
                    title="Total Trading Credit" 
                    value={usersLoading ? '...' : `$${totalCredit.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                    icon={IoRibbonOutline} 
                    color="bg-green-500"
                />
            </div>

            {/* Pending Transactions Summary */}
            <h2 className="text-xl font-semibold mb-4">Pending Approvals ({txLoading ? '...' : pendingTx.length + pendingBrokerLinks})</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard 
                    title="Pending Deposits" 
                    value={txLoading ? '...' : pendingDeposits} 
                    icon={IoCashOutline} 
                    color="bg-yellow-500"
                />
                <StatCard 
                    title="Pending Withdrawals" 
                    value={txLoading ? '...' : pendingWithdrawals} 
                    icon={IoWalletOutline} 
                    color="bg-purple-500"
                />
                <StatCard 
                    title="Pending Credit Transfers" 
                    value={txLoading ? '...' : pendingCreditTransfers} 
                    icon={IoRibbonOutline} 
                    color="bg-indigo-500"
                />
                <StatCard 
                    title="Pending Broker Links" 
                    value={usersLoading ? '...' : pendingBrokerLinks} 
                    icon={IoLinkOutline} 
                    color="bg-teal-500"
                />
            </div>
        </DashboardLayout>
    );
};

export default AdminDashboard;