const Course = require('../models/Course');
const Exam = require('../models/Exam');
const ExamResult = require('../models/ExamResult');
const Attendance = require('../models/Attendance');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const asyncHandler = require('../middlewares/asyncHandler');
const transporter = require('../config/mailer');
const { studentReportHtml } = require('../utils/emailTemplates');
const { Types } = require('mongoose');

class ReportController {
  // 1) Courses with total enrollments
  static coursesWithEnrollments = asyncHandler(async (req, res) => {
    const pipeline = [
      {
        $lookup: { from: 'enrollments', localField: '_id', foreignField: 'courseId', as: 'enr' }
      },
      {
        $project: {
          name: 1, description: 1, durationWeeks: 1, fees: 1,
          totalEnrolled: { $size: { $filter: { input: '$enr', as: 'e', cond: { $eq: ['$$e.status','active'] } } } }
        }
      }
    ];
    const data = await Course.aggregate(pipeline);
    res.json({ success: true, data });
  });

  // 2) Batch performance (attendance % + average exam performance)
  static batchPerformance = asyncHandler(async (req, res) => {
    const { batchId } = req.params;
    const batchObjId = new Types.ObjectId(batchId);

    const attendanceAgg = [
      { $match: { batchId: batchObjId } },
      { $unwind: '$records' },
      { $group: {
          _id: '$records.studentId',
          presentCount: { $sum: { $cond: ['$records.present', 1, 0] } },
          totalSessions: { $sum: 1 }
      }},
      { $project: {
          studentId: '$_id', _id: 0,
          attendancePct: { $cond: [{ $eq: ['$totalSessions', 0] }, 0, { $multiply: [{ $divide: ['$presentCount','$totalSessions'] }, 100] }] }
      }}
    ];

    const avgMarksAgg = [
      { $match: { batchId: batchObjId } },
      { $lookup: { from: 'examresults', localField: '_id', foreignField: 'examId', as: 'results' } },
      { $unwind: '$results' },
      { $group: { _id: '$results.studentId', avgMarks: { $avg: '$results.marksObtained' } } },
      { $project: { studentId: '$_id', _id: 0, avgMarks: 1 } }
    ];

    const [attendance, avgMarks] = await Promise.all([
      Attendance.aggregate(attendanceAgg),
      Exam.aggregate(avgMarksAgg)
    ]);

    res.json({ success: true, data: { attendance, avgMarks } });
  });

  // 3) Student performance (attendance % + average marks)
  static studentSummary = asyncHandler(async (req, res) => {
    const studentId = new Types.ObjectId(req.params.studentId || req.user.id);

    const attendanceAgg = [
      { $unwind: '$records' },
      { $match: { 'records.studentId': studentId } },
      { $group: { _id: null,
        presentCount: { $sum: { $cond: ['$records.present', 1, 0] } },
        totalSessions: { $sum: 1 }
      }},
      { $project: { _id: 0,
        attendancePct: { $cond: [{ $eq: ['$totalSessions', 0] }, 0, { $multiply: [{ $divide: ['$presentCount','$totalSessions'] }, 100] }] }
      }}
    ];

    const marksAgg = [
      { $match: { studentId } },
      { $group: { _id: null, avgMarks: { $avg: '$marksObtained' } } },
      { $project: { _id: 0, avgMarks: { $ifNull: ['$avgMarks', 0] } } }
    ];

    const [attRes] = await Attendance.aggregate(attendanceAgg);
    const [mkRes] = await ExamResult.aggregate(marksAgg);
    res.json({ success: true, data: { attendancePct: attRes?.attendancePct || 0, avgMarks: mkRes?.avgMarks || 0 } });
  });

  // 4) Send student report via email (HTML table)
  static emailStudentReport = asyncHandler(async (req, res) => {
    const studentId = new Types.ObjectId(req.params.studentId);
    const student = await User.findById(studentId).select('name email');

    // attendance
    const [att] = await Attendance.aggregate([
      { $unwind: '$records' },
      { $match: { 'records.studentId': studentId } },
      { $group: { _id: null,
        presentCount: { $sum: { $cond: ['$records.present', 1, 0] } },
        totalSessions: { $sum: 1 }
      }},
      { $project: { _id: 0,
        attendancePct: { $cond: [{ $eq: ['$totalSessions', 0] }, 0, { $multiply: [{ $divide: ['$presentCount','$totalSessions'] }, 100] }] }
      }}
    ]);
    const attendancePct = att?.attendancePct || 0;

    // exams breakdown
    const exams = await ExamResult.find({ studentId }).populate('examId', 'name date totalMarks');
    const avgMarks = exams.length ? exams.reduce((a,b)=>a+b.marksObtained,0)/exams.length : 0;
    const rows = exams.map(e => `<tr>
      <td>${e.examId?.name || '-'}</td>
      <td>${new Date(e.examId?.date).toLocaleDateString()}</td>
      <td>${e.marksObtained}/${e.examId?.totalMarks}</td>
    </tr>`).join('');

    const html = studentReportHtml({
      student,
      attendancePct,
      avgMarks,
      examsTable: `<table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Exam</th><th>Date</th><th>Marks</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`
    });

    await transporter.sendMail({
      to: req.body.toOverride || student.email,
      from: process.env.EMAIL_FROM,
      subject: 'Your Performance Report',
      html
    });

    res.json({ success: true, message: 'Report emailed' });
  });
}

module.exports = ReportController;
