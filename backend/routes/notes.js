const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

const QuickNote = require('../models/QuickNote');
const TaskTree = require('../models/TaskTree');
const DiagramTree = require('../models/DiagramTree');

// ============== Quick Notes Routes ==============

// GET all quick notes for the logged-in user
router.get('/quick', auth, async (req, res) => {
    try {
        const notes = await QuickNote.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(notes);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// POST a new quick note
router.post('/quick', auth, async (req, res) => {
    const { title, content, color, isCompleted } = req.body;
    try {
        const newNote = new QuickNote({
            user: req.user.id,
            title,
            content,
            color,
            isCompleted: isCompleted || false
        });
        const note = await newNote.save();
        res.status(201).json(note);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// PUT (update) a quick note by ID
router.put('/quick/:id', auth, async (req, res) => {
    try {
        let note = await QuickNote.findById(req.params.id);
        if (!note) return res.status(404).json({ message: 'Note not found' });
        if (note.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        note = await QuickNote.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
        res.json(note);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// DELETE a quick note by ID
router.delete('/quick/:id', auth, async (req, res) => {
    try {
        let note = await QuickNote.findById(req.params.id);
        if (!note) return res.status(404).json({ message: 'Note not found' });
        if (note.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        await QuickNote.findByIdAndDelete(req.params.id);
        res.json({ message: 'Note removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// ============== Task Tree Routes ==============

// GET the user's task tree
router.get('/tasks', auth, async (req, res) => {
    try {
        let taskTree = await TaskTree.findOne({ user: req.user.id });
        if (!taskTree) {
            // If no tree, return an empty array, frontend will handle initial creation on first save
            return res.json([]);
        }
        res.json(taskTree.nodes);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// POST (save/update) the user's entire task tree
router.post('/tasks', auth, async (req, res) => {
    const { nodes } = req.body;
    try {
        const taskTree = await TaskTree.findOneAndUpdate(
            { user: req.user.id },
            { $set: { nodes: nodes } },
            { new: true, upsert: true } // upsert creates the document if it doesn't exist
        );
        res.json(taskTree.nodes);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// ============== Diagram Tree Routes ==============

// GET the user's diagram tree
router.get('/diagrams', auth, async (req, res) => {
    try {
        let diagramTree = await DiagramTree.findOne({ user: req.user.id });
         if (!diagramTree) {
            // If no tree, return an empty array
            return res.json([]);
        }
        res.json(diagramTree.nodes);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// POST (save/update) the user's entire diagram tree
router.post('/diagrams', auth, async (req, res) => {
    const { nodes } = req.body;
     try {
        const diagramTree = await DiagramTree.findOneAndUpdate(
            { user: req.user.id },
            { $set: { nodes: nodes } },
            { new: true, upsert: true }
        );
        res.json(diagramTree.nodes);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router;