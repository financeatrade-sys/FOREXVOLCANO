import { User } from "../types/user";
import { saveUser } from "../firebase/userQueries";
import { BrokerAccount } from "../types/brokers";

/**
 * Submits a broker account for linking.
 */
export const submitBrokerLink = async (
    user: User,
    brokerId: string,
    accountNumber: string
): Promise<User> => {
    // Check for duplicates
    if (user.linkedBrokers.some(b => b.accountNumber === accountNumber)) {
        throw new Error("This account number is already linked.");
    }

    const newAccount: BrokerAccount = {
        brokerId,
        accountNumber,
        status: "pending", // Requires admin approval
    };

    const updatedUser: User = {
        ...user,
        linkedBrokers: [...user.linkedBrokers, newAccount],
    };

    await saveUser(updatedUser);
    return updatedUser;
};

// --- Admin Helper (For Firebase Functions to use) ---
// This is a placeholder as the actual modification is usually done in the Firebase Function
// for security, but we provide the type structure for completeness.

// export const updateBrokerAccountStatus = async (
//     userId: string,
//     accountNumber: string,
//     status: BrokerAccount["status"]
// ): Promise<void> => {
//     // Implementation would involve fetching user, finding the broker account, updating status, and saving.
//     // This will be handled by an ADMIN Firebase Function for security/atomicity.
// };