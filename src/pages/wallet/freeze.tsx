import { NextPage } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { executeFreeze } from '../../services/freezeService';
import { SystemSettings } from '../../types/admin'; 
import { IoAlertCircleOutline } from 'react-icons/io5';

// Mock settings (should be fetched via an admin service/query in a real application)
const MOCK_SETTINGS: SystemSettings = {
    monthlyCreditRate: 0.10,
    instantCreditRate: 0.10,
    unfreezeHoldDays: 30,
    creditWithdrawLotRequirement: 2
};

const FreezePage: NextPage = () => {
    const { appUser, loading, refreshUser } = useAuth();
    const [amount, setAmount] = useState(0);
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    if (loading || !appUser) return <DashboardLayout>Loading...</DashboardLayout>;

    const availableCash = appUser.cashBalance;
    const isUnfreezePending = appUser.currentFreeze?.unfreezeRequestedAt;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsLoading(true);

        try {
            if (amount <= 0 || amount > availableCash) {
                throw new Error("Invalid amount or insufficient cash balance.");
            }

            await executeFreeze(appUser, amount, MOCK_SETTINGS); 
            await refreshUser(); 

            setStatusMessage({ 
                type: 'success', 
                message: `Successfully froze $${amount}. You received $${(amount * MOCK_SETTINGS.instantCreditRate).toFixed(2)} instant credit!` 
            });
            setAmount(0);

        } catch (error: any) {
            console.error("Freeze Error:", error);
            setStatusMessage({ type: 'error', message: error.message || "Failed to process freeze." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <Head><title>Freeze Funds | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">Fund Freeze</h1>

            <div className="max-w-xl bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                <p className="mb-4 text-lg font-medium">
                    Available Cash Balance: <span className="text-blue-600 dark:text-blue-400">${availableCash.toFixed(2)}</span>
                </p>

                {isUnfreezePending && (
                    <div className="flex items-center p-3 mb-4 rounded bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300">
                        <IoAlertCircleOutline className="w-5 h-5 mr-2 flex-shrink-0" />
                        <p className="text-sm">You currently have an **Unfreeze Request Pending**. New funds cannot be frozen until the hold period completes.</p>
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
                        <label className="block text-sm font-medium mb-1">Amount to Freeze</label>
                        <input
                            type="number"
                            value={amount || ''}
                            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                            min="0.01"
                            max={availableCash}
                            step="any"
                            placeholder="Enter amount"
                            className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                            required
                        />
                    </div>
                    
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm">
                        <p className='font-semibold'>Credit Projection:</p>
                        <p className='text-green-600 dark:text-green-400'>Instant Credit: ${(amount * MOCK_SETTINGS.instantCreditRate).toFixed(2)}</p>
                        <p className='text-gray-500 dark:text-gray-400'>Monthly Credit: ${(amount * MOCK_SETTINGS.monthlyCreditRate).toFixed(2)} for 12 months</p>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || amount <= 0 || amount > availableCash || isUnfreezePending}
                        className="w-full bg-red-600 text-white p-2 rounded hover:bg-red-700 disabled:bg-gray-400 mt-4"
                    >
                        {isLoading ? 'Processing Freeze...' : `Freeze $${amount.toFixed(2)}`}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default FreezePage;