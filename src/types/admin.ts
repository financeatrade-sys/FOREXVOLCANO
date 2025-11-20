// System settings controlled by admin
export interface SystemSettings {
    monthlyCreditRate: number; // e.g., 0.10 for 10%
    instantCreditRate: number; // e.g., 0.10 for 10%
    unfreezeHoldDays: number; // e.g., 30
    creditWithdrawLotRequirement: number; // e.g., 2 (2 Standard Lots per $100 Freezed)
}