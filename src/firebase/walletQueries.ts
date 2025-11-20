import { db } from "./config";
import { collection, addDoc, query, where, getDocs, orderBy } from "firebase/firestore";
import { Transaction } from "../types/transactions";

export const transactionsCollection = "transactions";

/**
 * Adds a new transaction record to Firestore.
 */
export const addTransaction = async (transaction: Omit<Transaction, "id">): Promise<Transaction> => {
    const docRef = await addDoc(collection(db, transactionsCollection), transaction);
    return { ...transaction, id: docRef.id };
};

/**
 * Fetches all transactions for a specific user.
 */
export const fetchUserTransactions = async (userId: string): Promise<Transaction[]> => {
    const q = query(
        collection(db, transactionsCollection),
        where("userId", "==", userId),
        orderBy("timestamp", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
        ...(doc.data() as Omit<Transaction, "id">), 
        id: doc.id 
    }));
};

/**
 * Fetches pending administrative transactions (Deposits, Withdrawals, Credit Transfers).
 */
export const fetchPendingTransactions = async (): Promise<Transaction[]> => {
    const q = query(
        collection(db, transactionsCollection),
        where("status", "==", "pending")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
        ...(doc.data() as Omit<Transaction, "id">), 
        id: doc.id 
    }));
};