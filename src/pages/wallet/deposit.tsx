import { NextPage } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { createDepositRequest } from '../../services/walletService';

const DepositPage: NextPage = () => {
    const { appUser, loading } = useAuth();
    const [amount, setAmount] = useState(0);
    const [currency, setCurrency] = useState<'USDT' | 'USDC'>('USDT');
    const [walletAddress, setWalletAddress] = useState('');
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Mock constants (In production, these would be fetched from admin settings)
    const TARGET_DEPOSIT_ADDRESS = "0xAbCd...TargetWalletAddress"; 

    if (loading || !appUser) return <DashboardLayout>Loading...</DashboardLayout>;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsLoading(true);

        try {
            if (amount <= 0) throw new Error("Deposit amount must be greater than zero.");
            if (!walletAddress) throw new Error("Please provide your source wallet address.");

            await createDepositRequest(appUser.uid, amount, currency, walletAddress);
            
            setStatusMessage({ 
                type: 'success', 
                message: `Deposit request for $${amount.toFixed(2)} ${currency} submitted. Please transfer funds to the target address, and wait for admin approval.` 
            });
            setAmount(0);
            setWalletAddress('');

        } catch (error: any) {
            console.error("Deposit Error:", error);
            setStatusMessage({ type: 'error', message: error.message || "Failed to submit deposit request." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <Head><title>Deposit Funds | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">Deposit Funds (Crypto)</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Deposit Form */}
                <div className="bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-4">New Deposit Request</h2>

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
                            <label className="block text-sm font-medium mb-1">Currency</label>
                            <select
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value as 'USDT' | 'USDC')}
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                            >
                                <option value="USDT">USDT (Tether)</option>
                                <option value="USDC">USDC (Coinbase USD Coin)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Amount</label>
                            <input
                                type="number"
                                value={amount || ''}
                                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                                min="1"
                                step="any"
                                placeholder="Amount in USD stablecoin"
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Your Crypto Wallet Address (Source)</label>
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
                            disabled={isLoading || amount <= 0 || !walletAddress}
                            className="w-full bg-red-600 text-white p-2 rounded hover:bg-red-700 disabled:bg-gray-400 mt-4"
                        >
                            {isLoading ? 'Requesting...' : 'Request Deposit Approval'}
                        </button>
                    </form>
                </div>

                {/* Deposit Details/Instructions */}
                <div className="bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500 rounded-xl p-6 h-fit">
                    <h2 className="text-xl font-semibold mb-4 text-red-700 dark:text-red-300">Deposit Instructions</h2>
                    <p className="mb-4 text-gray-700 dark:text-gray-300">
                        1. **Transfer Funds:** Please send the exact amount of {currency} you specified to the address below.
                    </p>
                    <div className="bg-white dark:bg-gray-900 p-3 rounded-lg font-mono text-sm break-all mb-4">
                        {TARGET_DEPOSIT_ADDRESS}
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        2. **Verification:** Funds will be credited to your **Cash Balance** after admin verifies the transfer on the blockchain. This process may take up to 3 hours.
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default DepositPage;