const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { list, exportCSV, dashboard, clearMemory } = require('../controllers/messages.controller');

router.use(auth);
router.get('/dashboard', dashboard);
router.get('/export', exportCSV);
router.get('/', list);
router.delete('/memory', clearMemory);

module.exports = router;
