"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const shared_1 = require("@footpathrank/shared");
const models_1 = require("../models");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const router = (0, express_1.Router)();
const generateTokens = (user) => {
    const payload = { id: user._id.toString(), role: user.role };
    const accessToken = jsonwebtoken_1.default.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jsonwebtoken_1.default.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    return { accessToken, refreshToken };
};
router.post('/register', async (req, res) => {
    try {
        const data = shared_1.registerSchema.parse(req.body);
        const existing = await models_1.UserModel.findOne({ email: data.email });
        if (existing) {
            return res.status(400).json({ error: 'Email already in use' });
        }
        // In a real app we'd hash this with bcrypt
        // Simplified for MVP, assuming 'passwordHash' holds the hash. Using base64 just as a placeholder to avoid plain text
        const passwordHash = Buffer.from(data.password).toString('base64');
        const user = await models_1.UserModel.create({
            email: data.email,
            name: data.name,
            passwordHash,
            phone: data.phone,
            role: 'USER'
        });
        const tokens = generateTokens(user);
        res.json({ user: { id: user._id, email: user.email, name: user.name, role: user.role }, ...tokens });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.post('/login', async (req, res) => {
    try {
        const data = shared_1.loginSchema.parse(req.body);
        const user = await models_1.UserModel.findOne({ email: data.email });
        if (!user)
            return res.status(401).json({ error: 'Invalid credentials' });
        const passwordHash = Buffer.from(data.password).toString('base64');
        if (user.passwordHash !== passwordHash) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const tokens = generateTokens(user);
        res.json({ user: { id: user._id, email: user.email, name: user.name, role: user.role }, ...tokens });
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.post('/refresh', async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken)
        return res.status(400).json({ error: 'Missing refresh token' });
    try {
        const payload = jsonwebtoken_1.default.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await models_1.UserModel.findById(payload.id);
        if (!user)
            return res.status(401).json({ error: 'User not found' });
        const tokens = generateTokens(user);
        res.json(tokens);
    }
    catch (err) {
        res.status(401).json({ error: 'Invalid refresh token' });
    }
});
exports.default = router;
