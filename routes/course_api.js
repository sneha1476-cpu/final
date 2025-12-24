const express = require('express');
const pool = require('../db/pool');
const auth = require('../middlewares/auth');
const admin = require('../middlewares/admin');
const result = require('../utils/result');

const router = express.Router();

router.get('/all', auth, admin, (req, res) => {
  pool.query('SELECT * FROM courses', (err, data) => {
    res.send(result.createResult(err, data));
  });
});

router.post('/add', auth, admin, (req, res) => {
  pool.query('INSERT INTO courses SET ?', req.body, (err) => {
    res.send(result.createResult(err, "Course added"));
  });
});

router.put('/update/:id', auth, admin, (req, res) => {
  pool.query(
    'UPDATE courses SET ? WHERE course_id=?',
    [req.body, req.params.id],
    (err) => {
      res.send(result.createResult(err, "Course updated"));
    }
  );
});

router.delete('/delete/:id', auth, admin, (req, res) => {
  pool.query(
    'DELETE FROM courses WHERE course_id=?',
    [req.params.id],
    (err) => {
      res.send(result.createResult(err, "Course deleted"));
    }
  );
});

module.exports = router;
