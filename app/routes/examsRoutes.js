const router = require("express").Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const ExamController = require("../controllers/ExamController");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * @swagger
 * tags:
 *   name: Exams
 *   description: Exams & Results
 */

/**
 * @swagger
 * /exams:
 *   post:
 *     summary: Teacher/Admin - create exam
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateExamBody' }
 *     responses:
 *       201:
 *         description: Created exam
 */

/**
 * @swagger
 * /exams/{examId}:
 *   patch:
 *     summary: Teacher - update exam
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: examId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateExamBody' }
 *     responses:
 *       200:
 *         description: Updated exam
 */

/**
 * @swagger
 * /exams/{examId}/marks:
 *   post:
 *     summary: Teacher - assign marks (bulk)
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: examId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AssignMarksBody' }
 *     responses:
 *       200:
 *         description: Marks saved
 */

/**
 * @swagger
 * /exams/{examId}/results:
 *   get:
 *     summary: Teacher/Admin - get exam results
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: examId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Results list
 */

/**
 * @swagger
 * /exams/student/me:
 *   get:
 *     summary: Student - get my results
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: My results
 */

/**
 * @swagger
 * /exams/student/{studentId}:
 *   get:
 *     summary: Teacher/Admin - get student results
 *     tags: [Exams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student results
 */

// Create/Update exam
router.post(
  "/",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(ExamController.create)
);
router.patch(
  "/:examId",
  auth,
  role(["teacher"]),
  asyncHandler(ExamController.update)
);

// Assign marks & get results
router.post(
  "/:examId/marks",
  auth,
  role(["teacher"]),
  asyncHandler(ExamController.assignMarks)
);
router.get(
  "/:examId/results",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(ExamController.examResults)
);

// Student results
router.get("/student/me", auth, asyncHandler(ExamController.studentResults));
router.get(
  "/student/:studentId",
  auth,
  role(["teacher", "admin"]),
  asyncHandler(ExamController.studentResults)
);

module.exports = router;
