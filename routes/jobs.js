const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);

// Get all jobs for logged-in user
router.get('/', async (req, res) => {
  try {
    const jobs = await prisma.job.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a new job
router.post('/', async (req, res) => {
  try {
    const { company, role, status, jdText, matchScore, skillGaps, followUpDate, notes } = req.body;
    const job = await prisma.job.create({
      data: { company, role, status, jdText, matchScore, skillGaps: skillGaps || [], followUpDate, notes, userId: req.userId }
    });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a job (status change, notes, etc.)
router.put('/:id', async (req, res) => {
  try {
    const job = await prisma.job.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a job
router.delete('/:id', async (req, res) => {
  try {
    await prisma.job.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;