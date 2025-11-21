const { Schema, model } = require('mongoose');

const ProfileSchema = new Schema({
  avatarUrl: String,
  phone: String,
  address: String
}, { _id: false });

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, index: true, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin','teacher','student'], index: true, required: true },
  isEmailVerified: { type: Boolean, default: false },
  emailVerifyToken: { type: String },
  profile: ProfileSchema
}, { timestamps: true });

module.exports = model('User', UserSchema);
