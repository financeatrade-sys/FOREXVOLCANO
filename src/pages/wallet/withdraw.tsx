import { NextPage } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { createWithdrawRequest } from '../../services/walletService';

const WithdrawPage: NextPage = () => {
    const { appUser, loading, refreshUser } = useAuth();
    const [amount, setAmount] = useState(0);
    const [walletAddress, setWalletAddress] = useState('');
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    if (loading || !appUser) return <DashboardLayout>Loading...</DashboardLayout>;
    
    const availableBalance = appUser.cashBalance;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsLoading(true);

        try {
            if (amount <= 0 || amount > availableBalance) {
                throw new Error("Invalid amount. Check your available cash balance.");
            }
            if (!walletAddress) throw new Error("Destination wallet address is required.");

            await createWithdrawRequest(appUser.uid, amount, walletAddress, availableBalance);
            
            setStatusMessage({ 
                type: 'success', 
                message: `Withdrawal request for $${amount.toFixed(2)} submitted. Awaiting admin approval and transfer.` 
            });
            setAmount(0);
            setWalletAddress('');

        } catch (error: any) {
            console.error("Withdraw Error:", error);
            setStatusMessage({ type: 'error', message: error.message || "Failed to submit withdrawal request." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <Head><title>Withdraw Funds | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">Withdraw Funds (Cash Balance)</h1>

            <div className="max-w-xl bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                <p className="mb-4 text-lg font-medium">
                    Available Cash Balance: <span className="text-blue-600 dark:text-blue-400">${availableBalance.toFixed(2)}</span>
                </p>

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
                        <label className="block text-sm font-medium mb-1">Amount to Withdraw</label>
                        <input
                            type="number"
                            value={amount || ''}
                            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                            min="0.01"
                            max={availableBalance}
                            step="any"
                            placeholder="Enter amount"
                            className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Destination Crypto Wallet Address</label>
                        <input
                            type="text"
                            value={walletAddress}
                            onChange={(e) => setWalletAddress(e.target.value)}
                            placeholder="e.g., 0x..."
                            className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || amount <= 0 || amount > availableBalance}
                        className="w-full bg-red-600 text-white p-2 rounded hover:bg-red-700 disabled:bg-gray-400 mt-4"
                    >
                        {isLoading ? 'Requesting...' : 'Request Withdrawal'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default WithdrawPage;