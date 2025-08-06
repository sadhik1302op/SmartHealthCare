# 🩺 Smart Healthcare Web Application

A comprehensive full-stack healthcare platform enabling real-time video consultations between doctors and patients.

## ✨ Features

- **🔐 Authentication System**: Separate login/registration for doctors and patients
- **📞 Real-time Video Calls**: WebRTC-powered video consultations
- **📅 Appointment Management**: Book, manage, and track appointments
- **📄 Medical Records**: Upload and view medical documents (PDFs/images)
- **💬 Real-time Chat**: In-app messaging system
- **📊 Health Dashboard**: Patient health tracking and analytics
- **🌐 Responsive Design**: Mobile-friendly interface

## 🛠 Tech Stack

- **Frontend**: React.js + TailwindCSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB
- **Authentication**: JWT + bcrypt
- **Video Calls**: WebRTC + Socket.io
- **File Upload**: Multer + Cloudinary
- **Real-time**: Socket.io

## 📁 Project Structure

```
smart-healthcare/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/     # Reusable components
│       ├── pages/         # Page components
│       ├── context/       # React context
│       ├── hooks/         # Custom hooks
│       └── utils/         # Utility functions
├── server/                 # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # MongoDB models
│   ├── middleware/       # Custom middleware
│   ├── routes/           # API routes
│   └── utils/            # Utility functions
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd smart-healthcare
```

2. **Install dependencies**
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

3. **Environment Setup**
```bash
# In server directory, create .env file
cp .env.example .env
```

4. **Configure Environment Variables**
```env
# Server/.env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-healthcare
JWT_SECRET=your-super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=your-cloudinary-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-secret
```

5. **Start the application**
```bash
# Start backend (from server directory)
npm run dev

# Start frontend (from client directory)
npm start
```

6. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 👥 User Types

### Doctor Features
- Dashboard with patient list
- Appointment management
- Video call consultations
- Medical record access
- Patient chat

### Patient Features
- Health dashboard
- Appointment booking
- Video call access
- Medical record upload/view
- Chat with doctor

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Appointments
- `GET /api/appointments` - Get appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Medical Records
- `GET /api/records` - Get medical records
- `POST /api/records` - Upload medical record
- `DELETE /api/records/:id` - Delete record

### Video Calls
- `POST /api/calls/start` - Start video call
- `POST /api/calls/end` - End video call

## 🧪 Testing

### Test Accounts
**Doctor:**
- Email: doctor@healthcare.com
- Password: doctor123

**Patient:**
- Email: patient@healthcare.com
- Password: patient123

## 📱 Features Demo

1. **Registration/Login**: Create accounts for doctors and patients
2. **Dashboard**: View personalized dashboards
3. **Appointments**: Book and manage appointments
4. **Video Calls**: Test real-time video consultations
5. **Medical Records**: Upload and view documents
6. **Chat**: Real-time messaging

## 🚀 Deployment

### Backend Deployment (Heroku)
```bash
cd server
heroku create your-app-name
git push heroku main
```

### Frontend Deployment (Netlify/Vercel)
```bash
cd client
npm run build
# Deploy build folder
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Your Name - Smart Healthcare Web Application

---

**Note**: This is a portfolio project demonstrating full-stack development skills with modern web technologies. 