import { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import BalanceCard from '../../components/user/BalanceCard';
import { IoOpenOutline } from 'react-icons/io5';
import { fetchUserTransactions } from '../../firebase/walletQueries';
import { Transaction } from '../../types/transactions';
import useSWR from 'swr'; // A hook for data fetching

// Simple SWR fetcher
const fetcher = ([url, uid]: [string, string]) => fetchUserTransactions(uid);

const UserDashboard: NextPage = () => {
    const { appUser, loading } = useAuth();
    const router = useRouter();

    const { data: transactions = [], error: txError, isLoading: txLoading } = useSWR(
        appUser ? ['/api/transactions', appUser.uid] : null, 
        fetcher,
        { refreshInterval: 60000 } // Refresh transaction data every minute
    );

    if (loading) return <DashboardLayout>Loading...</DashboardLayout>;

    if (!appUser) {
        router.push('/auth/login');
        return null;
    }

    const recentTransactions = transactions.slice(0, 5); // Show only 5 recent

    return (
        <DashboardLayout>
            <Head>
                <title>User Dashboard | ForexVolcano</title>
            </Head>

            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-8">
                Welcome, {appUser.name.split(' ')[0]}!
            </h1>

            {/* Balances Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <BalanceCard title="Cash Balance (USDT/USDC)" amount={appUser.cashBalance} color="blue" />
                <BalanceCard title="Freezed Balance" amount={appUser.freezedBalance} color="red" />
                <BalanceCard title="Trading Credit" amount={appUser.creditBalance} color="green" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Linked Brokers Section */}
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Linked Brokers</h2>
                    <div className="space-y-3">
                        {appUser.linkedBrokers.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400">
                                No brokers linked yet. <a onClick={() => router.push('/brokers/link')} className="text-red-500 cursor-pointer hover:underline">Link now.</a>
                            </p>
                        ) : (
                            appUser.linkedBrokers.map((broker) => (
                                <div key={broker.accountNumber} className="flex justify-between items-center p-3 border border-gray-100 dark:border-gray-700 rounded-lg">
                                    <div>
                                        <p className="font-semibold">{broker.accountNumber}</p>
                                        <p className="text-xs text-gray-500">Broker ID: {broker.brokerId}</p>
                                    </div>
                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                        broker.status === 'approved' ? 'bg-green-100 text-green-800' : 
                                        broker.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {broker.status.toUpperCase()}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Transaction History Section */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Recent Transactions</h2>
                        <button 
                            onClick={() => router.push('/user/transactions')} // Placeholder route for full history
                            className="text-sm text-red-600 dark:text-red-400 hover:text-red-500 flex items-center"
                        >
                            View All <IoOpenOutline className='ml-1 w-4 h-4' />
                        </button>
                    </div>

                    {txLoading ? (
                        <p className='text-gray-500'>Loading transactions...</p>
                    ) : txError ? (
                        <p className='text-red-500'>Error loading history.</p>
                    ) : recentTransactions.length === 0 ? (
                        <p className='text-gray-500 dark:text-gray-400'>No recent transactions found.</p>
                    ) : (
                        <ul className='divide-y divide-gray-200 dark:divide-gray-700'>
                            {recentTransactions.map((tx: Transaction) => (
                                <li key={tx.id} className="flex justify-between items-center py-3">
                                    <div className='flex items-center space-x-3'>
                                        <span className={`px-2 py-1 text-xs font-medium rounded-md ${
                                            tx.type === 'deposit' ? 'bg-blue-100 text-blue-800' :
                                            tx.type === 'withdraw' ? 'bg-purple-100 text-purple-800' :
                                            tx.type === 'freeze' ? 'bg-red-100 text-red-800' :
                                            tx.type === 'credit_transfer' ? 'bg-green-100 text-green-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {tx.type.replace('_', ' ').toUpperCase()}
                                        </span>
                                        <p className="text-gray-700 dark:text-gray-300 font-medium">
                                            {tx.amount.toFixed(2)}
                                        </p>
                                    </div>
                                    <div className='text-right'>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {new Date(tx.timestamp).toLocaleDateString()}
                                        </p>
                                        <p className={`text-xs font-semibold ${
                                            tx.status === 'approved' ? 'text-green-600' : 
                                            tx.status === 'pending' ? 'text-yellow-600' :
                                            'text-red-600'
                                        }`}>
                                            {tx.status.toUpperCase()}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

        </DashboardLayout>
    );
};

export default UserDashboard;