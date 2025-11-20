import { auth } from "../firebase/config";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { createNewUserDocument } from "../firebase/userQueries";

/**
 * Registers a new user with Firebase Auth and creates the initial Firestore document.
 */
export const registerUser = async (email: string, password: string, name: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Create the user document in Firestore
    const user = await createNewUserDocument(userCredential.user.uid, email, name);
    return user;
};

/**
 * Logs in an existing user.
 */
export const loginUser = async (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
};

/**
 * Logs out the current user.
 */
export const logoutUser = async () => {
    return signOut(auth);
};