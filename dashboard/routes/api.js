const express = require('express');
const router = express.Router();
const userBase = require('../../Database/userBase');
const guildBase = require('../../Database/guildBase');
const { guildID } = require('../../configs/info.json');
const { requireLogin, requireAdmin, requireOwner } = require('../middleware/auth');

// بيانات هاتف العضو المسجل (هويته وشخصياته)
router.get('/phone/me', requireLogin, async (req, res) => {
    try {
        const userId = req.session.user.id;
        const db = await userBase.findOne({ guild: guildID, user: userId });
        if (!db || !db.characters || db.characters.length === 0) {
            return res.json({ found: false, user: req.session.user });
        }

        // الشخصية النشطة = الشخصية المسجل دخول بها في القيم
        const guild = await guildBase.findOne({ guild: guildID });
        const join = guild?.joins?.find(j => j.user === userId);

        const characters = db.characters.map(c => {
            const char = c.toObject ? c.toObject() : c;
            return {
                cash: char.cash || 0,
                bank: char.bank || 0,
                id: char.id || {},
                cars: char.cars || [],
                builds: char.builds || [],
                inv: (char.inv || []).map(item => {
                    if (typeof item === 'string') return { name: item, quantity: 1 };
                    return { name: item.name || 'غرض', quantity: item.quantity || item.amount || item.qty || 1 };
                }),
                headquarters: char.headquarters || [],
                twitter: char.twitter || '',
                clamped: char.clamped || false
            };
        });

        res.json({
            found: true,
            user: req.session.user,
            inGame: !!join,
            activeCharacter: join ? join.character : 0,
            characters
        });
    } catch (err) {
        console.error('API /phone/me error:', err);
        res.status(500).json({ error: 'Internal error', found: false });
    }
});

// بيانات الإداري المسجل
router.get('/admin/me', requireAdmin, async (req, res) => {
    try {
        const db = await userBase.findOne({ guild: guildID, user: req.session.user.id });
        if (!db) return res.json({ points: {}, vacation: {}, found: false });

        const points = db.points || {};
        const total = (points.id || 0) + (points.gmc || 0) + (points.start_game || 0) +
            (points.join_game || 0) + (points.assistant_game || 0) + (points.take_ticket || 0) +
            (points.take_report || 0) + (points.others || 0) + (points.tf3el || 0) + (points.hire || 0);

        res.json({
            found: true,
            user: req.session.user,
            points: { ...points.toObject ? points.toObject() : points, total },
            vacation: db.vacation || {}
        });
    } catch (err) {
        console.error('API /admin/me error:', err);
        res.status(500).json({ error: 'Internal error' });
    }
});

// التذاكر المستلمة للإداري
router.get('/admin/tickets', requireAdmin, async (req, res) => {
    try {
        const guild = await guildBase.findOne({ guild: guildID });
        if (!guild) return res.json({ tickets: [] });

        const myTickets = (guild.claimed || []).filter(t => t.user === req.session.user.id);
        res.json({ tickets: myTickets });
    } catch (err) {
        console.error('API /admin/tickets error:', err);
        res.status(500).json({ error: 'Internal error' });
    }
});

// كل الإداريين (أونر فقط)
router.get('/owner/admins', requireOwner, async (req, res) => {
    try {
        const admins = await userBase.find({ guild: guildID, 'points': { $exists: true } });

        const list = admins.map(a => {
            const p = a.points || {};
            const total = (p.id || 0) + (p.gmc || 0) + (p.start_game || 0) +
                (p.join_game || 0) + (p.assistant_game || 0) + (p.take_ticket || 0) +
                (p.take_report || 0) + (p.others || 0) + (p.tf3el || 0) + (p.hire || 0);
            return {
                userId: a.user,
                points: p.toObject ? p.toObject() : p,
                total,
                vacation: a.vacation || {}
            };
        }).filter(a => a.total > 0).sort((a, b) => b.total - a.total);

        res.json({ admins: list });
    } catch (err) {
        console.error('API /owner/admins error:', err);
        res.status(500).json({ error: 'Internal error' });
    }
});

// إحصائيات عامة (أونر فقط)
router.get('/owner/stats', requireOwner, async (req, res) => {
    try {
        const guild = await guildBase.findOne({ guild: guildID });
        const admins = await userBase.find({ guild: guildID });

        const activeAdmins = admins.filter(a => {
            const p = a.points || {};
            const total = (p.id || 0) + (p.gmc || 0) + (p.start_game || 0) +
                (p.join_game || 0) + (p.assistant_game || 0) + (p.take_ticket || 0) +
                (p.take_report || 0) + (p.others || 0) + (p.tf3el || 0) + (p.hire || 0);
            return total > 0;
        });

        const totalPoints = activeAdmins.reduce((sum, a) => {
            const p = a.points || {};
            return sum + (p.id || 0) + (p.gmc || 0) + (p.start_game || 0) +
                (p.join_game || 0) + (p.assistant_game || 0) + (p.take_ticket || 0) +
                (p.take_report || 0) + (p.others || 0) + (p.tf3el || 0) + (p.hire || 0);
        }, 0);

        const onVacation = admins.filter(a => a.vacation?.active).length;
        const claimedTickets = guild?.claimed?.length || 0;

        const ticketCounts = {};
        if (guild?.ticketCounts) {
            for (const [key, val] of guild.ticketCounts) {
                ticketCounts[key] = val;
            }
        }

        res.json({
            totalAdmins: activeAdmins.length,
            totalPoints,
            avgPoints: activeAdmins.length > 0 ? Math.round(totalPoints / activeAdmins.length) : 0,
            onVacation,
            claimedTickets,
            ticketCounts
        });
    } catch (err) {
        console.error('API /owner/stats error:', err);
        res.status(500).json({ error: 'Internal error' });
    }
});

// كل التذاكر المستلمة (أونر فقط)
router.get('/owner/tickets', requireOwner, async (req, res) => {
    try {
        const guild = await guildBase.findOne({ guild: guildID });
        res.json({ tickets: guild?.claimed || [] });
    } catch (err) {
        console.error('API /owner/tickets error:', err);
        res.status(500).json({ error: 'Internal error' });
    }
});

// ترتيب الإداري المسجل
router.get('/admin/rank', requireAdmin, async (req, res) => {
    try {
        const admins = await userBase.find({ guild: guildID, 'points': { $exists: true } });
        const list = admins.map(a => {
            const p = a.points || {};
            const total = (p.id || 0) + (p.gmc || 0) + (p.start_game || 0) +
                (p.join_game || 0) + (p.assistant_game || 0) + (p.take_ticket || 0) +
                (p.take_report || 0) + (p.others || 0) + (p.tf3el || 0) + (p.hire || 0);
            return { userId: a.user, total };
        }).filter(a => a.total > 0).sort((a, b) => b.total - a.total);

        const idx = list.findIndex(a => a.userId === req.session.user.id);
        res.json({ rank: idx >= 0 ? idx + 1 : 0, total: list.length });
    } catch (err) {
        console.error('API /admin/rank error:', err);
        res.status(500).json({ error: 'Internal error' });
    }
});

// استعلام عن إداري بالـ Discord ID (عام)
router.get('/lookup/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        if (!/^\d{17,20}$/.test(userId)) {
            return res.status(400).json({ error: 'Invalid Discord ID', found: false });
        }

        const db = await userBase.findOne({ guild: guildID, user: userId });
        if (!db) return res.json({ found: false });

        const points = db.points || {};
        const total = (points.id || 0) + (points.gmc || 0) + (points.start_game || 0) +
            (points.join_game || 0) + (points.assistant_game || 0) + (points.take_ticket || 0) +
            (points.take_report || 0) + (points.others || 0) + (points.tf3el || 0) + (points.hire || 0);

        if (total === 0) return res.json({ found: false });

        // حساب الترتيب
        const admins = await userBase.find({ guild: guildID, 'points': { $exists: true } });
        const rankList = admins.map(a => {
            const p = a.points || {};
            const t = (p.id || 0) + (p.gmc || 0) + (p.start_game || 0) +
                (p.join_game || 0) + (p.assistant_game || 0) + (p.take_ticket || 0) +
                (p.take_report || 0) + (p.others || 0) + (p.tf3el || 0) + (p.hire || 0);
            return { userId: a.user, total: t };
        }).filter(a => a.total > 0).sort((a, b) => b.total - a.total);

        const rankIdx = rankList.findIndex(a => a.userId === userId);

        // التذاكر المستلمة
        const guild = await guildBase.findOne({ guild: guildID });
        const tickets = (guild?.claimed || []).filter(t => t.user === userId);

        res.json({
            found: true,
            userId,
            points: { ...points.toObject ? points.toObject() : points, total },
            rank: rankIdx >= 0 ? rankIdx + 1 : 0,
            totalAdmins: rankList.length,
            vacation: db.vacation || {},
            tickets
        });
    } catch (err) {
        console.error('API /lookup error:', err);
        res.status(500).json({ error: 'Internal error', found: false });
    }
});

// استعلام عن لاعب بالـ Discord ID (عام)
router.get('/player/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        if (!/^\d{17,20}$/.test(userId)) {
            return res.status(400).json({ error: 'Invalid Discord ID', found: false });
        }

        const db = await userBase.findOne({ guild: guildID, user: userId });
        if (!db || !db.characters || db.characters.length === 0) {
            return res.json({ found: false });
        }

        const characters = db.characters.map(c => {
            const char = c.toObject ? c.toObject() : c;
            return {
                cash: char.cash || 0,
                bank: char.bank || 0,
                id: char.id || {},
                cars: char.cars || [],
                builds: char.builds || [],
                inv: (char.inv || []).map(item => {
                    if (typeof item === 'string') return { name: item };
                    return { name: item.name || 'غرض', quantity: item.quantity || item.amount || item.qty || 1 };
                }),
                headquarters: char.headquarters || [],
                twitter: char.twitter || '',
                clamped: char.clamped || false
            };
        });

        res.json({ found: true, userId, characters });
    } catch (err) {
        console.error('API /player error:', err);
        res.status(500).json({ error: 'Internal error', found: false });
    }
});

// بيانات المستخدم الحالي
router.get('/user', (req, res) => {
    if (!req.session?.user) return res.status(401).json({ error: 'Not logged in' });
    res.json(req.session.user);
});

module.exports = router;
