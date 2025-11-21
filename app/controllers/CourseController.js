const Course = require('../models/Course');
const Batch = require('../models/Batch');
const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../middlewares/asyncHandler');

class CourseController {
  // Admin: create course
  static create = asyncHandler(async (req, res) => {
    const course = await Course.create({
      name: req.body.name,
      description: req.body.description,
      durationWeeks: req.body.duration,
      fees: req.body.fees,
      categoryId: req.body.categoryId || null,
      createdBy: req.user.id
    });
    res.status(201).json({ success: true, data: course });
  });

  // Admin: update
  static update = asyncHandler(async (req, res) => {
    const course = await Course.findByIdAndUpdate(req.params.courseId, {
      name: req.body.name,
      description: req.body.description,
      durationWeeks: req.body.duration,
      fees: req.body.fees,
      categoryId: req.body.categoryId || null
    }, { new: true });
    res.json({ success: true, data: course });
  });

  // Admin: delete (you may soft-delete in real apps)
  static remove = asyncHandler(async (req, res) => {
    await Course.findByIdAndDelete(req.params.courseId);
    res.json({ success: true, message: 'Deleted' });
  });

  // All: list with total batches + total enrolled
  static listWithStats = asyncHandler(async (req, res) => {
    const pipeline = [
      {
        $lookup: {
          from: 'batches',
          localField: '_id',
          foreignField: 'courseId',
          as: 'batches'
        }
      },
      {
        $lookup: {
          from: 'enrollments',
          localField: '_id',
          foreignField: 'courseId',
          as: 'enrollments'
        }
      },
      {
        $project: {
          name: 1, description: 1, durationWeeks: 1, fees: 1,
          totalBatches: { $size: '$batches' },
          totalEnrolled: { $size: { $filter: { input: '$enrollments', as: 'e', cond: { $eq: ['$$e.status', 'active'] } } } }
        }
      }
    ];
    const data = await Course.aggregate(pipeline);
    res.json({ success: true, data });
  });
}

module.exports = CourseController;
