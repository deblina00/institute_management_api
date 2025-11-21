const { Schema, model, Types } = require('mongoose');

const EnrollmentSchema = new Schema({
  studentId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: Types.ObjectId, ref: 'Course', required: true, index: true },
  batchId: { type: Types.ObjectId, ref: 'Batch', index: true },
  status: { type: String, enum: ['active','completed','dropped'], default: 'active' },
  enrolledAt: { type: Date, default: Date.now }
}, { timestamps: true });

EnrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

module.exports = model('Enrollment', EnrollmentSchema);
