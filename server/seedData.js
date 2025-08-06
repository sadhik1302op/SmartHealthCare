const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-healthcare', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB for seeding'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Sample data
const doctors = [
  {
    firstName: 'Dr. Sarah',
    lastName: 'Johnson',
    email: 'doctor@healthcare.com',
    password: 'doctor123',
    userType: 'doctor',
    phone: '+1234567890',
    specialization: 'Cardiology',
    licenseNumber: 'MD123456',
    experience: 8,
    education: [
      {
        degree: 'MD',
        institution: 'Harvard Medical School',
        year: 2015
      },
      {
        degree: 'Residency',
        institution: 'Johns Hopkins Hospital',
        year: 2019
      }
    ],
    isVerified: true
  },
  {
    firstName: 'Dr. Michael',
    lastName: 'Chen',
    email: 'michael.chen@healthcare.com',
    password: 'doctor123',
    userType: 'doctor',
    phone: '+1234567891',
    specialization: 'Neurology',
    licenseNumber: 'MD123457',
    experience: 12,
    education: [
      {
        degree: 'MD',
        institution: 'Stanford Medical School',
        year: 2012
      },
      {
        degree: 'Fellowship',
        institution: 'Mayo Clinic',
        year: 2018
      }
    ],
    isVerified: true
  },
  {
    firstName: 'Dr. Emily',
    lastName: 'Davis',
    email: 'emily.davis@healthcare.com',
    password: 'doctor123',
    userType: 'doctor',
    phone: '+1234567892',
    specialization: 'Pediatrics',
    licenseNumber: 'MD123458',
    experience: 6,
    education: [
      {
        degree: 'MD',
        institution: 'UCLA Medical School',
        year: 2017
      },
      {
        degree: 'Residency',
        institution: 'Children\'s Hospital',
        year: 2021
      }
    ],
    isVerified: true
  },
  {
    firstName: 'Dr. James',
    lastName: 'Wilson',
    email: 'james.wilson@healthcare.com',
    password: 'doctor123',
    userType: 'doctor',
    phone: '+1234567893',
    specialization: 'Orthopedics',
    licenseNumber: 'MD123459',
    experience: 15,
    education: [
      {
        degree: 'MD',
        institution: 'Yale Medical School',
        year: 2008
      },
      {
        degree: 'Fellowship',
        institution: 'Cleveland Clinic',
        year: 2014
      }
    ],
    isVerified: true
  },
  {
    firstName: 'Dr. Lisa',
    lastName: 'Brown',
    email: 'lisa.brown@healthcare.com',
    password: 'doctor123',
    userType: 'doctor',
    phone: '+1234567894',
    specialization: 'Dermatology',
    licenseNumber: 'MD123460',
    experience: 10,
    education: [
      {
        degree: 'MD',
        institution: 'Columbia Medical School',
        year: 2013
      },
      {
        degree: 'Residency',
        institution: 'NYU Medical Center',
        year: 2017
      }
    ],
    isVerified: true
  }
];

const patients = [
  {
    firstName: 'John',
    lastName: 'Smith',
    email: 'patient@healthcare.com',
    password: 'patient123',
    userType: 'patient',
    phone: '+1987654321',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    bloodGroup: 'A+',
    emergencyContact: {
      name: 'Jane Smith',
      phone: '+1987654322',
      relationship: 'Spouse'
    },
    medicalHistory: [
      {
        condition: 'Hypertension',
        diagnosedDate: '2020-01-15',
        status: 'chronic'
      }
    ],
    isVerified: true
  },
  {
    firstName: 'Maria',
    lastName: 'Garcia',
    email: 'maria.garcia@healthcare.com',
    password: 'patient123',
    userType: 'patient',
    phone: '+1987654323',
    dateOfBirth: '1990-07-22',
    gender: 'female',
    bloodGroup: 'O+',
    emergencyContact: {
      name: 'Carlos Garcia',
      phone: '+1987654324',
      relationship: 'Brother'
    },
    medicalHistory: [
      {
        condition: 'Diabetes Type 2',
        diagnosedDate: '2018-06-10',
        status: 'chronic'
      }
    ],
    isVerified: true
  },
  {
    firstName: 'David',
    lastName: 'Lee',
    email: 'david.lee@healthcare.com',
    password: 'patient123',
    userType: 'patient',
    phone: '+1987654325',
    dateOfBirth: '1978-11-08',
    gender: 'male',
    bloodGroup: 'B+',
    emergencyContact: {
      name: 'Sarah Lee',
      phone: '+1987654326',
      relationship: 'Wife'
    },
    medicalHistory: [
      {
        condition: 'Asthma',
        diagnosedDate: '2015-03-20',
        status: 'chronic'
      }
    ],
    isVerified: true
  },
  {
    firstName: 'Jennifer',
    lastName: 'Taylor',
    email: 'jennifer.taylor@healthcare.com',
    password: 'patient123',
    userType: 'patient',
    phone: '+1987654327',
    dateOfBirth: '1992-04-12',
    gender: 'female',
    bloodGroup: 'AB+',
    emergencyContact: {
      name: 'Robert Taylor',
      phone: '+1987654328',
      relationship: 'Father'
    },
    medicalHistory: [
      {
        condition: 'Migraine',
        diagnosedDate: '2019-09-05',
        status: 'chronic'
      }
    ],
    isVerified: true
  },
  {
    firstName: 'Robert',
    lastName: 'Anderson',
    email: 'robert.anderson@healthcare.com',
    password: 'patient123',
    userType: 'patient',
    phone: '+1987654329',
    dateOfBirth: '1983-12-03',
    gender: 'male',
    bloodGroup: 'A-',
    emergencyContact: {
      name: 'Linda Anderson',
      phone: '+1987654330',
      relationship: 'Sister'
    },
    medicalHistory: [
      {
        condition: 'High Cholesterol',
        diagnosedDate: '2021-02-14',
        status: 'chronic'
      }
    ],
    isVerified: true
  }
];

// Seed function
async function seedData() {
  try {
    console.log('🌱 Starting to seed data...');

    // Clear existing data
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Create doctors
    console.log('👨‍⚕️  Creating doctors...');
    for (const doctorData of doctors) {
      const doctor = new User(doctorData);
      await doctor.save();
      console.log(`✅ Created doctor: ${doctor.firstName} ${doctor.lastName}`);
    }

    // Create patients
    console.log('👨‍💻 Creating patients...');
    for (const patientData of patients) {
      const patient = new User(patientData);
      await patient.save();
      console.log(`✅ Created patient: ${patient.firstName} ${patient.lastName}`);
    }

    console.log('🎉 Data seeding completed successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('👨‍⚕️  Doctor: doctor@healthcare.com / doctor123');
    console.log('👨‍💻 Patient: patient@healthcare.com / patient123');
    console.log('\n🔗 You can now start the application and test the features!');

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the seed function
seedData(); 