import bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { storage } from './storage';
import type { Express, RequestHandler } from 'express';
import session from 'express-session';
import connectPg from 'connect-pg-simple';

const SALT_ROUNDS = 12;

function generateUserId(): string {
  return randomBytes(16).toString('hex');
}

export function getEmailAuthSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: 'sessions',
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: sessionTtl,
      sameSite: 'lax',
    },
  });
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function registerUser(email: string, password: string, firstName: string, lastName: string, location: string) {
  const existingUser = await storage.getUserByEmail(email);
  if (existingUser) {
    throw new Error('Email already registered');
  }

  const userId = generateUserId();
  const passwordHash = await hashPassword(password);

  await storage.createUser({
    id: userId,
    email,
    firstName,
    lastName,
    location,
    passwordHash,
    emailNotifications: true,
    preferredLanguage: 'de',
  });

  const user = await storage.getUser(userId);
  return user;
}

export async function loginUser(email: string, password: string) {
  const user = await storage.getUserByEmail(email);
  
  if (!user || !user.passwordHash) {
    throw new Error('Invalid email or password');
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw new Error('Invalid email or password');
  }

  await storage.updateUserLoginTime(user.id);

  return user;
}

export function setupEmailAuthRoutes(app: Express) {
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, firstName, lastName, location } = req.body;

      if (!email || !password || !firstName || !lastName || !location) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      if (password.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters' });
      }

      const user = await registerUser(email, password, firstName, lastName, location);

      if (!user) {
        return res.status(500).json({ message: 'Registration failed' });
      }

      (req.session as any).userId = user.id;
      res.json({ success: true, user });
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(400).json({ message: error.message || 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      const user = await loginUser(email, password);

      (req.session as any).userId = user.id;
      res.json({ success: true, user });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(401).json({ message: error.message || 'Login failed' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: 'Logout failed' });
      }
      res.clearCookie('connect.sid');
      res.json({ success: true });
    });
  });

  app.get('/api/auth/me', async (req, res) => {
    const userId = (req.session as any).userId;
    
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });
}

export const isEmailAuthenticated: RequestHandler = async (req, res, next) => {
  const userId = (req.session as any).userId;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized' });
  }
};
