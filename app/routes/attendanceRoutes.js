const router = require("express").Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const AttendanceController = require("../controllers/AttendanceController");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * @swagger
 * tags:
 *   name: Attendance
 *   description: Attendance
 */

/**
 * @swagger
 * /attendance:
 *   post:
 *     summary: Teacher/Admin - mark attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/MarkAttendanceBody' }
 *     responses:
 *       201:
 *         description: Attendance saved
 */

/**
 * @swagger
 * /attendance/batch/{batchId}:
 *   get:
 *     summary: Teacher/Admin - view batch attendance percentage
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Attendance % per student
 */

/**
 * @swagger
 * /attendance/student/me:
 *   get:
 *     summary: Student - view own attendance (optionally by batchId)
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: batchId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Own attendance %
 */

/**
 * @swagger
 * /attendance/student/{studentId}:
 *   get:
 *     summary: Teacher/Admin - view student attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: batchId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Attendance %
 */

// Teacher mark attendance
router.post(
  "/",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(AttendanceController.mark)
);

// Teacher/Admin: batch view
router.get(
  "/batch/:batchId",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(AttendanceController.batchView)
);

// Student/Teacher: student view (teacher can pass :studentId, student uses own id)
router.get("/student/me", auth, asyncHandler(AttendanceController.studentView));
router.get(
  "/student/:studentId",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(AttendanceController.studentView)
);

module.exports = router;
