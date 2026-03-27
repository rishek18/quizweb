// api/results.js
// PIN-protected endpoint — returns all submissions for the admin panel

import { kv } from '@vercel/kv';

const ADMIN_PIN = process.env.ADMIN_PIN || '1234'; // set in Vercel env vars

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { pin } = req.body;
  if (!pin || pin !== ADMIN_PIN) {
    return res.status(401).json({ error: 'Incorrect PIN' });
  }

  try {
    // Get all submission IDs sorted by score descending (highest first)
    const ids = await kv.zrange('leaderboard', 0, -1, { rev: true });

    if (!ids || ids.length === 0) {
      return res.status(200).json({ submissions: [] });
    }

    // Fetch all submissions in one pipeline
    const pipeline = kv.pipeline();
    ids.forEach(id => pipeline.get(id));
    const raw = await pipeline.exec();

    const submissions = raw
      .map(r => {
        try { return typeof r === 'string' ? JSON.parse(r) : r; }
        catch { return null; }
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || new Date(a.submittedAt) - new Date(b.submittedAt));

    return res.status(200).json({ submissions });
  } catch (err) {
    console.error('Results error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}
