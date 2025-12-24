const express = require('express');
const pool = require('../db/pool');
const result = require('../utils/result');
const auth = require('../middlewares/auth');
const admin = require('../middlewares/admin');

const router = express.Router();

// Get all enrolled students
router.get('/enrolled-students', auth, admin, (req, res) => {
  const courseId = req.query.courseId;

  let sql = 'SELECT * FROM users WHERE role="student"';
  const params = [];

  if (courseId) {
    sql += ' AND email IN (SELECT user_email FROM enrollments WHERE course_id=?)';
    params.push(courseId);
  }

  pool.query(sql, params, (error, data) => {
    res.send(result.createResult(error, data));
  });
});

module.exports = router;
