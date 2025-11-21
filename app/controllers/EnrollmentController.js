const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../middlewares/asyncHandler');

class EnrollmentController {
  // Student self-enroll
  static enroll = asyncHandler(async (req, res) => {
    const studentId = req.user.id; // student inferred
    const { courseId, batchId } = req.body;
    const enr = await Enrollment.findOneAndUpdate(
      { studentId, courseId },
      { $set: { studentId, courseId, batchId: batchId || null, status: 'active' } },
      { upsert: true, new: true }
    );
    res.status(201).json({ success: true, data: enr });
  });
}

module.exports = EnrollmentController;
