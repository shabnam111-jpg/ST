# Firebase Setup Guide - Step by Step

## 🔥 Complete Firebase Configuration for Student-Teacher Appointment System

This guide will walk you through setting up Firebase from scratch for your appointment booking system.

---

## 📋 **Prerequisites**
- Google account
- Project files already created (✅ You have this)
- Internet connection

---

## 🚀 **Step 1: Create Firebase Project**

### 1.1 Go to Firebase Console
1. Open your web browser
2. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
3. Sign in with your Google account

### 1.2 Create New Project
1. Click **"Create a project"** or **"Add project"**
2. **Project name**: Enter `student-teacher-appointments` (or any name you prefer)
3. **Project ID**: Firebase will auto-generate (note this down - you'll need it)
4. Click **"Continue"**

### 1.3 Google Analytics (Optional)
1. **Enable Google Analytics**: Toggle ON (recommended) or OFF
2. If enabled, select your Analytics account or create new one
3. Click **"Create project"**
4. Wait for project creation (30-60 seconds)
5. Click **"Continue"** when ready

---

## 🗄️ **Step 2: Set Up Firestore Database**

### 2.1 Navigate to Firestore
1. In Firebase Console, click **"Firestore Database"** in left sidebar
2. Click **"Create database"**

### 2.2 Security Rules
1. **Start in test mode** (select this option)
   - Allows read/write access for 30 days
   - We'll secure it later
2. Click **"Next"**

### 2.3 Database Location
1. **Cloud Firestore location**: Choose closest to your users
   - `us-central1` (Iowa) - Good for US
   - `europe-west1` (Belgium) - Good for Europe
   - `asia-southeast1` (Singapore) - Good for Asia
2. Click **"Done"**
3. Wait for database creation

### 2.4 Create Collections (Important!)
Your database needs these collections. Create them now:

1. Click **"Start collection"**
2. **Collection ID**: `users`
3. Click **"Next"**
4. **Document ID**: Click "Auto-ID"
5. Add a temporary field:
   - **Field**: `temp`
   - **Type**: `string`
   - **Value**: `delete_me`
6. Click **"Save"**

Repeat this process for these collections:
- ✅ `users`
- ✅ `teachers`
- ✅ `appointments`
- ✅ `messages`

---

## 🔐 **Step 3: Set Up Authentication**

### 3.1 Enable Authentication
1. Click **"Authentication"** in left sidebar
2. Click **"Get started"**

### 3.2 Enable Sign-in Methods
1. Go to **"Sign-in method"** tab
2. Click **"Email/Password"**
3. **Enable** the first toggle (Email/Password)
4. **Email link** can stay disabled
5. Click **"Save"**

### 3.3 Authorized Domains (Important!)
1. Go to **"Settings"** tab in Authentication
2. Scroll to **"Authorized domains"**
3. Add these domains:
   - `localhost` (should already be there)
   - Your domain when you deploy (add later)

---

## 🔑 **Step 4: Get Web App Configuration**

### 4.1 Add Web App
1. Go to **Project Overview** (home icon in sidebar)
2. Click **"Add app"** 
3. Select **Web app** (`</>` icon)

### 4.2 Register App
1. **App nickname**: `student-teacher-web`
2. **Firebase Hosting**: Check this box ✅
3. Click **"Register app"**

### 4.3 Copy Configuration
You'll see code like this - **COPY IT EXACTLY**:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234567",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

**⚠️ IMPORTANT**: Keep this configuration safe - you'll need it in Step 7!

---

## 🛡️ **Step 5: Create Service Account (Admin SDK)**

### 5.1 Go to Project Settings
1. Click **gear icon** ⚙️ next to "Project Overview"
2. Select **"Project settings"**

### 5.2 Service Accounts Tab
1. Click **"Service accounts"** tab
2. Click **"Generate new private key"**
3. Click **"Generate key"** in the popup
4. A JSON file will download - **KEEP THIS SAFE!**

### 5.3 Note Important Values
From the downloaded JSON file, you'll need:
- `project_id`
- `private_key`
- `client_email`

---

## 📁 **Step 6: Update Your Project Files**

### 6.1 Create .env File
Create a new file in your project root called `.env`:

```bash
# Firebase Web App Configuration
FIREBASE_API_KEY=your-api-key-from-step-4
FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-sender-id
FIREBASE_APP_ID=your-app-id

# Firebase Admin SDK Configuration
FIREBASE_ADMIN_PROJECT_ID=your-project-id
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-very-long-private-key\n-----END PRIVATE KEY-----\n"
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com

# Application Configuration
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-to-something-secure
JWT_EXPIRE=24h

# Security
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 6.2 Update Frontend Configuration
Edit `public/js/config.js` with your Firebase config:

```javascript
// Replace the placeholder config with your actual config from Step 4
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

---

## 🔒 **Step 7: Set Up Security Rules**

### 7.1 Firestore Security Rules
1. Go to **Firestore Database** → **Rules** tab
2. Replace the default rules with this secure configuration:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Teachers collection - users can read approved teachers
    match /teachers/{teacherId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == teacherId;
    }
    
    // Appointments - users can read/write their own appointments
    match /appointments/{appointmentId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.studentId || 
         request.auth.uid == resource.data.teacherId);
    }
    
    // Messages - users can read/write their own messages
    match /messages/{messageId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.senderId || 
         request.auth.uid == resource.data.receiverId);
    }
  }
}
```

3. Click **"Publish"**

### 7.2 Authentication Security
Your authentication is already secure with the settings from Step 3.

---

## 🧪 **Step 8: Test Your Setup**

### 8.1 Install Dependencies
```bash
cd "c:\Users\shabn\OneDrive\Desktop\ST"
npm install
```

### 8.2 Start the Application
```bash
npm start
```

### 8.3 Test in Browser
1. Open `http://localhost:3000`
2. Try to register a new user
3. Check Firebase Console → Authentication → Users
4. You should see the new user appear!

---

## 🚀 **Step 9: Deploy to Firebase Hosting (Optional)**

### 9.1 Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 9.2 Login and Initialize
```bash
firebase login
firebase init hosting
```

### 9.3 Configure Hosting
1. **Select your project** from the list
2. **Public directory**: `public`
3. **Single-page app**: `No`
4. **Overwrite index.html**: `No`

### 9.4 Deploy
```bash
firebase deploy --only hosting
```

---

## ✅ **Step 10: Verification Checklist**

Make sure everything is working:

- [ ] Firebase project created ✅
- [ ] Firestore database created with collections ✅
- [ ] Authentication enabled ✅
- [ ] Web app registered ✅
- [ ] Service account created ✅
- [ ] `.env` file configured ✅
- [ ] Security rules published ✅
- [ ] Application starts without errors ✅
- [ ] User registration works ✅
- [ ] User login works ✅

---

## 🔧 **Troubleshooting Common Issues**

### Issue 1: "Firebase not initialized"
**Solution**: Check your `.env` file and make sure all values are correct.

### Issue 2: "Permission denied"
**Solution**: Check Firestore security rules and make sure they're published.

### Issue 3: "Invalid API key"
**Solution**: Make sure you copied the API key exactly from Step 4.

### Issue 4: "CORS error"
**Solution**: Add your domain to authorized domains in Authentication settings.

### Issue 5: "Private key error"
**Solution**: Make sure the private key in `.env` includes the full key with line breaks.

---

## 🎯 **What's Next?**

After completing this setup:

1. **Test all features** - Register users, create appointments, etc.
2. **Customize the UI** - Modify colors, branding, etc.
3. **Add more features** - Email notifications, file uploads, etc.
4. **Deploy to production** - Use the deployment guide
5. **Monitor usage** - Check Firebase Console regularly

---

## 🆘 **Need Help?**

If you encounter issues:

1. **Check the Firebase Console** for error messages
2. **Look at browser console** for JavaScript errors  
3. **Check server logs** for backend errors
4. **Verify all configuration** values are correct
5. **Test with simple operations** first (like user registration)

---

## 🔐 **Security Best Practices**

1. **Never commit `.env`** to version control
2. **Use strong JWT secrets** in production
3. **Enable Firebase App Check** for production
4. **Monitor authentication logs** regularly
5. **Update security rules** as needed
6. **Use HTTPS** in production
7. **Regular security audits**

---

Your Firebase project is now ready! 🎉

The Student-Teacher Appointment System will work perfectly with this setup. You can now create users, book appointments, and use all the features we built!
