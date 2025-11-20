import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();

// --- Firestore Collection Constants ---
const USERS_COLLECTION = 'users';
const TRANSACTIONS_COLLECTION = 'transactions';
const SETTINGS_COLLECTION = 'settings';

// --- Type Definitions for Firebase Admin SDK (Replicating Frontend Types) ---
interface SystemSettings {
    monthlyCreditRate: number;
    unfreezeHoldDays: number;
    instantCreditRate: number;
}
interface UserData {
    uid: string;
    cashBalance: number;
    freezedBalance: number;
    creditBalance: number;
    currentFreeze?: {
        amount: number;
        timestamp: number;
        unfreezeRequestedAt?: number;
    };
    linkedBrokers: Array<{
        brokerId: string;
        accountNumber: string;
        status: "pending" | "approved" | "rejected";
    }>;
    isAdmin: boolean;
}
interface TransactionData {
    id: string;
    type: string;
    amount: number;
    userId: string;
    status: "pending" | "approved" | "rejected";
    timestamp: number;
    brokerAccountNumber?: string;
    walletAddress?: string;
}

// --- Helper Functions ---

/** Checks if the calling user is an Admin */
async function isAdmin(uid: string): Promise<boolean> {
    const userDoc = await db.collection(USERS_COLLECTION).doc(uid).get();
    return userDoc.exists && userDoc.data()?.isAdmin === true;
}

/** Fetches System Settings */
async function getSystemSettings(): Promise<SystemSettings> {
    const doc = await db.collection(SETTINGS_COLLECTION).doc('system').get();
    if (doc.exists) return doc.data() as SystemSettings;
    
    // Default fallback settings
    return {
        monthlyCreditRate: 0.10, 
        unfreezeHoldDays: 30, 
        instantCreditRate: 0.10,
    };
}

// --- Admin Approval/Rejection Functions ---

/** Approves a Deposit: Updates transaction, increments user's cashBalance. */
export const approveDeposit = functions.https.onCall(async (data, context) => {
    if (!context.auth || !(await isAdmin(context.auth.uid))) {
        throw new functions.https.HttpsError('permission-denied', 'Admin access required.');
    }

    const { transactionId, userId, amount } = data;
    const userRef = db.collection(USERS_COLLECTION).doc(userId);
    const transactionRef = db.collection(TRANSACTIONS_COLLECTION).doc(transactionId);

    await db.runTransaction(async (t) => {
        const userDoc = await t.get(userRef);
        if (!userDoc.exists) throw new functions.https.HttpsError('not-found', "User not found.");

        // 1. Update User Balance (Cash)
        t.update(userRef, {
            cashBalance: userDoc.data()!.cashBalance + amount,
        });

        // 2. Update Transaction Status
        t.update(transactionRef, { status: 'approved' });
    });

    return { success: true, message: `Deposit ${transactionId} approved.` };
});

/** Rejects a Deposit: Only updates transaction status. */
export const rejectDeposit = functions.https.onCall(async (data, context) => {
    if (!context.auth || !(await isAdmin(context.auth.uid))) {
        throw new functions.https.HttpsError('permission-denied', 'Admin access required.');
    }
    const { transactionId } = data;
    await db.collection(TRANSACTIONS_COLLECTION).doc(transactionId).update({ status: 'rejected' });
    return { success: true, message: `Deposit ${transactionId} rejected.` };
});

/** Approves a Withdrawal: Updates transaction, decrements user's cashBalance. */
export const approveWithdraw = functions.https.onCall(async (data, context) => {
    if (!context.auth || !(await isAdmin(context.auth.uid))) {
        throw new functions.https.HttpsError('permission-denied', 'Admin access required.');
    }

    const { transactionId, userId, amount } = data;
    const userRef = db.collection(USERS_COLLECTION).doc(userId);
    const transactionRef = db.collection(TRANSACTIONS_COLLECTION).doc(transactionId);

    await db.runTransaction(async (t) => {
        const userDoc = await t.get(userRef);
        const userData = userDoc.data() as UserData;
        
        if (!userDoc.exists || userData.cashBalance < amount) {
            // Reject withdrawal if funds are no longer available (race condition protection)
            t.update(transactionRef, { status: 'rejected', comment: "Insufficient funds at approval time." });
            throw new functions.https.HttpsError('failed-precondition', "Insufficient cash balance for withdrawal.");
        }

        // 1. Update User Balance (Cash)
        t.update(userRef, {
            cashBalance: userData.cashBalance - amount,
        });

        // 2. Update Transaction Status
        t.update(transactionRef, { status: 'approved' });
    });

    return { success: true, message: `Withdrawal ${transactionId} approved.` };
});

/** Approves Credit Transfer: Updates transaction, decrements user's creditBalance. */
export const approveCreditTransfer = functions.https.onCall(async (data, context) => {
    if (!context.auth || !(await isAdmin(context.auth.uid))) {
        throw new functions.https.HttpsError('permission-denied', 'Admin access required.');
    }

    const { transactionId, userId, amount } = data;
    const userRef = db.collection(USERS_COLLECTION).doc(userId);
    const transactionRef = db.collection(TRANSACTIONS_COLLECTION).doc(transactionId);

    await db.runTransaction(async (t) => {
        const userDoc = await t.get(userRef);
        const userData = userDoc.data() as UserData;

        if (!userDoc.exists || userData.creditBalance < amount) {
             t.update(transactionRef, { status: 'rejected', comment: "Insufficient credit balance at approval time." });
             throw new functions.https.HttpsError('failed-precondition', "Insufficient credit balance.");
        }

        // 1. Update User Balance (Credit)
        t.update(userRef, {
            creditBalance: userData.creditBalance - amount,
        });

        // 2. Update Transaction Status
        t.update(transactionRef, { status: 'approved' });
    });

    return { success: true, message: `Credit transfer ${transactionId} approved.` };
});

/** Approves Broker Linking: Updates the specific broker account status on the user document. */
export const approveBrokerLink = functions.https.onCall(async (data, context) => {
    if (!context.auth || !(await isAdmin(context.auth.uid))) {
        throw new functions.https.HttpsError('permission-denied', 'Admin access required.');
    }

    const { userId, accountNumber } = data;
    const userRef = db.collection(USERS_COLLECTION).doc(userId);

    await db.runTransaction(async (t) => {
        const userDoc = await t.get(userRef);
        if (!userDoc.exists) throw new functions.https.HttpsError('not-found', "User not found.");
        
        const userData = userDoc.data() as UserData;
        const updatedBrokers = userData.linkedBrokers.map(broker => {
            if (broker.accountNumber === accountNumber) {
                return { ...broker, status: 'approved' };
            }
            return broker;
        });

        t.update(userRef, { linkedBrokers: updatedBrokers });
    });

    return { success: true, message: `Broker account ${accountNumber} approved for user ${userId}.` };
});

/**
 * Scheduled monthly function to add credit to users with an active freeze.
 * Runs on the 1st day of every month at midnight.
 * Logic: Monthly credit = 10% (rate) for 12 months. Stops if unfreeze is requested.
 */
export const handleMonthlyCredit = functions.pubsub.schedule('0 0 1 * *')
    .timeZone('America/New_York') // Consistent timezone for scheduling
    .onRun(async (context) => {
        const settings = await getSystemSettings();
        const monthlyRate = settings.monthlyCreditRate;
        const usersRef = db.collection(USERS_COLLECTION);

        // Query users with a freezedBalance AND no unfreeze hold initiated
        const snapshot = await usersRef
            .where('freezedBalance', '>', 0)
            .where('currentFreeze.unfreezeRequestedAt', '==', null)
            .get();

        const updates: Promise<any>[] = [];

        snapshot.forEach((doc) => {
            const user = doc.data() as UserData;
            // Credit is based on the current *total* freezed balance
            const creditAmount = user.freezedBalance * monthlyRate; 

            if (creditAmount > 0) {
                // Update user's credit balance
                const userUpdatePromise = doc.ref.update({
                    creditBalance: admin.firestore.FieldValue.increment(creditAmount),
                });
                updates.push(userUpdatePromise);

                // Create a transaction record
                const transactionPromise = db.collection(TRANSACTIONS_COLLECTION).add({
                    userId: user.uid,
                    type: "monthly_credit",
                    amount: creditAmount,
                    status: "approved",
                    timestamp: Date.now(),
                    comment: "Monthly trading credit disbursement.",
                });
                updates.push(transactionPromise);
            }
        });

        await Promise.all(updates);
        console.log(`Disbursed monthly credit to ${snapshot.size} users.`);
        return null;
    });

/**
 * Scheduled daily function to release unfreezed funds after the 30-day hold.
 * Logic: After 30 days -> return funds to cash balance.
 */
export const handleUnfreezeRelease = functions.pubsub.schedule('0 1 * * *')
    .timeZone('America/New_York') // Consistent timezone for scheduling
    .onRun(async (context) => {
        const settings = await getSystemSettings();
        const holdPeriodMs = settings.unfreezeHoldDays * 24 * 60 * 60 * 1000;
        const releaseTimeThreshold = Date.now() - holdPeriodMs;
        const usersRef = db.collection(USERS_COLLECTION);

        // Query users who requested unfreeze 30+ days ago (timestamp <= threshold)
        const snapshot = await usersRef
            .where('currentFreeze.unfreezeRequestedAt', '<=', releaseTimeThreshold)
            .where('freezedBalance', '>', 0) 
            .get();

        const updates: Promise<any>[] = [];

        snapshot.forEach((doc) => {
            const user = doc.data() as UserData;
            const amountToRelease = user.freezedBalance;

            // Use a transaction to ensure atomic balance update
            const userUpdatePromise = db.runTransaction(async (t) => {
                const userRef = doc.ref;
                
                // 1. Update User Balances: Freezed -> Cash, and clear freeze state
                t.update(userRef, {
                    cashBalance: admin.firestore.FieldValue.increment(amountToRelease),
                    freezedBalance: 0,
                    // Remove the currentFreeze object entirely once released
                    currentFreeze: admin.firestore.FieldValue.delete(), 
                });
            });
            updates.push(userUpdatePromise);

            // 2. Record a final "unfreeze" transaction (approved status)
            const transactionPromise = db.collection(TRANSACTIONS_COLLECTION).add({
                userId: user.uid,
                type: "unfreeze",
                amount: amountToRelease,
                status: "approved",
                timestamp: Date.now(),
                comment: "Freezed funds released after 30-day hold.",
            });
            updates.push(transactionPromise);
        });

        await Promise.all(updates);
        console.log(`Released unfreezed funds for ${snapshot.size} users.`);
        return null;
    });
	
	