const { Schema, model, Types } = require('mongoose');

const ExamSchema = new Schema({
  batchId: { type: Types.ObjectId, ref: 'Batch', required: true, index: true },
  name: { type: String, required: true },
  date: { type: Date, required: true },
  durationMins: Number,
  totalMarks: { type: Number, required: true },
  createdBy: { type: Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = model('Exam', ExamSchema);
