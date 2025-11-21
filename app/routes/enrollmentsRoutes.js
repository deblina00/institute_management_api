const router = require("express").Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const EnrollmentController = require("../controllers/EnrollmentController");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * @swagger
 * tags:
 *   name: Enrollments
 *   description: Enrollments
 */

/**
 * @swagger
 * /enrollments:
 *   post:
 *     summary: Student - self enroll into course/batch
 *     tags: [Enrollments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/EnrollBody' }
 *     responses:
 *       201:
 *         description: Enrollment created/upserted
 */

// Student self-enroll
router.post(
  "/",
  auth,
  role(["student"]),
  asyncHandler(EnrollmentController.enroll)
);

module.exports = router;
