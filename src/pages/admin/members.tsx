import { NextPage } from 'next';
import Head from 'next/head';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import useSWR from 'swr';
import { fetchAllUsers } from '../../firebase/userQueries';
import { IoMailOutline } from 'react-icons/io5';

const AdminMembersPage: NextPage = () => {
    const { data: users = [], isLoading, error } = useSWR('/api/admin/all-users', fetchAllUsers, { refreshInterval: 60000 });

    return (
        <DashboardLayout>
            <Head><title>Manage Members | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">System Members ({users.length})</h1>

            <div className="bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                {isLoading && <p>Loading users...</p>}
                {error && <p className="text-red-500">Error loading users.</p>}

                {!isLoading && !error && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead>
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name / UID</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balances (C/F/Cr)</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brokers (Approved/Pending)</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Freeze Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {users.map((user) => (
                                    <tr key={user.uid} className='hover:bg-gray-50 dark:hover:bg-gray-700/50'>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                            <p className='text-gray-900 dark:text-white'>{user.name} {user.isAdmin && <span className='text-xs bg-red-100 text-red-700 px-2 rounded-full'>ADMIN</span>}</p>
                                            <p className='text-xs text-gray-500 dark:text-gray-400 flex items-center'><IoMailOutline className='mr-1' /> {user.email}</p>
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            <p><span className='text-blue-500 font-semibold'>${user.cashBalance.toFixed(0)}</span> / <span className='text-red-500 font-semibold'>${user.freezedBalance.toFixed(0)}</span> / <span className='text-green-500 font-semibold'>${user.creditBalance.toFixed(0)}</span></p>
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {user.linkedBrokers.filter(b => b.status === 'approved').length} Approved, {user.linkedBrokers.filter(b => b.status === 'pending').length} Pending
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                                            {user.currentFreeze?.unfreezeRequestedAt ? (
                                                <span className='text-yellow-600 dark:text-yellow-400'>Hold Pending</span>
                                            ) : user.freezedBalance > 0 ? (
                                                <span className='text-red-600 dark:text-red-400'>Active</span>
                                            ) : (
                                                <span className='text-gray-500 dark:text-gray-500'>None</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AdminMembersPage;