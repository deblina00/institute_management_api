const Attendance = require("../models/Attendance");
const asyncHandler = require("../middlewares/asyncHandler");
const { Types } = require("mongoose");

class AttendanceController {
  // Teacher: mark attendance for a batch+date
  static mark = asyncHandler(async (req, res) => {
    const { batchId, date, records } = req.body; // records: [{studentId, present}]
    const doc = await Attendance.findOneAndUpdate(
      { batchId, date },
      { $set: { batchId, date, records, takenBy: req.user.id } },
      { upsert: true, new: true }
    );
    res.status(201).json({ success: true, data: doc });
  });

  // Teacher: view batch attendance percentage for all students
  static batchView = asyncHandler(async (req, res) => {
    const { batchId } = req.params;
    const pipeline = [
      { $match: { batchId: new Types.ObjectId(batchId) } },
      { $unwind: "$records" },
      {
        $group: {
          _id: "$records.studentId",
          presentCount: { $sum: { $cond: ["$records.present", 1, 0] } },
          totalSessions: { $sum: 1 },
        },
      },
      {
        $project: {
          studentId: "$_id",
          attendancePct: {
            $cond: [
              { $eq: ["$totalSessions", 0] },
              0,
              {
                $multiply: [
                  { $divide: ["$presentCount", "$totalSessions"] },
                  100,
                ],
              },
            ],
          },
          _id: 0,
        },
      },
    ];
    const data = await Attendance.aggregate(pipeline);
    res.json({ success: true, data });
  });

  // Student/Teacher: view student attendance (optionally by batch)
  static studentView = asyncHandler(async (req, res) => {
    const studentId = req.params.studentId || req.user.id;
    const batchId = req.query.batchId
      ? new Types.ObjectId(req.query.batchId)
      : null;

    const match = batchId ? { batchId } : {};
    const pipeline = [
      { $match: match },
      { $unwind: "$records" },
      { $match: { "records.studentId": new Types.ObjectId(studentId) } },
      {
        $group: {
          _id: null,
          presentCount: { $sum: { $cond: ["$records.present", 1, 0] } },
          totalSessions: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          attendancePct: {
            $cond: [
              { $eq: ["$totalSessions", 0] },
              0,
              {
                $multiply: [
                  { $divide: ["$presentCount", "$totalSessions"] },
                  100,
                ],
              },
            ],
          },
        },
      },
    ];
    const [summary] = await Attendance.aggregate(pipeline);
    res.json({ success: true, data: summary || { attendancePct: 0 } });
  });
}

module.exports = AttendanceController;
