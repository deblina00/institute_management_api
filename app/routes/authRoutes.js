const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/AuthController");


/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication
 */

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Signup (teacher/student)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SignupBody' }
 *     responses:
 *       201:
 *         description: Signup successful (email sent)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiResponse' }
 */
 
/**
 * @swagger
 * /auth/verify/{token}:
 *   get:
 *     summary: Verify email via JWT token
 *     tags: [Auth]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Verified (returns login token too)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 message: { type: string }
 *                 data: { $ref: '#/components/schemas/VerifyResult' }
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login and receive JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginBody' }
 *     responses:
 *       200:
 *         description: Logged in
 *         headers:
 *           Authorization:
 *             schema:
 *               type: string
 *             description: Bearer token also set as cookie
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiResponse' }
 */

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout (clear cookie)
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Logged out
 */


// 🧾 Signup (teacher / student)
router.post("/signup", AuthController.signup);

// ✉️ Verify email via clean JWT URL
router.get("/verify/:token", AuthController.verifyEmail);

// 🔑 Login / Logout
router.post("/login", AuthController.login);
router.post("/logout", AuthController.logout);

module.exports = router;
