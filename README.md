# Salesforce Validation Rule Manager 🚀

A premium web application to dynamically manage Salesforce Account validation rules across any organization. Built with **React**, **Node.js**, and **JSforce**.

## 🛠️ How to Run the Project (Step-by-Step)

Follow these steps to get the project running on your local machine:

### 1. Prerequisites
- Install [Node.js](https://nodejs.org/) (v16 or higher).
- A Salesforce Developer Edition org.

### 2. Salesforce Setup (Connected App)
You need to create a "bridge" between Salesforce and this app:
1. Log in to your Salesforce Org.
2. Go to **Setup** > **App Manager** > **New Connected App**.
3. **App Name**: `Rule Manager`
4. **Contact Email**: your email.
5. **Enable OAuth Settings**: Checked.
6. **Callback URL**: `http://localhost:5173/api/auth/callback`
7. **Selected OAuth Scopes**: 
   - `Manage user data via APIs (api)`
   - `Perform requests at any time (refresh_token, offline_access)`
   - `Access the identity URL service (id, profile, email)`
8. **Save** and click **Continue**. 
9. Click **Manage Consumer Details** to get your **Consumer Key** and **Consumer Secret**.

### 3. Configure Environment Variables
Create a file named `.env` in the root directory of the project and paste the following:

```env
SF_CLIENT_ID=your_consumer_key_here
SF_CLIENT_SECRET=your_consumer_secret_here
SF_REDIRECT_URI=http://localhost:5173/api/auth/callback
SF_LOGIN_URL=https://login.salesforce.com
```

### 4. Installation
Run the following command in the root terminal to install all dependencies for both the backend and the frontend:

```bash
npm run install-all
```

### 5. Running the Application
To start both the Backend (API) and Frontend (Vite) simultaneously, run:

```bash
npm run dev
```

The application will be available at: **`http://localhost:5173`**

---

## 📖 Features Checklist (Assignment Compliance)

- [x] **Login Button**: Dynamic OAuth 2.0 flow for any Salesforce Org.
- [x] **Current User/Org**: Displays logged-in user details and organization name.
- [x] **Get Metadata**: Specifically queries `ValidationRule` metadata using Tooling API.
- [x] **Rule Display**: List of validation rules for the Account object with state indicators.
- [x] **Toggle Switches**: Individual On/Off switches for each rule.
- [x] **Enable/Disable All**: Bulk action buttons for quick updates.
- [x] **Deploy Changes**: Pushes local toggled states back to Salesforce live.
- [x] **Premium Design**: Dark mode, Glassmorphism, and smooth animations.

---

## 📂 Project Structure
- `/api`: Backend logic for Salesforce communication.
- `/frontend`: React frontend code.
- `server.js`: Development server entry point.
- `vercel.json`: Configuration for cloud deployment.
