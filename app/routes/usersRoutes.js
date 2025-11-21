const router = require("express").Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const UserController = require("../controllers/UserController");
const asyncHandler = require("../middlewares/asyncHandler");

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User profile & admin user listing
 */

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get my profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/UserProfile' }
 */

/**
 * @swagger
 * /users/me:
 *   patch:
 *     summary: Update my profile (phone/address/avatar)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated profile
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Admin - list users by role
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [teacher, student]
 *     responses:
 *       200:
 *         description: Users
 */

// Teacher/Student: own profile
router.get("/me", auth, asyncHandler(UserController.me));
router.patch(
  "/me",
  auth,
  upload.single("avatar"),
  asyncHandler(UserController.updateMe)
);

// Admin: list users by role
router.get("/", auth, role(["admin"]), asyncHandler(UserController.listByRole));

module.exports = router;
