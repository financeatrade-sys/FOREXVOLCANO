import { NextPage } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { submitBrokerLink } from '../../services/brokersService';
import { Broker } from '../../types/brokers';

// Mock list of supported brokers (should be fetched from Firestore settings/admin endpoint in production)
const MOCK_BROKERS: Broker[] = [
    { id: 'broker_a', name: 'FXPro Global', affiliateLink: 'https://fxpro.com/affiliate-a' },
    { id: 'broker_b', name: 'IC Markets', affiliateLink: 'https://icmarkets.com/affiliate-b' },
    { id: 'broker_c', name: 'Pepperstone', affiliateLink: 'https://pepperstone.com/affiliate-c' },
];

const BrokerLinkPage: NextPage = () => {
    const { appUser, loading, refreshUser } = useAuth();
    const [selectedBrokerId, setSelectedBrokerId] = useState(MOCK_BROKERS[0].id);
    const [accountNumber, setAccountNumber] = useState('');
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    if (loading || !appUser) return <DashboardLayout>Loading...</DashboardLayout>;

    const selectedBroker = MOCK_BROKERS.find(b => b.id === selectedBrokerId);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsLoading(true);

        try {
            if (!selectedBroker) throw new Error("Please select a valid broker.");
            
            await submitBrokerLink(appUser, selectedBrokerId, accountNumber);
            await refreshUser(); // Update context with new pending link

            setStatusMessage({ type: 'success', message: `Broker account ${accountNumber} submitted for approval. This may take up to 24 hours.` });
            setAccountNumber('');
        } catch (error: any) {
            console.error("Broker Link Error:", error);
            setStatusMessage({ type: 'error', message: error.message || "Failed to submit broker link." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <Head><title>Link Broker Account | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">Link Broker Account</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Broker Submission Form */}
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 shadow rounded-xl p-6 h-fit">
                    <h2 className="text-xl font-semibold mb-4">New Account Link</h2>
                    
                    {statusMessage && (
                        <div className={`p-3 mb-4 rounded text-sm ${
                            statusMessage.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' :
                            'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                        }`}>
                            {statusMessage.message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="broker" className="block text-sm font-medium mb-1">Select Broker</label>
                            <select
                                id="broker"
                                value={selectedBrokerId}
                                onChange={(e) => setSelectedBrokerId(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            >
                                {MOCK_BROKERS.map(broker => (
                                    <option key={broker.id} value={broker.id}>{broker.name}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label htmlFor="accountNumber" className="block text-sm font-medium mb-1">Trading Account Number</label>
                            <input
                                id="accountNumber"
                                type="text"
                                value={accountNumber}
                                onChange={(e) => setAccountNumber(e.target.value)}
                                placeholder="e.g., 1234567"
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            />
                        </div>

                        {selectedBroker && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 pt-2">
                                New to this broker? Ensure you sign up via the affiliate link first: 
                                <a href={selectedBroker.affiliateLink} target="_blank" rel="noopener noreferrer" className='text-blue-500 hover:underline ml-1'>
                                    {selectedBroker.name} Link <IoOpenOutline className='inline w-3 h-3' />
                                </a>
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading || !accountNumber || !selectedBrokerId}
                            className="w-full bg-red-600 text-white p-2 rounded hover:bg-red-700 disabled:bg-gray-400 mt-4"
                        >
                            {isLoading ? 'Submitting...' : 'Submit for Approval'}
                        </button>
                    </form>
                </div>

                {/* Status/Current Accounts */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-4">Your Linked Accounts ({appUser.linkedBrokers.length})</h2>
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead>
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account #</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Broker</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {appUser.linkedBrokers.map((account) => {
                                    const brokerName = MOCK_BROKERS.find(b => b.id === account.brokerId)?.name || account.brokerId;
                                    return (
                                        <tr key={account.accountNumber} className='hover:bg-gray-50 dark:hover:bg-gray-700/50'>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">{account.accountNumber}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{brokerName}</td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    account.status === 'approved' ? 'bg-green-100 text-green-800' : 
                                                    account.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                    {account.status.toUpperCase()}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default BrokerLinkPage;