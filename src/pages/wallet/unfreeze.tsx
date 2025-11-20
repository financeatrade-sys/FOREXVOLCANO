import { NextPage } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { requestUnfreeze } from '../../services/freezeService';
import { IoAlertCircleOutline, IoCalendarOutline } from 'react-icons/io5';
import { formatDistanceToNow, addDays } from 'date-fns';

const UnfreezePage: NextPage = () => {
    const { appUser, loading, refreshUser } = useAuth();
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Mock settings
    const UNFREEZE_HOLD_DAYS = 30;

    if (loading || !appUser) return <DashboardLayout>Loading...</DashboardLayout>;
    
    const frozenBalance = appUser.freezedBalance;
    const isFrozen = frozenBalance > 0;
    const unfreezeRequestedAt = appUser.currentFreeze?.unfreezeRequestedAt;

    const handleUnfreezeRequest = async () => {
        setStatusMessage(null);
        setIsLoading(true);

        try {
            await requestUnfreeze(appUser);
            await refreshUser();

            setStatusMessage({ 
                type: 'success', 
                message: `Unfreeze initiated! Your funds will be returned to your cash balance after the ${UNFREEZE_HOLD_DAYS}-day holding period.` 
            });

        } catch (error: any) {
            console.error("Unfreeze Error:", error);
            setStatusMessage({ type: 'error', message: error.message || "Failed to submit unfreeze request." });
        } finally {
            setIsLoading(false);
        }
    };
    
    const releaseDate = unfreezeRequestedAt ? addDays(unfreezeRequestedAt, UNFREEZE_HOLD_DAYS) : null;

    return (
        <DashboardLayout>
            <Head><title>Unfreeze Funds | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">Unfreeze Funds</h1>

            <div className="max-w-xl bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                <p className="mb-4 text-lg font-medium">
                    Current Freezed Balance: <span className="text-red-600 dark:text-red-400">${frozenBalance.toFixed(2)}</span>
                </p>

                {statusMessage && (
                    <div className={`p-3 mb-4 rounded text-sm ${
                        statusMessage.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' :
                        'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                    }`}>
                        {statusMessage.message}
                    </div>
                )}

                {!isFrozen && (
                    <div className="flex items-center p-3 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                        <IoAlertCircleOutline className="w-5 h-5 mr-2 flex-shrink-0" />
                        <p className="text-sm">You currently have no funds frozen.</p>
                    </div>
                )}
                
                {isFrozen && !unfreezeRequestedAt && (
                    <>
                        <p className='text-sm text-gray-600 dark:text-gray-400 mb-4'>
                            Requesting an unfreeze will immediately stop all future monthly credit disbursements and initiate a **{UNFREEZE_HOLD_DAYS}-day holding period**. After this period, the funds will automatically be returned to your Cash Balance.
                        </p>
                        <button
                            onClick={handleUnfreezeRequest}
                            disabled={isLoading}
                            className="w-full bg-yellow-600 text-white p-2 rounded hover:bg-yellow-700 disabled:bg-gray-400 mt-4"
                        >
                            {isLoading ? 'Submitting Request...' : 'Request Unfreeze All Funds'}
                        </button>
                    </>
                )}
                
                {unfreezeRequestedAt && releaseDate && (
                    <div className="p-4 rounded-lg bg-yellow-100 dark:bg-yellow-900/50 border border-yellow-300 dark:border-yellow-700 space-y-2">
                        <div className='flex items-center text-yellow-800 dark:text-yellow-300 font-semibold'>
                            <IoCalendarOutline className='w-5 h-5 mr-2' />
                            <span>Unfreeze Request Status: Pending Hold</span>
                        </div>
                        <p className='text-sm text-yellow-700 dark:text-yellow-400'>
                            Funds ($**{frozenBalance.toFixed(2)}**) are currently under a **{UNFREEZE_HOLD_DAYS}-day hold**. 
                        </p>
                        <p className='text-sm text-yellow-700 dark:text-yellow-400'>
                            Release Date: **{releaseDate.toLocaleDateString()}** (
                            {formatDistanceToNow(releaseDate, { addSuffix: true })}).
                        </p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default UnfreezePage;