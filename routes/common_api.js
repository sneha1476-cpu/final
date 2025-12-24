const express = require('express');
const pool = require('../db/pool');
const result = require('../utils/result');
const CryptoJS = require('crypto-js');
const jwt = require('jsonwebtoken');
const config = require('../utils/config');

const router = express.Router();

// Register
router.post('/register', (req, res) => {
  const { email, password, role } = req.body;
  const hashpwd = CryptoJS.SHA256(password + config.PASSWORD_SECRET).toString();

  pool.query(
    'INSERT INTO users(email,password,role) VALUES (?,?,?)',
    [email, hashpwd, role],
    (err, data) => res.send(result.createResult(err, data))
  );
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const hashpwd = CryptoJS.SHA256(password + config.PASSWORD_SECRET).toString();

  pool.query(
    'SELECT * FROM users WHERE email=? AND password=?',
    [email, hashpwd],
    (err, data) => {
      if (err || data.length === 0) {
        return res.send(result.createResult("Invalid email or password"));
      }

      const user = data[0];
      const token = jwt.sign(
        { email: user.email, role: user.role },
        config.secret
      );

      res.send(result.createResult(null, { token }));
    }
  );
});

module.exports = router;
