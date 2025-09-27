const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Get user's chats
router.get('/', authenticateToken, (req, res) => {
  try {
    const chats = db.getChatsByUserId(req.user.userId);
    
    // Populate other participant information
    const chatsWithParticipants = chats.map(chat => {
      const otherParticipantId = chat.participant1Id === req.user.userId 
        ? chat.participant2Id 
        : chat.participant1Id;
      
      const otherParticipant = db.findUserById(otherParticipantId);
      const { password, ...participantWithoutPassword } = otherParticipant;
      
      return {
        ...chat,
        otherParticipant: participantWithoutPassword
      };
    });

    res.json(chatsWithParticipants);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get messages for a chat
router.get('/:chatId/messages', authenticateToken, (req, res) => {
  try {
    const chat = db.chats.find(c => c.id === req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is participant
    if (chat.participant1Id !== req.user.userId && chat.participant2Id !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to view this chat' });
    }

    const messages = db.getMessagesByChatId(req.params.chatId);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send a message
router.post('/:chatId/messages', authenticateToken, (req, res) => {
  try {
    const { content, type = 'text' } = req.body;
    
    const chat = db.chats.find(c => c.id === req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is participant
    if (chat.participant1Id !== req.user.userId && chat.participant2Id !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to send messages in this chat' });
    }

    const message = db.createMessage({
      chatId: req.params.chatId,
      senderId: req.user.userId,
      content,
      type
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Upload file in chat
router.post('/:chatId/upload', authenticateToken, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const chat = db.chats.find(c => c.id === req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is participant
    if (chat.participant1Id !== req.user.userId && chat.participant2Id !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to upload files in this chat' });
    }

    const message = db.createMessage({
      chatId: req.params.chatId,
      senderId: req.user.userId,
      content: req.file.filename,
      type: 'file',
      originalName: req.file.originalname
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
