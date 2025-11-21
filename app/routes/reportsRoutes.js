const router = require("express").Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const ReportController = require("../controllers/ReportController");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Aggregated reports
 */

/**
 * @swagger
 * /reports/courses/enrollments:
 *   get:
 *     summary: Courses with total enrollments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Course list with enrollments
 */

/**
 * @swagger
 * /reports/batch/{batchId}/performance:
 *   get:
 *     summary: Batch performance (attendance + avg marks)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Performance data
 */

/**
 * @swagger
 * /reports/student/me:
 *   get:
 *     summary: Student performance (self)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student summary
 */

/**
 * @swagger
 * /reports/student/{studentId}:
 *   get:
 *     summary: Student performance (by teacher/admin)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student summary
 */

/**
 * @swagger
 * /reports/student/{studentId}/email:
 *   post:
 *     summary: Email student performance report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               toOverride:
 *                 type: string
 *                 example: parent@example.com
 *     responses:
 *       200:
 *         description: Email sent
 */

// Courses with total enrollments (all roles allowed)
router.get(
  "/courses/enrollments",
  auth,
  asyncHandler(ReportController.coursesWithEnrollments)
);

// Batch performance
router.get(
  "/batch/:batchId/performance",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(ReportController.batchPerformance)
);

// Student performance
router.get("/student/me", auth, asyncHandler(ReportController.studentSummary));
router.get(
  "/student/:studentId",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(ReportController.studentSummary)
);

// Email student report
router.post(
  "/student/:studentId/email",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(ReportController.emailStudentReport)
);

module.exports = router;
