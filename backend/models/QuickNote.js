const mongoose = require('mongoose');

const QuickNoteSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    color: {
        type: String,
        required: true
    },
    isCompleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true }); // Mongoose adds createdAt and updatedAt automatically

module.exports = mongoose.model('QuickNote', QuickNoteSchema);