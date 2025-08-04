const mongoose = require('mongoose');

// This schema is intentionally flexible to store the nested structure from the frontend.
const DiagramTreeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true // Each user has only one diagram tree document
    },
    nodes: {
        type: Array,
        default: []
    }
}, { timestamps: true });

module.exports = mongoose.model('DiagramTree', DiagramTreeSchema);