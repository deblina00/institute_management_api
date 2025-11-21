const router = require("express").Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const CourseController = require("../controllers/CourseController");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Course management
 */

/**
 * @swagger
 * /courses:
 *   post:
 *     summary: Admin - create course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateCourseBody' }
 *     responses:
 *       201:
 *         description: Created course
 */

/**
 * @swagger
 * /courses/{courseId}:
 *   patch:
 *     summary: Admin - update course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateCourseBody' }
 *     responses:
 *       200:
 *         description: Updated course
 */

/**
 * @swagger
 * /courses/{courseId}:
 *   delete:
 *     summary: Admin - delete course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Deleted
 */

/**
 * @swagger
 * /courses:
 *   get:
 *     summary: List courses with total batches & enrollments
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Course list with stats
 */

// Admin only create/update/delete
router.post("/", auth, role(["admin"]), asyncHandler(CourseController.create));
router.patch(
  "/:courseId",
  auth,
  role(["admin"]),
  asyncHandler(CourseController.update)
);
router.delete(
  "/:courseId",
  auth,
  role(["admin"]),
  asyncHandler(CourseController.remove)
);

// All roles: list with stats
router.get("/", auth, asyncHandler(CourseController.listWithStats));

module.exports = router;
