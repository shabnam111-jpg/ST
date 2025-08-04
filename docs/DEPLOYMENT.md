# Deployment Guide

## Overview
This guide covers deployment options for the Student-Teacher Appointment System.

## Deployment Options

### 1. Firebase Hosting (Recommended)
Firebase Hosting provides excellent integration with Firebase services and CDN performance.

#### Setup Firebase Hosting
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase hosting
firebase init hosting

# Select your Firebase project
# Choose 'public' as your public directory
# Configure as single-page app: No
# Set up automatic builds: No
```

#### Firebase Hosting Configuration
Create `firebase.json`:
```json
{
  "hosting": {
    "public": "public",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**",
      "tests/**",
      "src/**"
    ],
    "rewrites": [
      {
        "source": "/api/**",
        "function": "app"
      },
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs18"
  }
}
```

#### Deploy to Firebase
```bash
# Build the project
npm run build

# Deploy
firebase deploy
```

### 2. Heroku Deployment
Heroku provides easy deployment with automatic scaling.

#### Setup Heroku
```bash
# Install Heroku CLI
# Create Heroku app
heroku create your-app-name

# Add environment variables
heroku config:set NODE_ENV=production
heroku config:set FIREBASE_PROJECT_ID=your-project-id
heroku config:set JWT_SECRET=your-jwt-secret
heroku config:set FIREBASE_PRIVATE_KEY="your-private-key"
heroku config:set FIREBASE_CLIENT_EMAIL=your-client-email

# Deploy
git push heroku main
```

#### Heroku Configuration
Create `Procfile`:
```
web: node server.js
```

### 3. Vercel Deployment
Vercel offers serverless deployment with excellent performance.

#### Setup Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

#### Vercel Configuration
Create `vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    },
    {
      "src": "public/**/*",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/server.js"
    },
    {
      "src": "/(.*)",
      "dest": "/public/$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

### 4. AWS Deployment
Deploy using AWS EC2 or AWS Lambda.

#### AWS EC2 Deployment
```bash
# SSH into EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Install Node.js and npm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone https://github.com/your-username/student-teacher-appointment-system.git
cd student-teacher-appointment-system

# Install dependencies
npm install --production

# Set up environment variables
sudo nano .env

# Install PM2 for process management
sudo npm install -g pm2

# Start application
pm2 start server.js --name "appointment-system"
pm2 startup
pm2 save
```

#### AWS Lambda Deployment
Use Serverless Framework for Lambda deployment.

### 5. DigitalOcean App Platform
Simple deployment with managed hosting.

#### Setup DigitalOcean App
1. Connect your GitHub repository
2. Configure build and run commands:
   - Build: `npm install`
   - Run: `npm start`
3. Add environment variables
4. Deploy

## Environment Configuration

### Production Environment Variables
Create `.env.production`:
```env
NODE_ENV=production
PORT=3000

# Firebase Configuration
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-sender-id
FIREBASE_APP_ID=your-app-id

# Firebase Admin SDK
FIREBASE_ADMIN_PROJECT_ID=your-project-id
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key\n-----END PRIVATE KEY-----\n"
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-change-this-in-production
JWT_EXPIRE=24h

# Security
CORS_ORIGIN=https://your-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000

# Logging
LOG_LEVEL=info
LOG_FILE=logs/production.log
```

## Pre-Deployment Checklist

### Security
- [ ] Environment variables secured
- [ ] JWT secret is strong and unique
- [ ] Firebase security rules configured
- [ ] HTTPS enabled
- [ ] CORS properly configured
- [ ] Rate limiting enabled

### Performance
- [ ] Static assets optimized
- [ ] Gzip compression enabled
- [ ] CDN configured
- [ ] Database queries optimized
- [ ] Caching implemented

### Monitoring
- [ ] Error logging configured
- [ ] Performance monitoring setup
- [ ] Health check endpoints
- [ ] Backup strategy implemented

### Testing
- [ ] All tests passing
- [ ] Load testing completed
- [ ] Security testing done
- [ ] End-to-end testing verified

## Post-Deployment

### Monitoring and Logging
1. Set up application monitoring (e.g., New Relic, DataDog)
2. Configure log aggregation (e.g., LogRocket, Papertrail)
3. Set up uptime monitoring (e.g., Pingdom, UptimeRobot)
4. Configure error tracking (e.g., Sentry, Bugsnag)

### Performance Optimization
1. Enable CDN for static assets
2. Implement database connection pooling
3. Add response caching
4. Optimize Firebase queries
5. Compress responses

### Security Hardening
1. Regular security updates
2. SSL certificate renewal
3. Firewall configuration
4. Access logging
5. Regular backups

### Scaling Considerations
1. Horizontal scaling setup
2. Load balancer configuration
3. Database scaling strategy
4. CDN optimization
5. Caching layer implementation

## Domain and SSL

### Custom Domain Setup
1. Purchase domain from registrar
2. Configure DNS records:
   ```
   A     @     your-server-ip
   CNAME www   your-app-domain.herokuapp.com
   ```
3. Update CORS settings
4. Update Firebase authorized domains

### SSL Certificate
- **Firebase Hosting**: Automatic SSL
- **Heroku**: Automatic SSL for custom domains
- **Vercel**: Automatic SSL
- **AWS**: Use Certificate Manager
- **Self-hosted**: Use Let's Encrypt

## Backup Strategy

### Database Backup
```bash
# Firebase Firestore backup
gcloud firestore export gs://your-backup-bucket/backup-$(date +%Y%m%d)
```

### Application Backup
1. Code repository backup (GitHub/GitLab)
2. Environment configuration backup
3. Static assets backup
4. Log files backup

## Maintenance

### Regular Updates
- [ ] Dependencies updated monthly
- [ ] Security patches applied
- [ ] Performance monitoring reviewed
- [ ] Backup verification
- [ ] SSL certificate renewal

### Health Checks
Create health check endpoint:
```javascript
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version
  });
});
```

## Troubleshooting

### Common Issues
1. **Environment Variables**: Verify all required variables are set
2. **Firebase Connection**: Check service account permissions
3. **CORS Errors**: Update allowed origins
4. **SSL Issues**: Verify certificate installation
5. **Performance**: Monitor response times and optimize queries

### Debug Mode
Enable debug logging in production:
```env
LOG_LEVEL=debug
DEBUG=appointment-system:*
```

## Support and Maintenance

### Documentation
- API documentation (auto-generated)
- User guides
- Administrator manual
- Troubleshooting guide

### Support Channels
- GitHub Issues for bugs
- Documentation for common questions
- Admin dashboard for system monitoring
- Email support for critical issues
