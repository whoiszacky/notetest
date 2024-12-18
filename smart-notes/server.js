const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Express App
const app = express();

// CORS configuration
const allowedOrigins = [
  'chrome-extension://aokppcjdndajaeafohfpailolpnajchp', // Allow your extension
  'http://localhost:3000' // Allow your local development server
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

app.use(express.json());

// Mongoose Schema for Notes
const NoteSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true 
  },
  text: { 
    type: String, 
    required: true 
  },
  subject: { 
    type: String, 
    default: 'General' 
  },
  url: { 
    type: String 
  },
  tags: [String],
  context: {
    pageTitle: String,
    selectedText: String
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  highlights: [{
    color: String,
    range: {
      start: Number,
      end: Number
    }
  }]
});

const Note = mongoose.model('Note', NoteSchema);

// Routes
app.post('/api/notes', async (req, res) => {
  try {
    const { userId, text, subject, url, tags, context } = req.body;
    
    // Log the request body to debug
    console.log('Received note data:', req.body);

    // Create new note
    const newNote = new Note({
      userId,
      text,
      subject,
      url,
      tags: tags || [],
      context: context || {},
      createdAt: new Date()
    });

    await newNote.save();

    res.status(201).json({
      message: 'Note saved successfully',
      note: newNote
    });
  } catch (error) {
    console.error('Error saving note:', error.message);
    res.status(500).json({ 
      message: 'Error saving note', 
      error: error.message 
    });
  }
});

// Get notes by subject or user
app.get('/api/notes', async (req, res) => {
  try {
    const { userId, subject } = req.query;
    
    const filter = { userId };
    if (subject) filter.subject = subject;

    const notes = await Note.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(notes);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching notes', 
      error: error.message 
    });
  }
});

// Update note
app.put('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedNote = await Note.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true }
    );

    if (!updatedNote) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({
      message: 'Note updated successfully',
      note: updatedNote
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error updating note', 
      error: error.message 
    });
  }
});

// Delete note
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedNote = await Note.findByIdAndDelete(id);

    if (!deletedNote) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({
      message: 'Note deleted successfully',
      note: deletedNote
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error deleting note', 
      error: error.message 
    });
  }
});

// Connect to MongoDB and start server
mongoose.connect('mongodb://localhost:27017/smart-notes-db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connected to MongoDB');
}).catch(error => {
  console.error('Error connecting to MongoDB:', error.message);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;