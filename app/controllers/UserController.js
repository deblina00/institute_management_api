const User = require("../models/User");
const asyncHandler = require("../middlewares/asyncHandler");

class UserController {
  static me = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select(
      "-passwordHash -emailVerifyToken"
    );
    res.json({ success: true, data: user });
  });

  static updateMe = asyncHandler(async (req, res) => {
    const updates = {
      "profile.phone": req.body.phone,
      "profile.address": req.body.address,
    };
    if (req.file && req.file.path) updates["profile.avatarUrl"] = req.file.path;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true }
    ).select("-passwordHash -emailVerifyToken");
    res.json({ success: true, data: user });
  });

  // Admin: list users by role
  static listByRole = asyncHandler(async (req, res) => {
    const role = req.query.role; // 'student' or 'teacher'
    const users = await User.find(role ? { role } : {}).select(
      "-passwordHash -emailVerifyToken"
    );
    res.json({ success: true, data: users });
  });
}

module.exports = UserController;
