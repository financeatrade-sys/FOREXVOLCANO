export type TransactionType =
    "deposit" |
    "withdraw" |
    "freeze" |
    "unfreeze" |
    "credit_transfer" |
    "monthly_credit" |
    "instant_credit"; // Added for specific transaction type

export type TransactionStatus = "pending" | "approved" | "rejected";

export interface Transaction {
    id: string;
    type: TransactionType;
    amount: number;
    userId: string;
    status: TransactionStatus;
    timestamp: number;
    comment?: string;
    brokerAccountNumber?: string;
    cryptoCurrency?: "USDT" | "USDC";
    walletAddress?: string;
    relatedTransactionId?: string; // Link instant credit to freeze transaction
}