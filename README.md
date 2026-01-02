# 💰 Finance Tracker AI

A premium, dark-themed **Personal Finance Tracker** built with **React Native (Expo)** and **Tamagui**, powered by a **Node.js** backend. This app features secure authentication, real-time analytics, biometric security, and a strictly enforced "Dark Mode" aesthetic.

## ✨ Features

-   **🎨 Premium Dark UI**: Global dark theme with fully rounded aesthetics and glassmorphism elements.
-   **🔐 Secure Authentication**: Firebase Email/Password Auth with **Session Persistence** and **Remember Me** functionality.
-   **👆 Biometric Lock**: Secure your financial data with FaceID/TouchID.
-   **📊 Smart Analytics**: Interactive charts for Expense vs. Income, Monthly Breakdowns, and Top Merchants.
-   **💸 Budget Management**: Set monthly limits, track progress, and get alerts.
-   **🔔 Notifications**: Real-time updates on budget limits and transactions.
-   **☁️ Cloud Sync**: Real-time data synchronization with MongoDB and a Node.js API.

## 🛠️ Tech Stack

### Client (Mobile)
-   **Framework**: React Native (Expo SDK 50+)
-   **UI Library**: Tamagui (styled system + components)
-   **Navigation**: Expo Router (File-based routing)
-   **State Management**: React Context API
-   **Charts**: Victory Native XL
-   **Storage**: Expo SecureStore (for sensitive keys) & Async Storage
-   **Icons**: Ionicons (@expo/vector-icons)

### Server (Backend)
-   **Runtime**: Node.js
-   **Framework**: Express.js
-   **Database**: MongoDB (Mongoose ODM)
-   **Authentication**: Firebase Admin SDK (Token verification)

## 🚀 Getting Started

### Prerequisites
-   Node.js (v18+)
-   npm or yarn
-   Expo Go app (on your phone) or Android/iOS Simulator

### Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/Anand7788/Finance-Tracker-AI.git
    cd Finance-Tracker-AI
    ```

2.  **Setup Client**
    ```bash
    cd client
    npm install
    ```
    *Create a `.env` file or update `src/config/firebase.ts` with your Firebase credentials.*

3.  **Setup Server**
    ```bash
    cd server
    npm install
    ```
    *Create a `.env` file in `server/` with:*
    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    FIREBASE_SERVICE_ACCOUNT_KEY=path_to_key.json
    ```

### Running the App

1.  **Start the Backend**
    ```bash
    cd server
    npm run dev
    ```

2.  **Start the Mobile App**
    ```bash
    cd client
    npx expo start -c
    ```

## 📱 Screenshots
*(Add your screenshots here)*

## 📄 License
This project is licensed under the MIT License.
