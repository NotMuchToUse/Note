const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
    const authHeader = req.header('Authorization');

    if (!authHeader) {
        return res.status(401).json({ message: 'No token, authorization denied.' });
    }

    // Check for "Bearer " prefix and extract token
    if (!authHeader.startsWith('Bearer ')) {
         return res.status(401).json({ message: 'Token format is invalid.' });
    }
    
    const token = authHeader.substring(7, authHeader.length);

    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Add user payload to request
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid.' });
    }
};