const { getFirebaseInstances } = require('../config/firebase');
const logger = require('../utils/logger');

class Message {
  constructor(data) {
    this.id = data.id;
    this.senderId = data.senderId;
    this.recipientId = data.recipientId;
    this.subject = data.subject;
    this.message = data.message;
    this.isRead = data.isRead || false;
    this.priority = data.priority || 'normal'; // low, normal, high
    this.attachments = data.attachments || [];
    this.relatedAppointmentId = data.relatedAppointmentId || null;
    this.createdAt = data.createdAt || new Date();
    this.readAt = data.readAt || null;
  }

  // Create new message
  static async create(messageData) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const messageRef = adminFirestore.collection('messages').doc();
      
      const message = new Message({
        id: messageRef.id,
        ...messageData
      });

      await messageRef.set({
        ...message,
        createdAt: new Date()
      });

      logger.userAction('Message sent', message.senderId, 'unknown', {
        recipientId: message.recipientId,
        subject: message.subject,
        messageId: message.id
      });

      return message;
    } catch (error) {
      logger.error('Error creating message', { error: error.message, messageData });
      throw error;
    }
  }

  // Get message by ID
  static async getById(id) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const doc = await adminFirestore.collection('messages').doc(id).get();
      
      if (!doc.exists) {
        return null;
      }

      return new Message({ id, ...doc.data() });
    } catch (error) {
      logger.error('Error getting message by ID', { error: error.message, id });
      throw error;
    }
  }

  // Get messages for a user (inbox)
  static async getInbox(userId, limit = 10, offset = 0, isRead = null) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      let query = adminFirestore.collection('messages')
        .where('recipientId', '==', userId);
      
      if (isRead !== null) {
        query = query.where('isRead', '==', isRead);
      }

      const snapshot = await query
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      const messages = [];
      for (const doc of snapshot.docs) {
        const messageData = doc.data();
        
        // Get sender details
        const senderDoc = await adminFirestore.collection('users').doc(messageData.senderId).get();
        const senderData = senderDoc.exists ? senderDoc.data() : {};

        messages.push({
          ...new Message({ id: doc.id, ...messageData }),
          sender: {
            firstName: senderData.firstName,
            lastName: senderData.lastName,
            email: senderData.email,
            role: senderData.role
          }
        });
      }

      return messages;
    } catch (error) {
      logger.error('Error getting inbox messages', { error: error.message, userId, limit, offset, isRead });
      throw error;
    }
  }

  // Get sent messages for a user
  static async getSentMessages(userId, limit = 10, offset = 0) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const snapshot = await adminFirestore.collection('messages')
        .where('senderId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset(offset)
        .get();

      const messages = [];
      for (const doc of snapshot.docs) {
        const messageData = doc.data();
        
        // Get recipient details
        const recipientDoc = await adminFirestore.collection('users').doc(messageData.recipientId).get();
        const recipientData = recipientDoc.exists ? recipientDoc.data() : {};

        messages.push({
          ...new Message({ id: doc.id, ...messageData }),
          recipient: {
            firstName: recipientData.firstName,
            lastName: recipientData.lastName,
            email: recipientData.email,
            role: recipientData.role
          }
        });
      }

      return messages;
    } catch (error) {
      logger.error('Error getting sent messages', { error: error.message, userId, limit, offset });
      throw error;
    }
  }

  // Get conversation between two users
  static async getConversation(userId1, userId2, limit = 20, offset = 0) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      // Get messages in both directions
      const [snapshot1, snapshot2] = await Promise.all([
        adminFirestore.collection('messages')
          .where('senderId', '==', userId1)
          .where('recipientId', '==', userId2)
          .get(),
        adminFirestore.collection('messages')
          .where('senderId', '==', userId2)
          .where('recipientId', '==', userId1)
          .get()
      ]);

      const messages = [];
      
      // Combine and sort messages
      [...snapshot1.docs, ...snapshot2.docs].forEach(doc => {
        messages.push(new Message({ id: doc.id, ...doc.data() }));
      });

      // Sort by creation date
      messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Apply pagination
      return messages.slice(offset, offset + limit);
    } catch (error) {
      logger.error('Error getting conversation', { error: error.message, userId1, userId2, limit, offset });
      throw error;
    }
  }

  // Mark message as read
  static async markAsRead(id) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      await adminFirestore.collection('messages').doc(id).update({
        isRead: true,
        readAt: new Date()
      });

      const message = await Message.getById(id);
      
      logger.userAction('Message marked as read', message.recipientId, 'unknown', {
        messageId: id
      });

      return message;
    } catch (error) {
      logger.error('Error marking message as read', { error: error.message, id });
      throw error;
    }
  }

  // Mark multiple messages as read
  static async markMultipleAsRead(messageIds) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const batch = adminFirestore.batch();

      messageIds.forEach(id => {
        const messageRef = adminFirestore.collection('messages').doc(id);
        batch.update(messageRef, {
          isRead: true,
          readAt: new Date()
        });
      });

      await batch.commit();

      logger.userAction('Multiple messages marked as read', 'unknown', 'unknown', {
        messageIds: messageIds,
        count: messageIds.length
      });

      return true;
    } catch (error) {
      logger.error('Error marking multiple messages as read', { error: error.message, messageIds });
      throw error;
    }
  }

  // Delete message
  static async delete(id) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const message = await Message.getById(id);
      
      if (!message) {
        throw new Error('Message not found');
      }

      await adminFirestore.collection('messages').doc(id).delete();

      logger.userAction('Message deleted', message.senderId, 'unknown', {
        messageId: id,
        recipientId: message.recipientId
      });

      return true;
    } catch (error) {
      logger.error('Error deleting message', { error: error.message, id });
      throw error;
    }
  }

  // Get unread message count for user
  static async getUnreadCount(userId) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      const snapshot = await adminFirestore.collection('messages')
        .where('recipientId', '==', userId)
        .where('isRead', '==', false)
        .get();

      return snapshot.size;
    } catch (error) {
      logger.error('Error getting unread message count', { error: error.message, userId });
      throw error;
    }
  }

  // Search messages
  static async search(userId, searchTerm, limit = 10, offset = 0) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      // Get all messages for the user (inbox and sent)
      const [inboxSnapshot, sentSnapshot] = await Promise.all([
        adminFirestore.collection('messages')
          .where('recipientId', '==', userId)
          .get(),
        adminFirestore.collection('messages')
          .where('senderId', '==', userId)
          .get()
      ]);

      const messages = [];
      const search = searchTerm.toLowerCase();

      // Search in inbox messages
      for (const doc of inboxSnapshot.docs) {
        const messageData = doc.data();
        const searchableText = [
          messageData.subject || '',
          messageData.message || ''
        ].join(' ').toLowerCase();

        if (searchableText.includes(search)) {
          // Get sender details
          const senderDoc = await adminFirestore.collection('users').doc(messageData.senderId).get();
          const senderData = senderDoc.exists ? senderDoc.data() : {};

          messages.push({
            ...new Message({ id: doc.id, ...messageData }),
            type: 'received',
            sender: {
              firstName: senderData.firstName,
              lastName: senderData.lastName,
              email: senderData.email,
              role: senderData.role
            }
          });
        }
      }

      // Search in sent messages
      for (const doc of sentSnapshot.docs) {
        const messageData = doc.data();
        const searchableText = [
          messageData.subject || '',
          messageData.message || ''
        ].join(' ').toLowerCase();

        if (searchableText.includes(search)) {
          // Get recipient details
          const recipientDoc = await adminFirestore.collection('users').doc(messageData.recipientId).get();
          const recipientData = recipientDoc.exists ? recipientDoc.data() : {};

          messages.push({
            ...new Message({ id: doc.id, ...messageData }),
            type: 'sent',
            recipient: {
              firstName: recipientData.firstName,
              lastName: recipientData.lastName,
              email: recipientData.email,
              role: recipientData.role
            }
          });
        }
      }

      // Sort by creation date
      messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Apply pagination
      return messages.slice(offset, offset + limit);
    } catch (error) {
      logger.error('Error searching messages', { error: error.message, userId, searchTerm, limit, offset });
      throw error;
    }
  }

  // Get message statistics
  static async getStats(userId = null) {
    try {
      const { adminFirestore } = getFirebaseInstances();
      
      if (userId) {
        // Get stats for specific user
        const [inboxSnapshot, sentSnapshot, unreadSnapshot] = await Promise.all([
          adminFirestore.collection('messages')
            .where('recipientId', '==', userId)
            .get(),
          adminFirestore.collection('messages')
            .where('senderId', '==', userId)
            .get(),
          adminFirestore.collection('messages')
            .where('recipientId', '==', userId)
            .where('isRead', '==', false)
            .get()
        ]);

        return {
          received: inboxSnapshot.size,
          sent: sentSnapshot.size,
          unread: unreadSnapshot.size,
          total: inboxSnapshot.size + sentSnapshot.size
        };
      } else {
        // Get global stats (for admin)
        const allMessagesSnapshot = await adminFirestore.collection('messages').get();
        const unreadSnapshot = await adminFirestore.collection('messages')
          .where('isRead', '==', false)
          .get();

        return {
          total: allMessagesSnapshot.size,
          unread: unreadSnapshot.size,
          read: allMessagesSnapshot.size - unreadSnapshot.size
        };
      }
    } catch (error) {
      logger.error('Error getting message stats', { error: error.message, userId });
      throw error;
    }
  }

  // Reply to a message
  static async reply(originalMessageId, replyData) {
    try {
      const originalMessage = await Message.getById(originalMessageId);
      
      if (!originalMessage) {
        throw new Error('Original message not found');
      }

      // Create reply with reference to original message
      const reply = await Message.create({
        ...replyData,
        recipientId: originalMessage.senderId,
        subject: `Re: ${originalMessage.subject}`,
        relatedAppointmentId: originalMessage.relatedAppointmentId
      });

      logger.userAction('Message reply sent', replyData.senderId, 'unknown', {
        originalMessageId,
        replyMessageId: reply.id,
        recipientId: originalMessage.senderId
      });

      return reply;
    } catch (error) {
      logger.error('Error replying to message', { error: error.message, originalMessageId, replyData });
      throw error;
    }
  }
}

module.exports = Message;
