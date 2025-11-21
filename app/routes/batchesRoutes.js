const router = require("express").Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const BatchController = require("../controllers/BatchController");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * @swagger
 * tags:
 *   name: Batches
 *   description: Batch management
 */

/**
 * @swagger
 * /batches:
 *   post:
 *     summary: Admin/Teacher - create batch
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateBatchBody' }
 *     responses:
 *       201:
 *         description: Created batch
 */

/**
 * @swagger
 * /batches:
 *   get:
 *     summary: List batches for a course (with teacher & student count)
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: courseId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Batches
 */

/**
 * @swagger
 * /batches/{batchId}:
 *   patch:
 *     summary: Admin/Teacher - update batch
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateBatchBody' }
 *     responses:
 *       200:
 *         description: Updated batch
 */

/**
 * @swagger
 * /batches/{batchId}/enroll:
 *   post:
 *     summary: Admin - assign students to batch (bulk)
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AssignStudentsBody' }
 *     responses:
 *       200:
 *         description: Students assigned
 */

/**
 * @swagger
 * /batches/{batchId}:
 *   delete:
 *     summary: Admin - delete batch
 *     tags: [Batches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Deleted batch
 */

// Admin/Teacher
router.post(
  "/",
  auth,
  role(["admin", "teacher"]),
  asyncHandler(BatchController.create)
);
router.get("/", auth, asyncHandler(BatchController.listByCourse));
router.patch(
  "/:batchId",
  auth,
  role(["admin", "teacher"]),
  asyncHandler(BatchController.update)
);

// Admin only
router.post(
  "/:batchId/enroll",
  auth,
  role(["admin"]),
  asyncHandler(BatchController.assignStudents)
);
router.delete(
  "/:batchId",
  auth,
  role(["admin"]),
  asyncHandler(BatchController.remove)
);

module.exports = router;
