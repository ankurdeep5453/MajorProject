📌 Queue Management System (QMS)

A complete Queue Management System with:

- 🌐 Live Web Application (User + Admin + Super Admin)
- 📱 Mobile Application (User Module Only - React Native)

🔗 Live Website: http://qms.gpnainital.com

---

🚀 Features

🌐 Web Application

👤 User Module

- Registration & Login
- Service Selection (Bank, Hospital, College, etc.)
- Slot Booking
- QR Code Token Generation
- Queue Status Tracking
- Booking History

🛠️ Admin Module

- Manage Queue (Call Next / Cancel / Serve)
- View Reports
- Manage Services & Branches

🧠 Super Admin Module

- Approve Admin Requests
- Manage Categories, Services, Branches
- Global Analytics Dashboard

---

📱 Mobile Application (User Only)

- Login / Register / OTP Verification
- Browse Categories & Services
- Select Branch & Slot
- Book Appointment
- View Queue Status
- Booking History
- Profile Management

---

🧱 Project Structure

FinalMinorProject/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   │
│   └── server files
│
├── frontend/
│   ├── Admin/
│   ├── SuperAdmin/
│   ├── User/
│   ├── Services/
│   ├── Branches/
│   └── js/
│
├── QMSMobileApp/
│   ├── App.js
│   └── src/
│       ├── context/
│       ├── navigation/
│       ├── screens/
│       └── services/

---

⚙️ Tech Stack

Frontend

- Web: HTML, CSS, JavaScript
- Mobile: React Native (Expo)

Backend

- Node.js + Express.js
- MongoDB

Tools & Libraries

- JWT Authentication
- Axios (API calls)
- Socket.IO (for real-time queue - future scope)

---

🔄 System Flow

🔐 Authentication Flow

User → Login/Register
     → API Call (/api/auth)
     → JWT Token
     → Stored in App / Browser
     → Access Dashboard

---

📱 Mobile App Flow (User)

App Start
   ↓
Check Auth (AuthContext)
   ↓
Login / Register
   ↓
Home Screen
   ↓
Category → Service → Branch
   ↓
Select Slot
   ↓
Book Appointment
   ↓
QR Code + Token Generated
   ↓
Track Queue Status

---

🌐 Web Flow

User → Book Service → Get Token
Admin → Manage Queue
Super Admin → Control System

---

🔌 API Endpoints (Used by Web & Mobile)

Module| Endpoint
Auth| "/api/auth"
Users| "/api/users"
Categories| "/api/categories"
Services| "/api/services"
Branches| "/api/branches"
Appointments| "/api/appointments"

---

📱 Mobile App Architecture

App.js
  ↓
AuthContext (Global State)
  ↓
AppNavigator
  ├── AuthNavigator
  └── UserNavigator
        ↓
     Screens
        ↓
     Services (API Layer)
        ↓
     Backend APIs

---

▶️ Installation Guide

1️⃣ Clone Repository

git clone https://github.com/your-username/qms.git
cd FinalMinorProject

---

2️⃣ Setup Backend

cd Backend
npm install
node server.js

---

3️⃣ Run Web App

Open:

frontend/index.html

or use Live Server

---

4️⃣ Run Mobile App

cd QMSMobileApp
npm install
npx expo start

---

🌟 Future Enhancements

- 🔔 Push Notifications (Mobile)
- 📷 QR Code Scanner
- 📡 Real-time Queue (Socket.IO)
- 📊 Advanced Reports & Analytics

---

📄 License

This project is developed for academic purposes (Final Year Minor Project).

---

🙌 Acknowledgement

This project demonstrates the implementation of a real-world queue management system integrating both web and mobile platforms.
