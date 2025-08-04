const { initializeApp } = require('firebase/app');
const { getFirestore, connectFirestoreEmulator } = require('firebase/firestore');
const { initializeApp: initializeAdminApp, cert } = require('firebase-admin/app');
const { getFirestore: getAdminFirestore } = require('firebase-admin/firestore');

// Test Firebase configuration
const testFirebaseConfig = {
  apiKey: "test-api-key",
  authDomain: "test-project.firebaseapp.com",
  projectId: "test-project",
  storageBucket: "test-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "test-app-id"
};

// Initialize Firebase for testing
const testApp = initializeApp(testFirebaseConfig, 'test-app');
const testDb = getFirestore(testApp);

// Initialize Firebase Admin for testing
const testAdminApp = initializeAdminApp({
  credential: cert({
    projectId: "test-project",
    clientEmail: "test@test-project.iam.gserviceaccount.com",
    privateKey: "-----BEGIN PRIVATE KEY-----\ntest-private-key\n-----END PRIVATE KEY-----\n"
  }),
  projectId: "test-project"
}, 'test-admin-app');

const testAdminDb = getAdminFirestore(testAdminApp);

// Connect to Firestore emulator for testing
if (process.env.NODE_ENV === 'test') {
  try {
    connectFirestoreEmulator(testDb, 'localhost', 8080);
  } catch (error) {
    // Emulator already connected
  }
}

// Test utility functions
const clearTestData = async () => {
  try {
    // Clear all test collections
    const collections = ['users', 'teachers', 'appointments', 'messages'];
    
    for (const collection of collections) {
      const snapshot = await testAdminDb.collection(collection).get();
      const batch = testAdminDb.batch();
      
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
    }
  } catch (error) {
    console.log('Test data cleanup error:', error.message);
  }
};

const createTestUser = async (userData) => {
  try {
    const userRef = testAdminDb.collection('users').doc();
    await userRef.set({
      ...userData,
      uid: userRef.id,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return { ...userData, uid: userRef.id };
  } catch (error) {
    console.log('Test user creation error:', error.message);
    return null;
  }
};

// Jest setup and teardown
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.FIREBASE_PROJECT_ID = 'test-project';
  
  // Clear any existing test data
  await clearTestData();
});

afterAll(async () => {
  // Clean up test data
  await clearTestData();
  
  // Close Firebase connections
  try {
    await testApp.delete();
    await testAdminApp.delete();
  } catch (error) {
    console.log('Firebase cleanup error:', error.message);
  }
});

// Export test utilities
module.exports = {
  testApp,
  testDb,
  testAdminApp,
  testAdminDb,
  clearTestData,
  createTestUser
};
