# 🚀 Quick Start Guide

Get your Student-Teacher Appointment System running in 10 minutes!

## 📋 Before You Start

Make sure you have:
- ✅ Node.js installed (version 16 or higher)
- ✅ A Google account for Firebase
- ✅ Internet connection

## 🔥 **Step 1: Set Up Firebase Project (5 minutes)**

### Option A: Use the Interactive Setup (Recommended)
```bash
node firebase-setup.js
```
Choose option 1 and follow the prompts.

### Option B: Manual Setup
1. **Follow the detailed guide**: Open `docs/FIREBASE_SETUP.md`
2. **Create Firebase project** at [console.firebase.google.com](https://console.firebase.google.com)
3. **Enable Firestore** and **Authentication**
4. **Get your configuration** and create `.env` file

## 💻 **Step 2: Install and Run (2 minutes)**

```bash
# Install dependencies
npm install

# Validate your setup
npm run validate

# Start the application
npm start
```

## 🌐 **Step 3: Test Your App (3 minutes)**

1. **Open your browser**: Go to `http://localhost:3000`
2. **Register a new user**: Click "Register" and create an account
3. **Check Firebase Console**: You should see the user in Authentication
4. **Test login**: Log out and log back in

## 🎯 **What You'll See**

### Main Dashboard
- Clean, professional interface
- User authentication system
- Role-based navigation (Student/Teacher/Admin)

### For Students:
- Search and view teachers
- Book appointments
- Send messages to teachers
- View appointment history

### For Teachers:
- Manage availability
- Approve/reject appointments
- View student messages
- Update profile information

### For Admins:
- Approve/reject teacher registrations
- Manage all users
- View system-wide appointments
- Administrative controls

## 🧪 **Optional: Run Tests**

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:auth      # Authentication tests
npm run test:admin     # Admin functionality tests
npm run test:teacher   # Teacher functionality tests  
npm run test:student   # Student functionality tests

# Watch mode for development
npm run test:watch
```

## 🚀 **Deploy Your App**

### Firebase Hosting (Recommended)
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and deploy
firebase login
firebase init hosting
firebase deploy
```

### Other Options
- **Heroku**: See `docs/DEPLOYMENT.md`
- **Vercel**: See `docs/DEPLOYMENT.md`
- **AWS**: See `docs/DEPLOYMENT.md`

## 📚 **Documentation**

| File | Description |
|------|-------------|
| `README.md` | Project overview and features |
| `docs/FIREBASE_SETUP.md` | Detailed Firebase configuration |
| `docs/TESTING.md` | Complete testing guide |
| `docs/DEPLOYMENT.md` | Production deployment guide |

## 🔧 **Useful Commands**

```bash
# Development
npm run dev              # Start with auto-restart
npm run validate         # Check project structure

# Testing
npm test                 # Run all tests
npm run test:coverage    # Run tests with coverage report

# Production
npm start               # Start production server
npm run build           # Build for production
```

## 🆘 **Need Help?**

### Common Issues

**1. Firebase connection error**
- Check your `.env` file configuration
- Verify Firebase project settings
- Ensure Firestore and Auth are enabled

**2. "Permission denied" errors**
- Check Firestore security rules
- Make sure users are authenticated

**3. Port already in use**
- Change PORT in `.env` file
- Or kill the process using the port

**4. Module not found errors**
- Run `npm install` again
- Delete `node_modules` and run `npm install`

### Getting Support

1. **Check documentation** in `docs/` folder
2. **Review error logs** in browser console and terminal
3. **Validate setup** with `npm run validate`
4. **Test individual components** with specific test commands

## 🎉 **You're All Set!**

Your Student-Teacher Appointment System is now running! Here's what you can do next:

### For Development:
1. **Customize the UI** - Edit files in `public/` folder
2. **Add new features** - Extend the API in `src/routes/`
3. **Modify styling** - Update `public/css/styles.css`
4. **Add database collections** - Extend models in `src/models/`

### For Production:
1. **Deploy to cloud** - Use deployment guides
2. **Set up monitoring** - Add error tracking
3. **Configure backups** - Set up automated backups
4. **Scale infrastructure** - Plan for growth

### Key Features Working:
- ✅ User registration and authentication
- ✅ Role-based access control (Student/Teacher/Admin)
- ✅ Appointment booking system
- ✅ Real-time messaging between users
- ✅ Teacher search and filtering
- ✅ Administrative management tools
- ✅ Responsive, professional UI
- ✅ Comprehensive security measures
- ✅ Complete test coverage
- ✅ Production-ready deployment

**Happy coding! 🚀**

---

*Need more detailed information? Check the complete documentation in the `docs/` folder.*
