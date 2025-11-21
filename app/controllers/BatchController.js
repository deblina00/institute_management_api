const Batch = require('../models/Batch');
const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../middlewares/asyncHandler');
const { Types } = require('mongoose');

class BatchController {
  // Admin/Teacher: create batch
  static create = asyncHandler(async (req, res) => {
    const batch = await Batch.create({
      courseId: req.body.courseId,
      name: req.body.name,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      teacherId: req.body.teacherId || req.user.id, // teacher can assign self
      schedule: req.body.schedule || {}
    });
    res.status(201).json({ success: true, data: batch });
  });

  // Admin: assign students
  static assignStudents = asyncHandler(async (req, res) => {
    const { batchId } = req.params;
    const { studentIds } = req.body; // array
    const batch = await Batch.findById(batchId);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });

    const ops = studentIds.map(sid => ({
      updateOne: {
        filter: { studentId: sid, courseId: batch.courseId },
        update: { $set: { studentId: sid, courseId: batch.courseId, batchId: batch._id, status: 'active' } },
        upsert: true
      }
    }));
    await Enrollment.bulkWrite(ops);
    res.json({ success: true, message: 'Students assigned' });
  });

  // All: list batches for a course with counts & teacher
  static listByCourse = asyncHandler(async (req, res) => {
    const { courseId } = req.query;
    const pipeline = [
      { $match: courseId ? { courseId: new Types.ObjectId(courseId) } : {} },
      {
        $lookup: { from: 'users', localField: 'teacherId', foreignField: '_id', as: 'teacher' }
      },
      { $unwind: '$teacher' },
      {
        $lookup: { from: 'enrollments', localField: '_id', foreignField: 'batchId', as: 'enr' }
      },
      {
        $project: {
          name: 1, startDate: 1, endDate: 1,
          teacher: { _id: '$teacher._id', name: '$teacher.name', email: '$teacher.email' },
          totalStudents: {
            $size: {
              $filter: { input: '$enr', as: 'e', cond: { $eq: ['$$e.status', 'active'] } }
            }
          }
        }
      }
    ];
    const data = await Batch.aggregate(pipeline);
    res.json({ success: true, data });
  });

  // Admin/Teacher: update details
  static update = asyncHandler(async (req, res) => {
    const batch = await Batch.findByIdAndUpdate(req.params.batchId, {
      name: req.body.name,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      teacherId: req.body.teacherId,
      schedule: req.body.schedule
    }, { new: true });
    res.json({ success: true, data: batch });
  });

  // Admin only: delete
  static remove = asyncHandler(async (req, res) => {
    await Batch.findByIdAndDelete(req.params.batchId);
    res.json({ success: true, message: 'Batch deleted' });
  });
}

module.exports = BatchController;
