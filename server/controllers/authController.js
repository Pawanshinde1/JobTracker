const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;

function publicUser(user) {
  return {
    id: user._id ? user._id.toString() : user.id,
    name: user.name,
    email: user.email,
  };
}

function createAuthController({ userModel, jwtSecret }) {
  async function register(req, res, next) {
    try {
      const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
      const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body.password === 'string' ? req.body.password : '';

      if (!name || !EMAIL_PATTERN.test(email) || password.length < PASSWORD_MIN_LENGTH) {
        return res.status(400).json({
          error: 'Provide a name, valid email, and password with at least 8 characters',
        });
      }

      const existingUser = await userModel.findOne({ email });
      if (existingUser) {
        return res.status(409).json({ error: 'An account with this email already exists' });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await userModel.create({ name, email, password: passwordHash });
      const token = jwt.sign({ sub: user._id.toString() }, jwtSecret, { expiresIn: '1d' });

      return res.status(201).json({ token, user: publicUser(user) });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ error: 'An account with this email already exists' });
      }
      return next(error);
    }
  }

  async function login(req, res, next) {
    try {
      const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body.password === 'string' ? req.body.password : '';
      if (!EMAIL_PATTERN.test(email) || !password) {
        return res.status(400).json({ error: 'Provide a valid email and password' });
      }

      const user = await userModel.findOne({ email }).select('+password');
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign({ sub: user._id.toString() }, jwtSecret, { expiresIn: '1d' });
      return res.status(200).json({ token, user: publicUser(user) });
    } catch (error) {
      return next(error);
    }
  }

  return { register, login };
}

module.exports = createAuthController;
