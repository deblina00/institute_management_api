const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const transporter = require("../config/mailer");
const { verifyEmailHtml } = require("../utils/emailTemplates");
const { created, ok } = require("../utils/responses");
const User = require("../models/User");

class AuthController {
  static signToken(user) {
    return jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || "1d" }
    );
  }

  static setAuthCookie(res, token) {
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // true in HTTPS
      maxAge: 1000 * 60 * 60 * 24,
    });
    res.setHeader("Authorization", `Bearer ${token}`);
  }

  // sign up
  static signup = async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      if (!["teacher", "student"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      const exists = await User.findOne({ email });
      if (exists)
        return res
          .status(409)
          .json({ success: false, message: "Email already registered" });

      const passwordHash = await bcrypt.hash(password, 10);

      // Generate short-lived JWT for email verification
      const emailVerifyToken = jwt.sign({ email }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });

      const user = await User.create({
        name,
        email,
        passwordHash,
        role,
        isEmailVerified: false,
        emailVerifyToken,
      });

      //  Verification link
      const link = `${process.env.BASE_URL}/api/auth/verify/${emailVerifyToken}`;

      // Send verification email
      await transporter.sendMail({
        to: email,
        from: process.env.EMAIL_FROM,
        subject: "Verify your email",
        html: verifyEmailHtml(name, link),
      });

      return created(
        res,
        { id: user._id, email: user.email, role: user.role },
        "Signup successful. Check your email to verify."
      );
    } catch (err) {
      console.error("Signup error:", err);
      return res.status(500).json({ message: "Server error during signup" });
    }
  };

  // verify
  static verifyEmail = async (req, res) => {
    try {
      const { token } = req.params;
      if (!token)
        return res
          .status(400)
          .json({ success: false, message: "Missing token" });

      // Decode JWT
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: "Invalid or expired verification link",
        });
      }

      const email = decoded.email;
      const user = await User.findOne({ email });
      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });

      if (user.isEmailVerified) {
        return res.status(200).json({
          success: true,
          message: "Email already verified",
          verified: true,
        });
      }

      // Mark verified
      user.isEmailVerified = true;
      user.emailVerifyToken = undefined;
      await user.save();

      // Generate login JWT (for direct testing)
      const loginToken = this.signToken(user);
      this.setAuthCookie(res, loginToken);

      // Return JSON response
      return ok(
        res,
        {
          verified: true,
          email: user.email,
          role: user.role,
          token: loginToken,
        },
        "Email verified successfully!"
      );
    } catch (err) {
      console.error("Email verification error:", err);
      return res
        .status(500)
        .json({ success: false, message: "Server error verifying email" });
    }
  };

  // login
  static login = async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user)
        return res
          .status(400)
          .json({ success: false, message: "Invalid credentials" });

      if (!user.isEmailVerified)
        return res
          .status(403)
          .json({ success: false, message: "Email not verified" });

      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match)
        return res
          .status(400)
          .json({ success: false, message: "Invalid credentials" });

      const token = this.signToken(user);
      this.setAuthCookie(res, token);

      return ok(
        res,
        { id: user._id, role: user.role, email: user.email, token },
        "Logged in successfully"
      );
    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: "Server error during login" });
    }
  };

  // logout
  static logout = async (req, res) => {
    res.clearCookie("token");
    return ok(res, { loggedOut: true }, "Logged out");
  };
}

module.exports = AuthController;
