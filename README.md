# 🔗 LinkIt

> **Secure, temporary file sharing with no signin required.**

LinkIt is a modern, open-source file sharing platform that lets you securely upload and share files through temporary links. Built with privacy, simplicity, and performance in mind, LinkIt gives users complete control over file expiration, download limits, and password protection—without requiring an account.

---

## ✨ Features

### 🚀 Core Features

- **No Registration Required**
  - Upload and share files instantly without creating an account.

- **Temporary Share Links**
  - Automatically expire links after:
    - 10 minutes
    - 30 minutes
    - 1 hour
    - 6 hours
    - 12 hours
    - 24 hours

- **Download Limits**
  - Control how many times a file can be downloaded:
    - 1 download
    - 2 downloads
    - 5 downloads
    - Unlimited

- **Password Protection**
  - Protect downloads with passwords securely hashed using **bcrypt**.

- **Automatic Cleanup**
  - Background cleanup service automatically removes expired files and database records.

- **QR Code Sharing**
  - Generate QR codes instantly for easy mobile downloads.

---

## 🎨 User Experience

- 🌙 Light & Dark Mode
- ✨ Modern glassmorphism-inspired interface
- 📱 Fully responsive layout
- 🏷️ Automatic file type badges
- ⚡ Fast uploads and downloads
- 🔒 Privacy-focused design

---

# 🛠️ Tech Stack

| Category | Technology |
|-----------|------------|
| Frontend | React 19, Vite |
| Routing | React Router DOM |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| File Uploads | Multer |
| Security | Helmet, bcrypt, Express Rate Limit |
| Styling | CSS3 |
| QR Generation | QR Code Library |

---

# 📂 Project Structure

```text
LinkIt/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── ...
│
├── backend/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── uploads/
│   └── ...
│
└── README.md
```

---

# ⚙️ Local Development

## Prerequisites

- Node.js **18+**
- npm
- MongoDB Community Server **or** MongoDB Atlas

---

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/linkit.git
cd linkit
```

---

## 2️⃣ Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
MONGO_URI=mongodb://127.0.0.1:27017/linkit
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm start
```

---

## 3️⃣ Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Run the development server:

```bash
npm run dev
```

Open:

```
http://localhost:5173
```

---

# 🚀 Production Deployment

## Backend (Render / Railway / Heroku)

Configure:

**Build Command**

```bash
npm install
```

**Start Command**

```bash
npm start
```

Environment Variables:

```env
MONGO_URI=<MongoDB Atlas URI>
PORT=5000
FRONTEND_URL=https://your-frontend.vercel.app
```

---

## Frontend (Vercel)

Project Settings:

- Framework: **Vite**
- Root Directory: `frontend`

Environment Variables:

```env
VITE_API_URL=https://your-backend.onrender.com
```

Deploy.

---

# 📡 REST API

## Upload File

**POST**

```
/upload
```

### Form Data

| Field | Type | Required |
|------|------|----------|
| file | File | ✅ |
| password | String | Optional |
| expiry | String | ✅ |
| maxDownloads | Number | ✅ |

Returns:

```json
{
  "downloadUrl": "...",
  "expiresAt": "...",
  "filename": "..."
}
```

---

## File Metadata

**GET**

```
/meta/:filename
```

Returns metadata including:

- File size
- Expiration date
- Password requirement
- Remaining downloads

---

## Download File

**GET**

```
/download/:filename
```

Downloads the file after:

- Password verification (if enabled)
- Download limit validation
- Expiration check

---

# 🔒 Security

LinkIt includes multiple security measures:

- bcrypt password hashing
- Helmet security headers
- Express Rate Limiter
- Temporary file storage
- Automatic file deletion
- Secure download validation
- No user accounts or personal data collection

---

# 🌟 Future Improvements

- Drag & Drop uploads
- Multiple file uploads
- Progress indicators
- File previews
- Share analytics
- Email sharing
- Custom link aliases
- End-to-end encryption
- Docker support
- S3/Cloud Storage integration

---
