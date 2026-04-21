const nodemailer = require('nodemailer');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendFollowUpReminders() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const jobs = await prisma.job.findMany({
    where: {
      followUpDate: { gte: today, lt: tomorrow },
      status: { in: ['Applied', 'Interview'] }
    },
    include: { user: true }
  });

  for (const job of jobs) {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: job.user.email,
      subject: `Follow up: ${job.role} at ${job.company}`,
      text: `Hi ${job.user.name}, today is the day to follow up on your application for ${job.role} at ${job.company}. Good luck!`
    });
  }

  console.log(`Sent ${jobs.length} follow-up reminders`);
}

module.exports = { sendFollowUpReminders };