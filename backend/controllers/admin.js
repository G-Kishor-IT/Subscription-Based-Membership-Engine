const db = require('../config/db');

exports.getUsers = (req, res) => {
  const query = `
    SELECT u.id, u.name, u.email, u.role, u.created_at, 
           IFNULL((SELECT p.plan_name FROM subscriptions s 
            JOIN plans p ON s.plan_id = p.id 
            WHERE s.user_id = u.id AND s.status = 'active' 
            ORDER BY s.id DESC
            LIMIT 1), 'Free') as plan_name
    FROM users u 
    ORDER BY u.created_at DESC
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
};

exports.getSubscriptions = (req, res) => {
  db.query('SELECT s.*, u.name, p.plan_name FROM subscriptions s JOIN users u ON s.user_id = u.id JOIN plans p ON s.plan_id = p.id', (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
};

exports.getRevenue = (req, res) => {
  db.query('SELECT SUM(amount) as total_revenue FROM payments', (err, resultsTotal) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    
    const totalRevenue = resultsTotal[0].total_revenue || 0;
    
    // Generate last 30 days including zeros for ECG look
    const query = `
      SELECT 
        DATE_FORMAT(d.date, '%d %b') as day,
        IFNULL(SUM(p.amount), 0) as revenue
      FROM (
        SELECT CURDATE() - INTERVAL (a.a + (10 * b.a)) DAY as date
        FROM (SELECT 0 as a UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) as a
        CROSS JOIN (SELECT 0 as a UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3) as b
      ) d
      LEFT JOIN payments p ON DATE(p.payment_date) = d.date
      WHERE d.date >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
      GROUP BY d.date
      ORDER BY d.date ASC
    `;
    
    db.query(query, (err, resultsHistory) => {
      if (err) return res.status(500).json({ message: 'Database error fetching history' });
      res.json({ 
          total_revenue: totalRevenue,
          history: resultsHistory
      });
    });
  });
};