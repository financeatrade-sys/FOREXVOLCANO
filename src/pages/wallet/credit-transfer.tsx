import { NextPage } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { createCreditTransferRequest } from '../../services/creditService';
import { IoAlertCircleOutline, IoCheckmarkCircleOutline } from 'react-icons/io5';

const CreditTransferPage: NextPage = () => {
    const { appUser, loading, refreshUser } = useAuth();
    const [amount, setAmount] = useState(0);
    const [selectedBrokerAccount, setSelectedBrokerAccount] = useState('');
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    if (loading || !appUser) return <DashboardLayout>Loading...</DashboardLayout>;

    const availableCredit = appUser.creditBalance;
    const approvedBrokers = appUser.linkedBrokers.filter(b => b.status === 'approved');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsLoading(true);

        try {
            if (amount <= 0 || amount > availableCredit) {
                throw new Error("Invalid amount or insufficient credit balance.");
            }
            if (!selectedBrokerAccount) {
                throw new Error("Please select a broker account.");
            }

            await createCreditTransferRequest(appUser, amount, selectedBrokerAccount);
            
            setStatusMessage({ 
                type: 'success', 
                message: `Credit transfer request for $${amount.toFixed(2)} submitted to ${selectedBrokerAccount}. Awaiting admin approval.` 
            });
            setAmount(0);

        } catch (error: any) {
            console.error("Credit Transfer Error:", error);
            setStatusMessage({ type: 'error', message: error.message || "Failed to submit credit transfer request." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <Head><title>Credit Transfer | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">Trading Credit Transfer</h1>

            <div className="max-w-xl bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                <p className="mb-4 text-lg font-medium">
                    Available Trading Credit: <span className="text-green-600 dark:text-green-400">${availableCredit.toFixed(2)}</span>
                </p>

                {approvedBrokers.length === 0 && (
                    <div className="flex items-center p-3 mb-4 rounded bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">
                        <IoAlertCircleOutline className="w-5 h-5 mr-2 flex-shrink-0" />
                        <p className="text-sm">You cannot transfer credit until you have at least one **approved** linked broker account.</p>
                    </div>
                )}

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
                        <label className="block text-sm font-medium mb-1">Select Approved Broker Account</label>
                        <select
                            value={selectedBrokerAccount}
                            onChange={(e) => setSelectedBrokerAccount(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                            disabled={approvedBrokers.length === 0}
                            required
                        >
                            <option value="">-- Select Account --</option>
                            {approvedBrokers.map(broker => (
                                <option key={broker.accountNumber} value={broker.accountNumber}>
                                    {broker.accountNumber} (Approved)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Amount to Transfer</label>
                        <input
                            type="number"
                            value={amount || ''}
                            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                            min="0.01"
                            max={availableCredit}
                            step="any"
                            placeholder="Enter amount"
                            className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                            required
                        />
                    </div>

                    <div className='p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm flex items-start'>
                         <IoCheckmarkCircleOutline className='w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-0.5' />
                         <p>
                             **Credit Withdrawal Rule**: To withdraw the credit itself (not just the profits made from trading it), you must complete **2 Standard Lots** of trading volume for every **$100** of frozen funds.
                         </p>
                     </div>

                    <button
                        type="submit"
                        disabled={isLoading || amount <= 0 || amount > availableCredit || approvedBrokers.length === 0}
                        className="w-full bg-red-600 text-white p-2 rounded hover:bg-red-700 disabled:bg-gray-400 mt-4"
                    >
                        {isLoading ? 'Requesting Transfer...' : 'Request Credit Transfer'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default CreditTransferPage;