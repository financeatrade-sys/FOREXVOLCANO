import { User } from "../types/user";
import { saveUser } from "../firebase/userQueries";
import { addTransaction } from "../firebase/walletQueries";
import { SystemSettings } from "../types/admin";

/**
 * Executes the instant freeze logic: Cash -> Freezed, Instant Credit added, and freeze state set.
 * Freeze Logic: Instant trading credit = 10% of freezed amount.
 */
export const executeFreeze = async (user: User, amount: number, settings: SystemSettings): Promise<User> => {
    if (user.cashBalance < amount) {
        throw new Error("Insufficient cash balance for freeze.");
    }
    
    if (user.currentFreeze && user.currentFreeze.unfreezeRequestedAt) {
         throw new Error("Cannot freeze new funds while an unfreeze request is pending.");
    }

    // 1. Calculate Instant Credit
    const instantCredit = amount * settings.instantCreditRate;
    
    // 2. Update balances
    const updatedUser: User = { ...user };
    updatedUser.cashBalance -= amount;
    updatedUser.freezedBalance += amount;
    updatedUser.creditBalance += instantCredit;

    // 3. Set/Update freeze state for monthly credit tracking
    updatedUser.currentFreeze = {
        amount: updatedUser.freezedBalance, // Total freezed amount
        timestamp: Date.now(),
    };

    // 4. Record transactions
    const freezeTx = await addTransaction({
        userId: user.uid,
        type: "freeze",
        amount,
        status: "approved",
        timestamp: Date.now(),
    });
    
    // 5. Record instant credit transaction, linking it to the freeze
    await addTransaction({
        userId: user.uid,
        type: "instant_credit",
        amount: instantCredit,
        status: "approved",
        timestamp: Date.now(),
        comment: `Instant credit from Freeze transaction: ${freezeTx.id}`,
        relatedTransactionId: freezeTx.id,
    });

    await saveUser(updatedUser);
    return updatedUser;
};

/**
 * Initiates the unfreeze process: starts the 30-day holding timer and stops future monthly credit.
 * Unfreeze Logic: Start 30-day holding timer. Funds are released by a scheduled Firebase Function.
 */
export const requestUnfreeze = async (user: User): Promise<User> => {
    if (!user.currentFreeze || user.freezedBalance === 0) {
        throw new Error("No funds are currently frozen to unfreeze.");
    }

    if (user.currentFreeze.unfreezeRequestedAt) {
        throw new Error("Unfreeze is already in progress. Funds will be released soon.");
    }

    const updatedUser: User = { ...user };
    
    // 1. Set the unfreeze request timestamp (starts the 30-day hold)
    updatedUser.currentFreeze.unfreezeRequestedAt = Date.now();

    // 2. Record transaction (Unfreeze Request) - Status is "pending" until release
    await addTransaction({
        userId: user.uid,
        type: "unfreeze",
        amount: user.freezedBalance, // Amount to be unfrozen
        status: "pending", // Pending for 30 days
        timestamp: Date.now(),
        comment: "Unfreeze requested. Funds are under 30-day hold.",
    });

    await saveUser(updatedUser);
    return updatedUser;
};