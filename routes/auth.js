const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { sendOtpEmail } = require('../mailer');

const router = express.Router();

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function issueToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

// 1) Ro'yxatdan o'tish — hisob yaratiladi, kod jo'natiladi
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Ism, email va kamida 6 belgili parol kerak.' });
    }

    const existing = await pool.query('SELECT id, is_verified FROM users WHERE email = $1', [email]);

    const passwordHash = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    if (existing.rows.length > 0) {
      if (existing.rows[0].is_verified) {
        return res.status(409).json({ error: 'Bu email allaqachon ro\'yxatdan o\'tgan.' });
      }
      await pool.query(
        'UPDATE users SET name=$1, password_hash=$2, otp_code=$3, otp_expires_at=$4 WHERE email=$5',
        [name, passwordHash, otp, otpExpires, email]
      );
    } else {
      await pool.query(
        'INSERT INTO users (name, email, password_hash, otp_code, otp_expires_at) VALUES ($1,$2,$3,$4,$5)',
        [name, email, passwordHash, otp, otpExpires]
      );
    }

    const mailResult = await sendOtpEmail(email, otp);
    res.json({ ok: true, demo: !!mailResult.demo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server xatoligi. Birozdan so\'ng qayta urinib ko\'ring.' });
  }
});

// 2) OTP kodni tasdiqlash — hisob faollashadi, token qaytadi
router.post('/verify', async (req, res) => {
  try {
    const { email, code } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) return res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
    if (user.is_verified) return res.status(409).json({ error: 'Hisob allaqachon faollashtirilgan.' });
    if (!user.otp_code || new Date() > new Date(user.otp_expires_at)) {
      return res.status(400).json({ error: 'Kod muddati tugagan. Qaytadan so\'rang.' });
    }
    if (user.otp_code !== code) {
      return res.status(400).json({ error: 'Kod noto\'g\'ri.' });
    }

    await pool.query(
      'UPDATE users SET is_verified = TRUE, otp_code = NULL, otp_expires_at = NULL WHERE id = $1',
      [user.id]
    );

    const token = issueToken(user.id);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server xatoligi.' });
  }
});

// 3) Kodni qayta jo'natish
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const result = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });

    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await pool.query('UPDATE users SET otp_code=$1, otp_expires_at=$2 WHERE email=$3', [otp, otpExpires, email]);

    const mailResult = await sendOtpEmail(email, otp);
    res.json({ ok: true, demo: !!mailResult.demo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server xatoligi.' });
  }
});

// 4) Kirish
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) return res.status(401).json({ error: 'Email yoki parol noto\'g\'ri.' });
    if (!user.is_verified) return res.status(403).json({ error: 'Avval emailingizni tasdiqlang.' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Email yoki parol noto\'g\'ri.' });

    const token = issueToken(user.id);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server xatoligi.' });
  }
});

module.exports = router;
