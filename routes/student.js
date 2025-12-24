const express = require("express");
const CryptoJS = require("crypto-js");
const pool = require("../db/pool");
const auth = require("../middlewares/auth");
const config = require("../utils/config");

const router = express.Router();

function poolQuery(sql, params) {
  return new Promise((resolve, reject) => {
    pool.query(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

// Student-only middleware
const studentOnly = (req, res, next) => {
  if (req.user.role !== "student") {
    return res.status(403).json({ message: "Students only" });
  }
  next();
};

// Register to course
router.post("/register-to-course", auth, studentOnly, async (req, res) => {
  try {
    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ message: "courseId is required" });

    const existing = await poolQuery(
      "SELECT * FROM enrollments WHERE user_email = ? AND course_id = ?",
      [req.user.email, courseId]
    );

    if (existing.length > 0) return res.status(400).json({ message: "Already enrolled" });

    await poolQuery(
      "INSERT INTO enrollments (user_email, course_id, created_at) VALUES (?, ?, NOW())",
      [req.user.email, courseId]
    );

    res.json({ message: "Course registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Change password
router.put("/change-password", auth, studentOnly, async (req, res) => {
  try {
    const { newPassword, confirmPassword } = req.body;
    if (!newPassword || !confirmPassword) return res.status(400).json({ message: "All fields required" });
    if (newPassword !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });

    const hashedPassword = CryptoJS.SHA256(newPassword + config.PASSWORD_SECRET).toString();
    await poolQuery("UPDATE users SET password=? WHERE email=?", [hashedPassword, req.user.email]);

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// My courses
router.get("/my-courses", auth, studentOnly, async (req, res) => {
  const courses = await poolQuery(
    `SELECT c.course_id, c.course_name, c.video_expire_days
     FROM courses c
     JOIN enrollments e ON c.course_id = e.course_id
     WHERE e.user_email=?`,
    [req.user.email]
  );
  res.json(courses);
});

// My courses with videos
router.get("/my-course-with-videos", auth, studentOnly, async (req, res) => {
  try {
    const courses = await poolQuery(
      `SELECT c.course_id, c.course_name, c.video_expire_days, e.created_at as enrolled_at
       FROM courses c
       JOIN enrollments e ON c.course_id = e.course_id
       WHERE e.user_email=?`,
      [req.user.email]
    );

    const today = new Date();
    const result = [];

    for (let course of courses) {
      const videos = await poolQuery("SELECT * FROM videos WHERE course_id=?", [course.course_id]);

      const validVideos = videos.filter(video => {
        const expiry = new Date(course.enrolled_at);
        expiry.setDate(expiry.getDate() + course.video_expire_days);
        return today <= expiry;
      });

      if (validVideos.length > 0) result.push({ course, videos: validVideos });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
