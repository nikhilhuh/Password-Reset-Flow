# Security Demo: Password Reset Flows (Insecure vs Production-Ready)

This is a full-stack educational demo project designed to demonstrate the critical security vulnerabilities of recovering/emailing plaintext passwords compared to using modern cryptographically secure, token-based reset links.

This repository is ideal for code-along videos, YouTube tutorials, or classroom demonstrations.

---

## Tech Stack
- **Frontend**: React, Vite, Lucide React (Vanilla CSS for clean glassmorphism styling)
- **Backend**: Node.js, Express, dotenv, cors
- **Cryptography**: `bcryptjs` for hashing, native `crypto` for token generation
- **Mailer**: `nodemailer` with built-in **Console Logger Fallback** (allows the demo to run immediately without real email setup)

---

## Setup & Running the App

### 1. Install Dependencies
You need to install packages in both `frontend` and `backend` directories.

**Backend Setup:**
```bash
cd backend
npm install
```

**Frontend Setup:**
```bash
cd ../frontend
npm install
```

### 2. Configure Environment Variables
A configuration template has been provided in `backend/.env.example`. By default, `backend/.env` has been created with mock placeholders.

To receive actual emails:
1. Open `backend/.env`
2. Update the credentials:
   ```env
   EMAIL_USER=your_gmail@gmail.com
   EMAIL_PASS=your_gmail_app_password
   ```
*Note: If these variables are left at defaults, the server runs in **Console Mock Mode**, outputting email bodies directly to the terminal and to the live frontend dashboard.*

### 3. Run the Development Servers

**Start the Backend (Runs on http://localhost:5000):**
```bash
cd backend
npm run dev
```

**Start the Frontend (Runs on http://localhost:5173):**
```bash
cd frontend
npm run dev
```

Open your browser to [http://localhost:5173](http://localhost:5173).

---

## Educational Features & Flows to Demonstrate

### 1. Database State Inspector
The frontend features a live view of the backend's database state. When you register a new user:
* **Plaintext Password (`password_plain`)**: Stored exactly as typed.
* **Hashed Password (`password_hash`)**: Irreversibly hashed using `bcrypt` (10 rounds).

### 2. Insecure Recovery Flow (⚠️ "Never do this")
* **Action**: Enter email and click **"Insecure Reset Demo"**.
* **Mechanism**: Server finds the user, reads `password_plain` (which must be kept in the database for this to work), and emails it directly to the user.
* **Why it's insecure**: Storing plaintext passwords makes the system vulnerable to database leaks. Emailing them in cleartext transmits secrets over unencrypted SMTP hops where they can be intercepted.

### 3. Production Reset Flow (🔒 "Best Practice")
* **Action**: Enter email and click **"Production Reset Demo"**.
* **Mechanism**: Server generates a cryptographically secure token, stores it with an expiry time (15 mins), and emails a link pointing to `http://localhost:5173/reset-password?token=TOKEN_HERE`.
* **Why it's secure**: The original password is never sent, read, or exposed. Hashing remains intact. The token expires quickly to limit attack windows.
