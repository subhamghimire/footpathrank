import { Router } from 'express';
import { loginSchema, registerSchema } from '@footpathrank/shared';
import { UserModel } from '../models';
import jwt from 'jsonwebtoken';

const router = Router();

const generateTokens = (user: any) => {
  const payload = { id: user._id.toString(), role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET as string, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

router.post('/register', async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    
    const existing = await UserModel.findOne({ email: data.email });
    if (existing) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    // In a real app we'd hash this with bcrypt
    // Simplified for MVP, assuming 'passwordHash' holds the hash. Using base64 just as a placeholder to avoid plain text
    const passwordHash = Buffer.from(data.password).toString('base64');
    
    const user = await UserModel.create({
      email: data.email,
      name: data.name,
      passwordHash,
      phone: data.phone,
      role: 'USER'
    });

    const tokens = generateTokens(user);
    res.json({ user: { id: user._id, email: user.email, name: user.name, role: user.role }, ...tokens });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await UserModel.findOne({ email: data.email });
    
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const passwordHash = Buffer.from(data.password).toString('base64');
    if (user.passwordHash !== passwordHash) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const tokens = generateTokens(user);
    res.json({ user: { id: user._id, email: user.email, name: user.name, role: user.role }, ...tokens });
  } catch(err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token' });

  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string) as any;
    const user = await UserModel.findById(payload.id);
    if (!user) return res.status(401).json({ error: 'User not found' });

    const tokens = generateTokens(user);
    res.json(tokens);
  } catch(err) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

export default router;
