import mongoose from 'mongoose';
import { User, Role } from '@footpathrank/shared';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['USER', 'SURVEYOR', 'ADMIN', 'MUNICIPAL'], default: 'USER' },
  phone: { type: String },
}, { timestamps: true });

export const UserModel = mongoose.model<User & { passwordHash: string }>('User', userSchema);
