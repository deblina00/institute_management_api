const { Schema, model } = require('mongoose');
const RoleSchema = new Schema({
  name: { type: String, enum: ['admin','teacher','student'],  required: true },
  permissions: [{ type: String }]
}, { timestamps: true });

module.exports = model('Role', RoleSchema);
