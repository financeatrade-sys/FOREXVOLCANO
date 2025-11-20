import { db } from "./config";
import { doc, getDoc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { User } from "../types/user";

export const usersCollection = "users";

export const fetchUser = async (uid: string): Promise<User | null> => {
    const docRef = doc(db, usersCollection, uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as User) : null;
};

export const saveUser = async (user: User): Promise<void> => {
    const docRef = doc(db, usersCollection, user.uid);
    // Use set with merge true to update fields without overwriting the whole document
    await setDoc(docRef, user, { merge: true }); 
};

export const createNewUserDocument = async (uid: string, email: string, name: string): Promise<User> => {
    const newUser: User = {
        uid,
        email,
        name,
        isAdmin: false, // Default user is not admin
        cashBalance: 0,
        freezedBalance: 0,
        creditBalance: 0,
        linkedBrokers: [],
    };
    await saveUser(newUser);
    return newUser;
};

export const fetchAllUsers = async (): Promise<User[]> => {
    const q = query(collection(db, usersCollection));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as User);
};