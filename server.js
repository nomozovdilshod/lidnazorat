require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');
const authRoutes = require('./routes/auth');
const accountsRoutes = require('./routes/accounts');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'LidNazorat backend ishlayapti' });
});

app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountsRoutes);

const PORT = process.env.PORT || 3000;

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server ${PORT}-portda ishga tushdi.`);
    });
  })
  .catch(err => {
    console.error('Ma\'lumotlar bazasiga ulanishda xatolik:', err);
    process.exit(1);
  });
