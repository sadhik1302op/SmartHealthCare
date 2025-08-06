# 🚀 Smart Healthcare Application - Setup Instructions

## Prerequisites Installation

### 1. Install Node.js and npm
1. Go to [https://nodejs.org/](https://nodejs.org/)
2. Download the LTS version (recommended)
3. Run the installer and follow the setup wizard
4. Restart your terminal/PowerShell after installation

### 2. Install MongoDB
**Option A: MongoDB Atlas (Cloud - Recommended for quick setup)**
1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string

**Option B: Local MongoDB Installation**
1. Go to [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Download MongoDB Community Server
3. Install and start the MongoDB service

### 3. Get Cloudinary Account (for file uploads)
1. Go to [https://cloudinary.com/](https://cloudinary.com/)
2. Create a free account
3. Get your Cloud Name, API Key, and API Secret from the dashboard

## 🔧 Application Setup

### Step 1: Verify Node.js Installation
Open PowerShell/Command Prompt and run:
```bash
node --version
npm --version
```
You should see version numbers if installed correctly.

### Step 2: Install Backend Dependencies
```bash
cd server
npm install
```

### Step 3: Install Frontend Dependencies
```bash
cd client
npm install
```

### Step 4: Configure Environment Variables
1. In the `server` directory, copy the example environment file:
   ```bash
   copy .env.example .env
   ```

2. Edit the `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/smart-healthcare
   # OR use MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/smart-healthcare
   JWT_SECRET=your-super-secret-jwt-key-make-it-long-and-random
   CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   FRONTEND_URL=http://localhost:3000
   ```

### Step 5: Seed the Database (Create Test Data)
```bash
cd server
node seedData.js
```

### Step 6: Start the Application

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm start
```

## 🎯 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🧪 Test Accounts

**Doctor Account:**
- Email: `doctor@healthcare.com`
- Password: `doctor123`

**Patient Account:**
- Email: `patient@healthcare.com`
- Password: `patient123`

## 🔍 Troubleshooting

### Common Issues:

1. **"npm is not recognized"**
   - Node.js is not installed or not in PATH
   - Restart terminal after Node.js installation

2. **MongoDB connection error**
   - Make sure MongoDB is running (if local)
   - Check your MongoDB URI in .env file
   - For Atlas, ensure IP whitelist is configured

3. **Port already in use**
   - Change PORT in .env file
   - Or stop other applications using ports 3000/5000

4. **Cloudinary errors**
   - Verify your Cloudinary credentials in .env
   - Check if API keys are correct

### Testing Video Calls:
1. Open two different browsers (or incognito windows)
2. Login as doctor in one, patient in another
3. Book an appointment as patient
4. Start video call from appointment page
5. Allow camera/microphone permissions

## 📦 Project Features

✅ **Authentication System**
- JWT-based login/registration
- Role-based access (Doctor/Patient)
- Protected routes

✅ **Appointment Management**
- Book, view, cancel appointments
- Real-time status updates
- Conflict detection

✅ **Video Calling**
- WebRTC peer-to-peer connection
- Socket.io signaling
- Call history tracking

✅ **Medical Records**
- File upload with Cloudinary
- PDF/Image support
- Access control

✅ **Real-time Chat**
- Socket.io messaging
- Appointment-based chats
- Message history

✅ **Responsive Design**
- TailwindCSS styling
- Mobile-friendly
- Professional healthcare theme

## 🚀 Ready for Portfolio!

This project demonstrates:
- Full-stack development
- Real-time communication
- Database design
- API security
- Modern frontend development
- File handling
- Authentication/Authorization

Happy coding! 🎉