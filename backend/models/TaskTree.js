const mongoose = require('mongoose');

// This schema is intentionally flexible to store the nested structure from the frontend.
const TaskTreeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true // Each user has only one task tree document
    },
    nodes: {
        type: Array,
        default: []
    }
}, { timestamps: true });

module.exports = mongoose.model('TaskTree', TaskTreeSchema);