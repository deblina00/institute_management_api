const { Schema, model, Types } = require('mongoose');

const BatchSchema = new Schema({
  courseId: { type: Types.ObjectId, ref: 'Course', required: true, index: true },
  name: { type: String, required: true },
  startDate: Date,
  endDate: Date,
  teacherId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  schedule: { days: [String], time: String }
}, { timestamps: true });

module.exports = model('Batch', BatchSchema);
