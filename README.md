# Student-Teacher Appointment System 🎓

A professional web-based appointment booking system that connects students and teachers, making academic consultations more accessible and organized.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)
![Firebase](https://img.shields.io/badge/firebase-%23039BE5.svg?style=flat&logo=firebase)

## 🌟 Features

### For Students
- 📅 **Easy Appointment Booking** - Book appointments with teachers instantly
- 🔍 **Teacher Search** - Find teachers by department, subject, or name  
- 💬 **Messaging System** - Send messages about appointment purposes and follow-ups
- ⭐ **Rating System** - Rate appointments and help other students
- 📱 **Real-time Updates** - Get instant notifications about appointment status
- 📊 **Dashboard** - View upcoming appointments and statistics

### For Teachers  
- ✅ **Appointment Management** - Approve, reject, or reschedule appointments
- 📋 **Schedule Management** - Set availability and consultation hours
- 💬 **Student Communication** - Respond to student messages and queries
- 📈 **Analytics** - View appointment statistics and ratings
- 🔔 **Notifications** - Real-time updates on new appointment requests

### For Administrators
- 👥 **User Management** - Manage students and teachers
- ✅ **Teacher Approval** - Approve new teacher registrations
- 📊 **System Analytics** - View comprehensive system statistics
- 🛠️ **System Configuration** - Configure system settings
- 📋 **Activity Monitoring** - Monitor all system activities

## 🏗️ System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Firebase      │
│   (HTML/CSS/JS) │◄──►│   (Node.js)     │◄──►│   (Database)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                        │                        │
        │                        │                        │
    ┌───▼────┐              ┌────▼────┐              ┌────▼────┐
    │ Users  │              │ Express │              │Firestore│
    │Browser │              │ Server  │              │Database │
    └────────┘              └─────────┘              └─────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js (>= 14.0.0)
- npm or yarn
- Firebase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/shabnam111-jpg/ST.git
   cd ST
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a new Firebase project at https://console.firebase.google.com
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Generate service account key for admin SDK

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your Firebase configuration:
   ```env
   # Firebase Configuration
   FIREBASE_API_KEY=your_firebase_api_key_here
   FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   FIREBASE_PROJECT_ID=your_project_id_here
   FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
   FIREBASE_APP_ID=your_app_id_here
   
   # Firebase Admin SDK
   FIREBASE_PRIVATE_KEY_ID=your_private_key_id_here
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour_private_key_here\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your_project_id.iam.gserviceaccount.com
   FIREBASE_CLIENT_ID=your_client_id_here
   FIREBASE_CLIENT_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40your_project_id.iam.gserviceaccount.com
   ```

5. **Update Firebase config in frontend**
   
   Edit `public/js/config.js` with your Firebase web configuration.

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Access the application**
   
   Open your browser and navigate to `http://localhost:3000`

## 📱 Usage

### For Students

1. **Registration & Login**
   - Register with email and password
   - Students are automatically approved
   - Login to access the dashboard

2. **Finding Teachers**
   - Use the search functionality to find teachers
   - Filter by department or subject
   - View teacher profiles and ratings

3. **Booking Appointments**
   - Select a teacher and available time slot
   - Provide appointment purpose and details
   - Wait for teacher approval

4. **Managing Appointments**
   - View all appointments in dashboard
   - Cancel appointments if needed
   - Rate completed appointments

### For Teachers

1. **Registration & Approval**
   - Register with teacher role
   - Wait for admin approval
   - Complete profile with department and subject details

2. **Managing Schedule**
   - Set availability hours
   - Define consultation time slots
   - Update availability status

3. **Handling Appointments**
   - Review appointment requests
   - Approve or reject with notes
   - Mark appointments as completed

### For Administrators

1. **User Management**
   - Approve new teacher registrations
   - Manage user accounts
   - Deactivate or delete users

2. **System Monitoring**
   - View system statistics
   - Monitor appointments
   - Review user activities

## 🛠️ API Documentation

### Authentication Endpoints

```
POST /api/auth/register     - Register new user
POST /api/auth/login        - User login
GET  /api/auth/profile      - Get user profile
PUT  /api/auth/profile      - Update user profile
POST /api/auth/logout       - User logout
```

### Student Endpoints

```
GET  /api/student/dashboard           - Get dashboard data
GET  /api/student/teachers/search     - Search teachers
POST /api/student/appointments        - Book appointment
GET  /api/student/appointments        - Get student appointments
PUT  /api/student/appointments/:id/cancel - Cancel appointment
GET  /api/student/messages            - Get messages
POST /api/student/messages            - Send message
```

### Teacher Endpoints

```
GET  /api/teacher/dashboard           - Get dashboard data
GET  /api/teacher/profile             - Get teacher profile
PUT  /api/teacher/profile             - Update teacher profile
GET  /api/teacher/appointments        - Get teacher appointments
PUT  /api/teacher/appointments/:id/approve - Approve appointment
PUT  /api/teacher/appointments/:id/reject  - Reject appointment
GET  /api/teacher/schedule            - Get schedule
POST /api/teacher/schedule            - Create schedule
```

### Admin Endpoints

```
GET  /api/admin/dashboard             - Get admin dashboard
GET  /api/admin/users                 - Get all users
PUT  /api/admin/users/:id/approve     - Approve user
GET  /api/admin/appointments          - Get all appointments
GET  /api/admin/health                - System health check
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Cases

- **Authentication Tests**
  - User registration
  - User login/logout
  - Token validation
  - Role-based access

- **Appointment Tests**
  - Booking appointments
  - Conflict detection
  - Status updates
  - Cancellation

- **Message Tests**
  - Sending messages
  - Reading messages
  - Message search

- **API Tests**
  - Endpoint validation
  - Error handling
  - Rate limiting

## 📊 Database Schema

### Collections

#### Users
```json
{
  "uid": "string",
  "email": "string",
  "firstName": "string", 
  "lastName": "string",
  "role": "student|teacher|admin",
  "isActive": "boolean",
  "isApproved": "boolean",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

#### Teachers
```json
{
  "uid": "string",
  "department": "string",
  "subject": "string",
  "qualification": "string",
  "experience": "number",
  "bio": "string",
  "rating": "number",
  "isAvailable": "boolean"
}
```

#### Appointments
```json
{
  "id": "string",
  "studentId": "string",
  "teacherId": "string", 
  "date": "string",
  "time": "string",
  "duration": "number",
  "purpose": "string",
  "status": "pending|approved|rejected|completed|cancelled",
  "notes": "string",
  "rating": "number",
  "feedback": "string"
}
```

## 🔐 Security Features

- **Authentication**: Firebase Authentication with JWT tokens
- **Authorization**: Role-based access control
- **Input Validation**: Server-side validation for all inputs
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS**: Proper CORS configuration
- **Helmet**: Security headers with Helmet.js
- **Environment Variables**: Sensitive data in environment variables

## 📈 Performance Optimization

- **Caching**: Response caching for frequently accessed data
- **Pagination**: Paginated responses for large datasets
- **Indexing**: Proper Firestore indexing for queries
- **Compression**: Gzip compression for responses
- **Minification**: CSS and JS minification in production
- **CDN**: Static assets served via CDN

## 🌐 Deployment

### Local Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
docker build -t st-appointment-system .
docker run -p 3000:3000 st-appointment-system
```

### Cloud Deployment Options

1. **Heroku**
   ```bash
   heroku create your-app-name
   git push heroku main
   ```

2. **Vercel**
   ```bash
   vercel --prod
   ```

3. **Google Cloud Platform**
   ```bash
   gcloud app deploy
   ```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Environment (development/production) | Yes |
| `PORT` | Server port | No |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `FIREBASE_API_KEY` | Firebase API key | Yes |
| `FIREBASE_PRIVATE_KEY` | Firebase admin private key | Yes |
| `JWT_SECRET` | JWT secret key | Yes |
| `LOG_LEVEL` | Logging level | No |

## 📝 Logging

The system uses Winston for comprehensive logging:

- **Error Logs**: All errors with stack traces
- **User Actions**: All user activities
- **Authentication Events**: Login/logout events
- **Appointment Events**: Appointment lifecycle events
- **API Requests**: All API calls with response times

Logs are stored in:
- `logs/error.log` - Error logs only
- `logs/combined.log` - All logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow ES6+ JavaScript standards
- Use meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Firebase** for providing excellent backend services
- **Bootstrap** for the responsive UI framework
- **Express.js** for the robust web framework
- **Winston** for comprehensive logging
- **Font Awesome** for beautiful icons

## 📞 Support

For support, email support@stappointments.com or create an issue in the GitHub repository.

## 🗺️ Roadmap

- [ ] Mobile app development
- [ ] Email notifications
- [ ] Calendar integration
- [ ] Video conferencing integration
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] File sharing capabilities
- [ ] Automated reminders

---

**Made with ❤️ for education**

