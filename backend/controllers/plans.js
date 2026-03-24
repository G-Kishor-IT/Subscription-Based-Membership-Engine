const db = require('../config/db');

/**
 * Get all available subscription plans
 */
exports.getPlans = (req, res) => {
    const query = 'SELECT * FROM plans ORDER BY price ASC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Database Error (getPlans):', err);
            return res.status(500).json({ message: 'Internal server error while fetching plans.' });
        }
        res.json(results);
    });
};

/**
 * Get the current active subscription for a user
 */
exports.getUserSubscription = (req, res) => {
    const userId = req.user.id;
    const query = `
        SELECT s.*, p.plan_name, p.price 
        FROM subscriptions s 
        JOIN plans p ON s.plan_id = p.id 
        WHERE s.user_id = ? AND s.status = 'active'
        LIMIT 1
    `;
    
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Database Error (getUserSubscription):', err);
            return res.status(500).json({ message: 'Internal server error while fetching user subscription.' });
        }
        res.json(results[0] || null);
    });
};

/**
 * Create a new subscription
 * Checks if one already exists first
 */
exports.subscribe = (req, res) => {
    const { plan_id } = req.body;
    const userId = req.user.id;

    if (!plan_id) return res.status(400).json({ message: 'Plan ID is required.' });

    // 1. Check for existing active subscription
    db.query('SELECT id FROM subscriptions WHERE user_id = ? AND status = "active"', [userId], (err, results) => {
        if (err) return res.status(500).json({ message: 'Database error while checking existing plans.' });
        
        if (results.length > 0) {
            return res.status(400).json({ message: 'You already have an active subscription. Use change-plan to upgrade/downgrade.' });
        }

        // 2. Fetch plan price for payment record
        db.query('SELECT price FROM plans WHERE id = ?', [plan_id], (err, planResults) => {
            if (err || planResults.length === 0) {
                return res.status(404).json({ message: 'Plan not found.' });
            }
            const price = planResults[0].price;

            // 3. Insert Subscription
            const startDate = new Date().toISOString().split('T')[0];
            const expiry = new Date();
            expiry.setMonth(expiry.getMonth() + 1);
            const expiryDate = expiry.toISOString().split('T')[0];

            db.query(
                'INSERT INTO subscriptions (user_id, plan_id, start_date, expiry_date, status) VALUES (?, ?, ?, ?, "active")',
                [userId, plan_id, startDate, expiryDate],
                (err, subResult) => {
                    if (err) return res.status(500).json({ message: 'Failed to create subscription.' });

                    // 4. Record Payment
                    db.query(
                        'INSERT INTO payments (user_id, plan_id, amount) VALUES (?, ?, ?)',
                        [userId, plan_id, price],
                        (err) => {
                            if (err) console.error('Payment logging failed:', err); // Log but don't fail the sub creation
                            res.status(201).json({ message: 'Subscription successfully activated.' });
                        }
                    );
                }
            );
        });
    });
};

/**
 * Change (Upgrade/Downgrade) an existing active subscription
 */
exports.changePlan = (req, res) => {
    const { plan_id } = req.body;
    const userId = req.user.id;

    if (!plan_id) return res.status(400).json({ message: 'New Plan ID is required.' });

    // 1. Find the current active subscription
    db.query('SELECT id FROM subscriptions WHERE user_id = ? AND status = "active"', [userId], (err, results) => {
        if (err) return res.status(500).json({ message: 'Database error while identifying current plan.' });
        
        if (results.length === 0) {
            return res.status(404).json({ message: 'No active subscription found to change.' });
        }

        const subscriptionId = results[0].id;

        // 2. Fetch new plan details
        db.query('SELECT price FROM plans WHERE id = ?', [plan_id], (err, planResults) => {
            if (err || planResults.length === 0) return res.status(404).json({ message: 'Target plan not found.' });
            const newPrice = planResults[0].price;

            // 3. Update existing subscription
            db.query(
                'UPDATE subscriptions SET plan_id = ? WHERE id = ?',
                [plan_id, subscriptionId],
                (err) => {
                    if (err) return res.status(500).json({ message: 'Failed to update subscription tier.' });

                    // 4. Record the transition payment
                    db.query(
                        'INSERT INTO payments (user_id, plan_id, amount) VALUES (?, ?, ?)',
                        [userId, plan_id, newPrice],
                        (err) => {
                            if (err) console.error('Transition payment logging failed:', err);
                            res.json({ message: 'Plan successfully updated.' });
                        }
                    );
                }
            );
        });
    });
};