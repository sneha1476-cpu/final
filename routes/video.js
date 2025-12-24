const express = require('express');
const pool = require('../db/pool');
const result = require('../utils/result');

const router = express.Router();

router.get('/all-videos', (req, res) => {
  pool.query('SELECT * FROM videos', (err, data) => res.send(result.createResult(err, data)));
});

router.post('/add', (req, res) => {
  const { courseId, title, youtubeURL, description } = req.body;
  pool.query(
    'INSERT INTO videos(course_id,title,youtube_url,description) VALUES(?,?,?,?)',
    [courseId, title, youtubeURL, description],
    (err, data) => res.send(result.createResult(err, data))
  );
});

router.put('/update/:videoId', (req, res) => {
  const { courseId, title, youtubeURL, description } = req.body;
  pool.query(
    'UPDATE videos SET course_id=?, title=?, youtube_url=?, description=? WHERE video_id=?',
    [courseId, title, youtubeURL, description, req.params.videoId],
    (err, data) => res.send(result.createResult(err, data))
  );
});

router.delete('/delete/:videoId', (req, res) => {
  pool.query(
    'DELETE FROM videos WHERE video_id=?',
    [req.params.videoId],
    (err, data) => res.send(result.createResult(err, data))
  );
});

module.exports = router;
