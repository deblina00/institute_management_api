const { Schema, model, Types } = require('mongoose');

const CourseSchema = new Schema({
  name: { type: String, required: true, index: true },
  description: String,
  durationWeeks: Number,
  fees: Number,
  categoryId: { type: Types.ObjectId, ref: 'Category' }, // optional
  createdBy: { type: Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = model('Course', CourseSchema);
