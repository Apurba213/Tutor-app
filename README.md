# TutorDiary 🎓

A full-featured home tutoring management app — track students, attendance, payments, and generate monthly PDF reports.

**Live demo**: *(your Vercel URL after deploy)*

---

## Features

- 🔐 **Secure login** (Firebase Authentication)
- 👨‍🎓 **Student management** — add, edit, delete with full profile info
- 📅 **Attendance tracking** — mark present/absent/holiday per day per student
- 💰 **Payment records** — track fees, payment status, filter by month
- 📊 **Monthly PDF reports** — download professional attendance + payment report
- 📱 **Mobile + Desktop** — fully responsive

---

## Tech Stack

- React + Vite
- Tailwind CSS
- Firebase (Firestore + Authentication)
- React Router
- jsPDF + jsPDF-AutoTable

---

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Create Firebase project

1. Go to [https://firebase.google.com](https://firebase.google.com)
2. Create a new project (e.g. `tutor-app`)
3. Enable **Firestore Database** (test mode is fine to start)
4. Enable **Authentication** → Email/Password
5. Go to **Project Settings** → **Your Apps** → Add Web App
6. Copy the config object

### 3. Set up environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your Firebase values in `.env.local`:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Create your login account

In Firebase Console → Authentication → Users → Add User  
Enter your email and password. This is your login for the app.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Deploy to Vercel (Free)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/tutor-app.git
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign up with GitHub
2. Click **"Add New Project"**
3. Import your `tutor-app` repository
4. Framework preset: **Vite** (auto-detected)
5. Go to **Environment Variables** and add all your `VITE_FIREBASE_*` values
6. Click **Deploy**

✅ Your app is live! Every `git push` auto-redeploys.

---

## Firebase Security Rules

Once ready for production, update Firestore rules to secure your data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

This ensures only logged-in users can read/write data.

---

## Making it a Mobile App (Optional)

To wrap as a native Android/iOS app using Capacitor:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init TutorDesk com.yourname.tutordesk
npm run build
npx cap add android
npx cap open android
```

Then build in Android Studio.

---

## Data Structure

```
Firestore:
├── students/{studentId}
│   ├── name, subject, grade, school, fee
│   ├── phone, parentName, parentPhone, notes
│   └── createdAt
│
├── attendance/{yyyy-MM}/records/{studentId_yyyy-MM-dd}
│   ├── studentId, date, status (present|absent|holiday)
│   └── updatedAt
│
└── payments/{paymentId}
    ├── studentId, amount, month, year
    ├── paidDate, status (paid|pending|partial)
    └── notes, createdAt
```
