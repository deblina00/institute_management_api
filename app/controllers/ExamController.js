const Exam = require('../models/Exam');
const ExamResult = require('../models/ExamResult');
const asyncHandler = require('../middlewares/asyncHandler');

class ExamController {
  // Teacher/Admin: create exam
  static create = asyncHandler(async (req, res) => {
    const exam = await Exam.create({
      batchId: req.body.batchId,
      name: req.body.name,
      date: req.body.date,
      durationMins: req.body.duration,
      totalMarks: req.body.totalMarks,
      createdBy: req.user.id
    });
    res.status(201).json({ success: true, data: exam });
  });

  // Teacher: update exam
  static update = asyncHandler(async (req, res) => {
    const exam = await Exam.findByIdAndUpdate(req.params.examId, {
      name: req.body.name,
      date: req.body.date,
      durationMins: req.body.duration,
      totalMarks: req.body.totalMarks
    }, { new: true });
    res.json({ success: true, data: exam });
  });

  // Teacher: assign marks (bulk upsert)
  static assignMarks = asyncHandler(async (req, res) => {
    const { examId } = req.params;
    const list = req.body; // [{studentId, marksObtained}]
    const ops = list.map(row => ({
      updateOne: {
        filter: { examId, studentId: row.studentId },
        update: { $set: { examId, studentId: row.studentId, marksObtained: row.marksObtained, gradedBy: req.user.id } },
        upsert: true
      }
    }));
    await ExamResult.bulkWrite(ops);
    res.json({ success: true, message: 'Marks saved' });
  });

  // Teacher/Admin: fetch exam results (all)
  static examResults = asyncHandler(async (req, res) => {
    const results = await ExamResult.find({ examId: req.params.examId }).populate('studentId', 'name email');
    res.json({ success: true, data: results });
  });

  // Student: fetch own results (optionally by batch)
  static studentResults = asyncHandler(async (req, res) => {
    const results = await ExamResult.find({ studentId: req.params.studentId || req.user.id })
      .populate('examId', 'name date totalMarks batchId');
    res.json({ success: true, data: results });
  });
}

module.exports = ExamController;
