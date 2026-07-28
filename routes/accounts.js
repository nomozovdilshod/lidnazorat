const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Foydalanuvchining barcha akkauntlari + kreativlari
router.get('/', async (req, res) => {
  try {
    const accounts = await pool.query(
      'SELECT * FROM ad_accounts WHERE user_id = $1 ORDER BY created_at',
      [req.userId]
    );

    const accountIds = accounts.rows.map(a => a.id);
    let creatives = [];
    if (accountIds.length > 0) {
      const creativesResult = await pool.query(
        'SELECT * FROM creatives WHERE ad_account_id = ANY($1::int[]) ORDER BY created_at',
        [accountIds]
      );
      creatives = creativesResult.rows;
    }

    const result = accounts.rows.map(acc => ({
      ...acc,
      creatives: creatives.filter(c => c.ad_account_id === acc.id)
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ma\'lumotlarni olishda xatolik.' });
  }
});

// Yangi reklama akkaunt qo'shish (hozircha faqat Facebook)
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Akkaunt nomini kiriting.' });

    const result = await pool.query(
      'INSERT INTO ad_accounts (user_id, platform, name) VALUES ($1, $2, $3) RETURNING *',
      [req.userId, 'fb', name]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Akkaunt qo\'shishda xatolik.' });
  }
});

// Akkauntni o'chirish (faqat o'ziniki)
router.delete('/:id', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM ad_accounts WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'O\'chirishda xatolik.' });
  }
});

// Akkauntga yangi kreativ qo'shish
router.post('/:id/creatives', async (req, res) => {
  try {
    const { name, spend, leads } = req.body;
    if (!name || spend === undefined || leads === undefined) {
      return res.status(400).json({ error: 'Barcha maydonlarni to\'ldiring.' });
    }

    const owner = await pool.query(
      'SELECT id FROM ad_accounts WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    if (owner.rows.length === 0) return res.status(404).json({ error: 'Akkaunt topilmadi.' });

    const result = await pool.query(
      'INSERT INTO creatives (ad_account_id, name, spend, leads) VALUES ($1,$2,$3,$4) RETURNING *',
      [req.params.id, name, spend, leads]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Kreativ qo\'shishda xatolik.' });
  }
});

// Kreativni o'chirish
router.delete('/creatives/:creativeId', async (req, res) => {
  try {
    await pool.query(
      `DELETE FROM creatives WHERE id = $1 AND ad_account_id IN
       (SELECT id FROM ad_accounts WHERE user_id = $2)`,
      [req.params.creativeId, req.userId]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'O\'chirishda xatolik.' });
  }
});

module.exports = router;
