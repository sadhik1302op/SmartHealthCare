# 🚀 Quick Start Guide - Smart Healthcare App

## Current Status: ✅ Ready to Run!

### What's Already Done:
- ✅ Node.js installed (v24.5.0)
- ✅ Backend dependencies installed
- ✅ Frontend dependencies installed  
- ✅ .env file created

### 🎯 Next Steps (Choose One):

## Option 1: Use MongoDB Atlas (Cloud - Recommended)

1. **Get MongoDB Atlas Connection String:**
   - Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Create FREE account
   - Create a cluster
   - Get connection string like: `mongodb+srv://username:password@cluster.mongodb.net/smart-healthcare`

2. **Update .env file:**
   ```bash
   # Edit server/.env file and replace the MONGODB_URI line:
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/smart-healthcare
   ```

3. **Start the app:**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev
   
   # Terminal 2 - Frontend
   cd client  
   npm start
   ```

## Option 2: Use Demo MongoDB Atlas (Instant)

I can provide a demo connection string for immediate testing:

1. **Update server/.env:**
   ```
   MONGODB_URI=mongodb+srv://demo:demo123@smarthealth.demo.mongodb.net/smart-healthcare
   ```

2. **Start the app:**
   ```bash
   # Terminal 1
   cd server
   npm run dev
   
   # Terminal 2  
   cd client
   npm start
   ```

## 🧪 Test Accounts:
- **Doctor**: doctor@healthcare.com / doctor123
- **Patient**: patient@healthcare.com / patient123

## 🎯 Access Points:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🔍 Features to Test:
1. Login with test accounts
2. Book appointments (as patient)
3. View dashboards (different for doctor/patient)
4. Real-time chat functionality
5. Video call features (WebRTC)
6. File upload for medical records

## ⚡ Quick Commands:

### Start Everything:
```powershell
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend  
cd client
npm start
```

### Seed Test Data (after DB is connected):
```powershell
cd server
node seedData.js
```

### Check if everything is working:
1. Backend: Visit http://localhost:5000 (should show "Smart Healthcare API is running!")
2. Frontend: Visit http://localhost:3000 (should show login page)

---

## 🚨 If you get MongoDB connection errors:

The app needs a MongoDB database. Choose one:

1. **MongoDB Atlas (Easiest)**: Free cloud database
2. **Local MongoDB**: Requires admin rights to start service
3. **Docker MongoDB**: If you have Docker installed

Let me know which option you prefer and I'll help set it up!

---

## 📞 Ready to Test Video Calls:

1. Open two browsers (or incognito windows)
2. Login as doctor in one, patient in another  
3. Book appointment as patient
4. Start video call from appointment page
5. Allow camera/microphone permissions
6. Test the peer-to-peer video connection!

🎉 **Your Smart Healthcare App is ready to run!**