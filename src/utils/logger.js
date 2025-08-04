const winston = require('winston');
const path = require('path');

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create the logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'appointment-system' },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 10,
    }),
    
    // Write all logs to console in development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Helper functions for different log levels
const loggers = {
  info: (message, meta = {}) => {
    logger.info(message, meta);
  },
  
  error: (message, meta = {}) => {
    logger.error(message, meta);
  },
  
  warn: (message, meta = {}) => {
    logger.warn(message, meta);
  },
  
  debug: (message, meta = {}) => {
    logger.debug(message, meta);
  },
  
  // Log user actions
  userAction: (action, userId, userType, additionalInfo = {}) => {
    logger.info(`User Action: ${action}`, {
      userId,
      userType,
      action,
      timestamp: new Date().toISOString(),
      ...additionalInfo
    });
  },
  
  // Log authentication events
  authEvent: (event, userId, userType, success = true, additionalInfo = {}) => {
    const level = success ? 'info' : 'warn';
    logger[level](`Auth Event: ${event}`, {
      userId,
      userType,
      event,
      success,
      timestamp: new Date().toISOString(),
      ...additionalInfo
    });
  },
  
  // Log appointment events
  appointmentEvent: (event, appointmentId, studentId, teacherId, additionalInfo = {}) => {
    logger.info(`Appointment Event: ${event}`, {
      appointmentId,
      studentId,
      teacherId,
      event,
      timestamp: new Date().toISOString(),
      ...additionalInfo
    });
  }
};

module.exports = loggers;
