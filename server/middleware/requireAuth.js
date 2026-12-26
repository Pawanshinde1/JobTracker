const jwt = require('jsonwebtoken');

function createRequireAuth({ jwtSecret }) {
  return function requireAuth(req, res, next) {
    const header = req.get('authorization') || '';
    const match = /^Bearer\s+([^\s]+)$/i.exec(header);
    if (!match) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      const payload = jwt.verify(match[1], jwtSecret);
      if (typeof payload.sub !== 'string' || !/^[a-f\d]{24}$/i.test(payload.sub)) {
        return res.status(401).json({ error: 'Invalid authentication token' });
      }
      req.userId = payload.sub;
      return next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid authentication token' });
    }
  };
}

module.exports = createRequireAuth;
