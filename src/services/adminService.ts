import { httpsCallable } from "firebase/functions";
import { app } from "../firebase/config"; 
import { getFunctions } from "firebase/functions";
import { SystemSettings } from "../types/admin";
import { saveSystemSettings } from "../firebase/adminQueries";

// Initialize functions (for frontend calls)
const functions = getFunctions(app);

// Callable Functions references
const approveDepositCallable = httpsCallable(functions, 'approveDeposit');
const rejectDepositCallable = httpsCallable(functions, 'rejectDeposit');
const approveWithdrawCallable = httpsCallable(functions, 'approveWithdraw');
const rejectWithdrawCallable = httpsCallable(functions, 'rejectWithdraw');
const approveCreditTransferCallable = httpsCallable(functions, 'approveCreditTransfer');
const rejectCreditTransferCallable = httpsCallable(functions, 'rejectCreditTransfer');
const approveBrokerLinkCallable = httpsCallable(functions, 'approveBrokerLink');

/**
 * Calls the Firebase Function to approve a deposit and update user balance.
 */
export const approveDeposit = async (transactionId: string, userId: string, amount: number) => {
    return approveDepositCallable({ transactionId, userId, amount });
};

/**
 * Calls the Firebase Function to reject a deposit.
 */
export const rejectDeposit = async (transactionId: string) => {
    return rejectDepositCallable({ transactionId });
};

/**
 * Calls the Firebase Function to approve a withdrawal and update user balance.
 */
export const approveWithdraw = async (transactionId: string, userId: string, amount: number) => {
    return approveWithdrawCallable({ transactionId, userId, amount });
};

/**
 * Calls the Firebase Function to reject a withdrawal.
 */
export const rejectWithdraw = async (transactionId: string) => {
    return rejectWithdrawCallable({ transactionId });
};

/**
 * Calls the Firebase Function to approve a credit transfer and update user credit balance.
 */
export const approveCreditTransfer = async (transactionId: string, userId: string, amount: number) => {
    return approveCreditTransferCallable({ transactionId, userId, amount });
};

/**
 * Calls the Firebase Function to reject a credit transfer.
 */
export const rejectCreditTransfer = async (transactionId: string) => {
    return rejectCreditTransferCallable({ transactionId });
};

/**
 * Calls the Firebase Function to approve a pending broker link.
 */
export const approveBrokerLink = async (userId: string, accountNumber: string) => {
    return approveBrokerLinkCallable({ userId, accountNumber });
};

/**
 * Updates system settings in Firestore.
 */
export const updateSystemSettings = async (settings: SystemSettings) => {
    return saveSystemSettings(settings); // Uses adminQueries to write directly
};