# 🌋 ForexVolcano Trading Credit Platform

The ForexVolcano Trading Credit Platform is a comprehensive web application designed to manage user balances, facilitate crypto deposits and withdrawals, and implement a unique financial product: **Freezing Funds for Trading Credit**. This platform includes a full suite of user-facing pages and a powerful, protected Admin Panel for managing approvals, transactions, and system settings.

## ✨ Features

### User Experience (Frontend)

* **Secure Authentication:** User registration and login powered by Firebase Authentication.
* **Wallet Management:** Dedicated pages for Crypto Deposit, Crypto Withdrawal, and internal Credit Transfer.
* **Fund Freeze System:** Users can 'freeze' their Cash Balance to receive instant trading credit and recurring monthly credit.
* **Unfreeze System:** Initiate a 30-day hold period to return frozen funds to the Cash Balance.
* **Broker Linking:** Page to link external brokerage accounts (requires admin approval).
* **Dynamic Dashboard:** Real-time display of Cash Balance, Freezed Balance, and Trading Credit.

### Financial Logic (Backend via Firebase Functions)

* **Transactional Integrity:** All sensitive balance changes (deposits, withdrawals, credit transfers, freezes) are handled via secure, atomic Firebase Functions.
* **Credit Disbursement:** Scheduled functions (`cron` jobs) manage the monthly disbursement of trading credit based on frozen balances.
* **Holding Period Automation:** Scheduled functions handle the automated release of funds from the Frozen Balance after the required 30-day hold period.
* **Admin Approvals:** Secure endpoints for Admin to approve/reject pending financial transactions and broker account links.

### Admin Control Panel

* **System Overview:** Dashboard displaying global statistics (Total Users, Total Balances, Pending Approvals).
* **Member Management:** View all user accounts, balances, and status.
* **Transaction Approvals:** Dedicated interface for approving or rejecting deposits, withdrawals, credit transfers, and broker link requests.
* **System Settings:** Adjust core financial parameters:
    * Monthly Credit Rate
    * Instant Credit Rate
    * Unfreeze Hold Period (Days)
    * Credit Withdrawal Lot Requirement

## 🏗️ Architecture Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | **Next.js** (TypeScript) | React framework for server-side rendering and routing. |
| **Styling** | **Tailwind CSS** | Utility-first CSS framework for rapid and responsive UI development. |
| **State/Data** | **React Context (Auth)**, **SWR** | Global authentication state and efficient data fetching/caching. |
| **Backend/DB** | **Google Firebase** | Authentication, Firestore (database), and Cloud Functions (serverless logic). |
| **Testing** | **Jest** | Unit testing framework for core service logic. |

## ⚙️ Project Setup and Installation

Follow these steps to get the ForexVolcano platform running locally.

### Prerequisites

* Node.js (v18+) and npm/yarn/pnpm
* A Firebase Project (Google Cloud account required)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd forex-volcano-platform

Step 2: Install Dependencies

npm install
# or yarn install

Step 3: Firebase Configuration
Create Firebase Project: Set up a new project in the Firebase Console.

Enable Services: Enable Authentication (Email/Password) and Firestore Database.

Project Credentials: In the Firebase Console, navigate to Project Settings and find your Web App configuration snippet.

Create .env.local: Create a file named .env.local in the root directory and paste your credentials:

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY="YOUR_API_KEY"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="YOUR_AUTH_DOMAIN"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="YOUR_PROJECT_ID"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="YOUR_STORAGE_BUCKET"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="YOUR_MESSAGING_SENDER_ID"
NEXT_PUBLIC_FIREBASE_APP_ID="YOUR_APP_ID"

Step 4: Run the Development Server

npm run dev
# or yarn dev

The application will be accessible at http://localhost:3000.

Step 5: Backend Setup (Crucial for Functionality)
The core financial logic resides in Firebase Cloud Functions. You must deploy these functions to make deposits, freezes, and approvals work.

Initialize Admin User: Manually set the isAdmin: true flag in the Firestore database for the first user you register (under users/{uid}). This grants access to the /admin routes.

Deploy Functions (Conceptual): The firebase/functions.ts file contains the logic that needs to be deployed. In a real environment, you would use the Firebase CLI:

# (Inside your functions directory, which is outside the scope of this file structure)
firebase deploy --only functions

Note: Ensure your scheduled functions (handleMonthlyCredit, handleUnfreezeRelease) are configured with appropriate cron schedules in your firebase.json deployment file.

🧪 Testing
The project uses Jest for unit testing critical service logic.

npm run test
# or yarn test