import { NextPage } from 'next';
import Head from 'next/head';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import useSWR from 'swr';
import { fetchSystemSettings } from '../../firebase/adminQueries';
import { useState, useEffect } from 'react';
import { updateSystemSettings } from '../../services/adminService';
import { SystemSettings } from '../../types/admin';
import { IoCheckmarkCircleOutline, IoAlertCircleOutline } from 'react-icons/io5';

const AdminSettingsPage: NextPage = () => {
    const { data: settings, isLoading, error, mutate } = useSWR('/api/admin/settings', fetchSystemSettings);
    const [formState, setFormState] = useState<SystemSettings>({
        monthlyCreditRate: 0,
        instantCreditRate: 0,
        unfreezeHoldDays: 0,
        creditWithdrawLotRequirement: 0,
    });
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (settings) {
            setFormState(settings);
        }
    }, [settings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({
            ...prev,
            [name]: parseFloat(value) || 0, // Ensure numbers are stored as floats
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsSaving(true);

        try {
            await updateSystemSettings(formState);
            mutate(formState, false); // Optimistic update
            setStatusMessage({ type: 'success', message: 'System settings updated successfully!' });
        } catch (err: any) {
            console.error(err);
            setStatusMessage({ type: 'error', message: 'Failed to save settings: ' + err.message });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <DashboardLayout>Loading settings...</DashboardLayout>;
    if (error) return <DashboardLayout><p className="text-red-500">Error loading settings.</p></DashboardLayout>;

    return (
        <DashboardLayout>
            <Head><title>System Settings | ForexVolcano</title></Head>
            <h1 className="text-3xl font-bold mb-6">System Settings</h1>

            <div className="max-w-3xl bg-white dark:bg-gray-800 shadow rounded-xl p-6">
                
                {statusMessage && (
                    <div className={`flex items-center p-3 mb-4 rounded text-sm ${
                        statusMessage.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' :
                        'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                    }`}>
                        {statusMessage.type === 'success' ? <IoCheckmarkCircleOutline className='w-5 h-5 mr-2' /> : <IoAlertCircleOutline className='w-5 h-5 mr-2' />}
                        {statusMessage.message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <h2 className="text-xl font-semibold border-b pb-2">Credit Parameters</h2>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="instantCreditRate" className="block text-sm font-medium mb-1">Instant Credit Rate (%)</label>
                            <input
                                id="instantCreditRate"
                                type="number"
                                name="instantCreditRate"
                                value={formState.instantCreditRate * 100} // Display as percentage
                                onChange={(e) => setFormState(prev => ({ ...prev, instantCreditRate: parseFloat(e.target.value) / 100 }))}
                                step="0.01"
                                placeholder="e.g., 10"
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            />
                            <p className='text-xs text-gray-500 mt-1'>The instant credit multiplier (0.10 = 10%).</p>
                        </div>
                        
                        <div>
                            <label htmlFor="monthlyCreditRate" className="block text-sm font-medium mb-1">Monthly Credit Rate (%)</label>
                            <input
                                id="monthlyCreditRate"
                                type="number"
                                name="monthlyCreditRate"
                                value={formState.monthlyCreditRate * 100} // Display as percentage
                                onChange={(e) => setFormState(prev => ({ ...prev, monthlyCreditRate: parseFloat(e.target.value) / 100 }))}
                                step="0.01"
                                placeholder="e.g., 10"
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            />
                            <p className='text-xs text-gray-500 mt-1'>The monthly recurring credit multiplier (0.10 = 10%).</p>
                        </div>
                    </div>

                    <h2 className="text-xl font-semibold border-b pb-2 pt-4">Freeze & Withdrawal Parameters</h2>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="unfreezeHoldDays" className="block text-sm font-medium mb-1">Unfreeze Hold Period (Days)</label>
                            <input
                                id="unfreezeHoldDays"
                                type="number"
                                name="unfreezeHoldDays"
                                value={formState.unfreezeHoldDays}
                                onChange={handleChange}
                                min="1"
                                step="1"
                                placeholder="e.g., 30"
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            />
                            <p className='text-xs text-gray-500 mt-1'>The number of days funds are held before release to cash balance.</p>
                        </div>
                        
                        <div>
                            <label htmlFor="creditWithdrawLotRequirement" className="block text-sm font-medium mb-1">Credit Withdraw Lot Requirement</label>
                            <input
                                id="creditWithdrawLotRequirement"
                                type="number"
                                name="creditWithdrawLotRequirement"
                                value={formState.creditWithdrawLotRequirement}
                                onChange={handleChange}
                                min="0"
                                step="0.1"
                                placeholder="e.g., 2"
                                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            />
                            <p className='text-xs text-gray-500 mt-1'>Standard Lots per $100 freezed funds required to withdraw credit itself.</p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSaving}
                        className="w-full bg-red-600 text-white p-3 rounded hover:bg-red-700 disabled:bg-gray-400 mt-6"
                    >
                        {isSaving ? 'Saving...' : 'Save System Settings'}
                    </button>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default AdminSettingsPage;