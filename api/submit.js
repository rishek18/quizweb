// api/submit.js
// Vercel Serverless Function — saves quiz submission to Vercel KV

import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, score, total, answers, questions } = req.body;

    if (!name || score === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = `sub:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`;
    const submission = {
      id,
      name: String(name).slice(0, 80),
      score: Number(score),
      total: Number(total) || 20,
      percentage: Math.round((score / (total || 20)) * 100),
      answers,      // array of chosen indices
      questions,    // array of {q, opts, ans, chosen} for full review
      submittedAt: new Date().toISOString(),
    };

    // Store individual submission
    await kv.set(id, JSON.stringify(submission));

    // Maintain sorted leaderboard index (score desc)
    await kv.zadd('leaderboard', { score: submission.score, member: id });

    return res.status(200).json({ success: true, score, percentage: submission.percentage });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
}
