import { NextPage } from 'next';
import Head from 'next/head';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import useSWR from 'swr';
import { fetchPendingTransactions } from '../../firebase/walletQueries';
import { Transaction } from '../../types/transactions';
import { approveDeposit, rejectDeposit, approveWithdraw, rejectWithdraw, approveCreditTransfer, rejectCreditTransfer, approveBrokerLink } from '../../services/adminService';
import { fetchAllUsers } from '../../firebase/userQueries';
import { IoCheckmarkCircleOutline, IoCloseCircleOutline, IoLinkOutline } from 'react-icons/io5';

// Combined data fetching for both pending transactions and user details
const fetchAllAdminData = async () => {
    const [transactions, users] = await Promise.all([
        fetchPendingTransactions(),
        fetchAllUsers()
    ]);
    const usersMap = new Map(users.map(user => [user.uid, user]));
    return { transactions, usersMap };
};

const AdminTransactionsPage: NextPage = () => {
    const { data, isLoading, error, mutate } = useSWR('/api/admin/transactions', fetchAllAdminData, { refreshInterval: 15000 });
    const { transactions = [], usersMap = new Map() } = data || {};
    const pendingTx = transactions.filter(tx => tx.status === 'pending');

    const pendingBrokerLinks = Array.from(usersMap.values()).flatMap(user => 
        user.linkedBrokers
            .filter(b => b.status === 'pending')
            .map(broker => ({
                userId: user.uid,
                userName: user.name,
                accountNumber: broker.accountNumber,
                brokerId: broker.brokerId
            }))
    );

    const handleAction = async (tx: Transaction, action: 'approve' | 'reject') => {
        const user = usersMap.get(tx.userId);
        if (!user) return; 

        try {
            switch (tx.type) {
                case 'deposit':
                    action === 'approve' ? await approveDeposit(tx.id, tx.userId, tx.amount) : await rejectDeposit(tx.id);
                    break;
                case 'withdraw':
                    action === 'approve' ? await approveWithdraw(tx.id, tx.userId, tx.amount) : await rejectWithdraw(tx.id);
                    break;
                case 'credit_transfer':
                    action === 'approve' ? await approveCreditTransfer(tx.id, tx.userId, tx.amount) : await rejectCreditTransfer(tx.id);
                    break;
                default:
                    return;
            }
            mutate(); // Re-fetch data to update the pending list
        } catch (err: any) {
            alert(`Error ${action}ing ${tx.type}: ${err.message}`);
        }
    };

    const handleBrokerLinkAction = async (userId: string, accountNumber: string) => {
        try {
            await approveBrokerLink(userId, accountNumber);
            mutate(); // Re-fetch data
        } catch (err: any) {
            alert(`Error approving broker link: ${err.message}`);
        }
    };

    const getTransactionDetails = (tx: Transaction) => {
        switch (tx.type) {
            case 'deposit': return `From: ${tx.walletAddress || 'N/A'}`;
            case 'withdraw': return `To: ${tx.walletAddress || 'N/A'}`;
            case 'credit_transfer': return `To Broker Acc: ${tx.brokerAccountNumber || 'N/A'}`;
            default: return '';
        }
    };

    return (
        <DashboardLayout>
            <Head><title>Transaction Approvals | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">Pending Approvals</h1>

            <div className="bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2">Financial Transactions ({pendingTx.length})</h2>
                {isLoading && <p>Loading pending transactions...</p>}
                {error && <p className="text-red-500">Error loading data.</p>}

                {!isLoading && pendingTx.length === 0 && <p className='text-gray-500'>No pending financial transactions require review.</p>}

                <div className="overflow-x-auto mb-8">
                    {pendingTx.length > 0 && (
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead>
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {pendingTx.map((tx) => (
                                    <tr key={tx.id} className='hover:bg-gray-50 dark:hover:bg-gray-700/50'>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">{tx.type.replace('_', ' ').toUpperCase()}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm">{usersMap.get(tx.userId)?.name || 'Unknown User'}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-base font-semibold">${tx.amount.toFixed(2)}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{getTransactionDetails(tx)}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => handleAction(tx, 'approve')}
                                                className="text-green-600 hover:text-green-900 dark:hover:text-green-400"
                                                title="Approve"
                                            >
                                                <IoCheckmarkCircleOutline className='w-6 h-6 inline' />
                                            </button>
                                            <button 
                                                onClick={() => handleAction(tx, 'reject')}
                                                className="text-red-600 hover:text-red-900 dark:hover:text-red-400"
                                                title="Reject"
                                            >
                                                <IoCloseCircleOutline className='w-6 h-6 inline' />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table >
                    )}
                </div>

                <h2 className="text-xl font-semibold mb-4 border-b pb-2 flex items-center"><IoLinkOutline className='mr-2' /> Broker Link Approvals ({pendingBrokerLinks.length})</h2>
                
                {!isLoading && pendingBrokerLinks.length === 0 && <p className='text-gray-500'>No pending broker accounts require review.</p>}

                <div className="overflow-x-auto">
                    {pendingBrokerLinks.length > 0 && (
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead>
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account Number</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Broker ID</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {pendingBrokerLinks.map((link) => (
                                    <tr key={`${link.userId}-${link.accountNumber}`} className='hover:bg-gray-50 dark:hover:bg-gray-700/50'>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">{link.userName}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm">{link.accountNumber}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{link.brokerId}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button 
                                                onClick={() => handleBrokerLinkAction(link.userId, link.accountNumber)}
                                                className="text-green-600 hover:text-green-900 dark:hover:text-green-400"
                                                title="Approve Link"
                                            >
                                                <IoCheckmarkCircleOutline className='w-6 h-6 inline' />
                                            </button>
                                            <button 
                                                disabled 
                                                className="text-gray-400 dark:text-gray-600 cursor-not-allowed"
                                                title="Reject (Requires separate backend function)"
                                            >
                                                <IoCloseCircleOutline className='w-6 h-6 inline' />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminTransactionsPage;