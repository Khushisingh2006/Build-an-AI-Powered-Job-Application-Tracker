const express = require('express');
const auth = require('../middleware/auth');
const { matchJD, extractSkills } = require('../services/aiService');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);

router.post('/resume', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'No text provided' });

    const skills = await extractSkills(text);

    const resume = await prisma.resume.upsert({
      where: { userId: req.userId },
      update: { text, skills, updatedAt: new Date() },
      create: { text, skills, userId: req.userId, updatedAt: new Date() }
    });

    res.json(resume);
  } catch (err) {
    console.log('RESUME ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post('/match', async (req, res) => {
  try {
    const { jdText } = req.body;
    if (!jdText) return res.status(400).json({ error: 'No JD text provided' });

    const resume = await prisma.resume.findUnique({ where: { userId: req.userId } });
    if (!resume) return res.status(400).json({ error: 'Upload your resume first' });

    const result = await matchJD(resume.text, jdText);
    res.json(result);
  } catch (err) {
    console.log('MATCH ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;