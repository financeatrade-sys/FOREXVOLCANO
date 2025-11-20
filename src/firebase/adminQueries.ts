import { db } from "./config";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { SystemSettings } from "../types/admin";

const SETTINGS_DOC_ID = "system";
export const settingsCollection = "settings";

/**
 * Fetches the global system settings.
 */
export const fetchSystemSettings = async (): Promise<SystemSettings | null> => {
    const docRef = doc(db, settingsCollection, SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return docSnap.data() as SystemSettings;
    }
    // Return a default if settings aren't set up yet
    return {
        monthlyCreditRate: 0.10,
        instantCreditRate: 0.10,
        unfreezeHoldDays: 30,
        creditWithdrawLotRequirement: 2
    }; 
};

/**
 * Saves or updates the global system settings.
 */
export const saveSystemSettings = async (settings: SystemSettings): Promise<void> => {
    const docRef = doc(db, settingsCollection, SETTINGS_DOC_ID);
    await setDoc(docRef, settings);
};