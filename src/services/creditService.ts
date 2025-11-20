import { User } from "../types/user";
import { BrokerAccount } from "../types/brokers";
import { addTransaction } from "../firebase/walletQueries";
import { TransactionType } from "../types/transactions";

/**
 * Creates a request to transfer trading credit to a linked broker account.
 * Credit Transfer Logic: Requires admin approval.
 */
export const createCreditTransferRequest = async (
    user: User,
    amount: number,
    brokerAccountNumber: string
): Promise<Transaction> => {
    if (amount <= 0 || amount > user.creditBalance) {
        throw new Error("Invalid amount or insufficient credit balance.");
    }
    
    const brokerAccount = user.linkedBrokers.find(b => b.accountNumber === brokerAccountNumber);
    
    if (!brokerAccount || brokerAccount.status !== 'approved') {
        throw new Error("Broker account is not linked or not approved for transfer.");
    }

    // Note: Credit balance is NOT reduced here. It's reduced by the admin approval function.

    const newTransaction: Omit<Transaction, "id"> = {
        userId: user.uid,
        type: "credit_transfer" as TransactionType,
        amount,
        status: "pending", // Requires admin approval
        timestamp: Date.now(),
        brokerAccountNumber,
        comment: `Credit transfer request to broker account ${brokerAccountNumber}`,
    };

    return addTransaction(newTransaction);
};