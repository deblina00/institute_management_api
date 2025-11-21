const { Schema, model, Types } = require('mongoose');

const AttendanceSchema = new Schema({
  batchId: { type: Types.ObjectId, ref: 'Batch', required: true, index: true },
  date: { type: Date, required: true },
  records: [{
    studentId: { type: Types.ObjectId, ref: 'User', required: true },
    present: { type: Boolean, default: false }
  }],
  takenBy: { type: Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

AttendanceSchema.index({ batchId: 1, date: 1 }, { unique: true });

module.exports = model('Attendance', AttendanceSchema);
