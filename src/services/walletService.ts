import { addTransaction } from "../firebase/walletQueries";
import { User } from "../types/user";
import { Transaction, TransactionType } from "../types/transactions";

/**
 * Creates a deposit request. Funds are added to the user's balance only upon admin approval.
 */
export const createDepositRequest = async (
    userId: string,
    amount: number,
    currency: "USDT" | "USDC",
    walletAddress: string
): Promise<Transaction> => {
    const newTransaction: Omit<Transaction, "id"> = {
        userId,
        type: "deposit" as TransactionType,
        amount,
        status: "pending", // Requires admin approval
        timestamp: Date.now(),
        cryptoCurrency: currency,
        walletAddress,
        comment: "Crypto deposit request",
    };

    return addTransaction(newTransaction);
};

/**
 * Creates a withdrawal request. Funds are deducted only upon admin approval (by Firebase Function).
 */
export const createWithdrawRequest = async (
    userId: string,
    amount: number,
    walletAddress: string,
    userCashBalance: number
): Promise<Transaction> => {
    if (amount <= 0 || amount > userCashBalance) {
        throw new Error("Invalid withdrawal amount or insufficient cash balance.");
    }
    
    // Note: Cash balance is NOT reduced here. It's reduced by the admin approval function.

    const newTransaction: Omit<Transaction, "id"> = {
        userId,
        type: "withdraw" as TransactionType,
        amount,
        status: "pending", // Requires admin approval
        timestamp: Date.now(),
        walletAddress,
        comment: "Withdrawal request",
    };

    return addTransaction(newTransaction);
};