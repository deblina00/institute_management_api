const { Schema, model, Types } = require('mongoose');

const ExamResultSchema = new Schema({
  examId: { type: Types.ObjectId, ref: 'Exam', required: true, index: true },
  studentId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  marksObtained: { type: Number, required: true },
  gradedBy: { type: Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

ExamResultSchema.index({ examId: 1, studentId: 1 }, { unique: true });

module.exports = model('ExamResult', ExamResultSchema);
