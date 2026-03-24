const db = require('../config/db');

const tierOrder = { 'Free': 1, 'Basic': 2, 'Premium': 3, 'Enterprise': 4 };

exports.getContent = (req, res) => {
  db.query('SELECT * FROM content', (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });

    if (!req.user) {
      // Non-logged in users see only free content
      const filtered = results.filter(c => c.required_plan === 'Free');
      return res.json(filtered);
    }

    // Get user's plan
    db.query('SELECT p.plan_name FROM subscriptions s JOIN plans p ON s.plan_id = p.id WHERE s.user_id = ? AND s.status = "active"', [req.user.id], (err, sub) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      const plan = sub[0]?.plan_name || 'Free';
      const userTier = tierOrder[plan];
      const filtered = results.filter(c => tierOrder[c.required_plan] <= userTier);
      res.json(filtered);
    });
  });
};

exports.getContentById = (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM content WHERE id = ?', [id], (err, results) => {
    if (err || results.length === 0) return res.status(404).json({ message: 'Content not found' });

    const content = results[0];
    if (!req.user) {
      if (content.required_plan !== 'Free') return res.status(403).json({ message: 'Login required' });
      return res.json(content);
    }

    db.query('SELECT p.plan_name FROM subscriptions s JOIN plans p ON s.plan_id = p.id WHERE s.user_id = ? AND s.status = "active"', [req.user.id], (err, sub) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      const plan = sub[0]?.plan_name || 'Free';
      if (tierOrder[content.required_plan] > tierOrder[plan]) {
        return res.status(403).json({ message: `This content requires ${content.required_plan} membership. Upgrade to continue.` });
      }
      res.json(content);
    });
  });
};

exports.addContent = (req, res) => {
  const { title, type, content_url, required_plan, description, full_text } = req.body;
  db.query('INSERT INTO content (title, type, content_url, required_plan, description, full_text) VALUES (?, ?, ?, ?, ?, ?)', [title, type, content_url, required_plan, description, full_text], (err) => {
    if (err) return res.status(500).json({ message: 'Error adding content' });
    res.json({ message: 'Content added successfully' });
  });
};

exports.deleteContent = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM content WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ message: 'Error deleting content' });
    res.json({ message: 'Content deleted successfully' });
  });
};