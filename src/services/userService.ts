import { fetchUser, saveUser } from "../firebase/userQueries";
import { User } from "../types/user";

export const getUserData = async (uid: string): Promise<User | null> => {
    return fetchUser(uid);
};

// ... Future: update profile details, etc.