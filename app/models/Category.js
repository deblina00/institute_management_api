const { Schema, model, Types } = require('mongoose');

const CategorySchema = new Schema({
  name: { type: String, required: true },
  parentId: { type: Types.ObjectId, ref: 'Category', default: null } // null = top-level
}, { timestamps: true });

module.exports = model('Category', CategorySchema);
