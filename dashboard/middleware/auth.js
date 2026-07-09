const { guildID, dashboard } = require('../../configs/info.json');

async function fetchMemberRoles(accessToken, userId) {
    try {
        const res = await fetch(`https://discord.com/api/v10/users/@me/guilds/${guildID}/member`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!res.ok) return [];
        const data = await res.json();
        return data.roles || [];
    } catch {
        return [];
    }
}

function requireLogin(req, res, next) {
    if (!req.session?.user) {
        req.session.returnTo = req.originalUrl;
        return res.redirect('/auth/login');
    }
    next();
}

async function requireAdmin(req, res, next) {
    if (!req.session?.user) return res.redirect('/auth/login');
    const roles = await fetchMemberRoles(req.session.user.accessToken, req.session.user.id);
    req.session.user.roles = roles;
    if (!roles.includes(dashboard.adminRole) && !roles.includes(dashboard.ownerRole)) {
        return res.status(403).send('<h1 style="text-align:center;color:#fff;background:#1a1025;height:100vh;display:flex;align-items:center;justify-content:center;margin:0;font-family:sans-serif">403 - ليس لديك صلاحية الدخول</h1>');
    }
    next();
}

async function requireOwner(req, res, next) {
    if (!req.session?.user) return res.redirect('/auth/login');
    const roles = await fetchMemberRoles(req.session.user.accessToken, req.session.user.id);
    req.session.user.roles = roles;
    if (!roles.includes(dashboard.ownerRole)) {
        return res.status(403).send('<h1 style="text-align:center;color:#fff;background:#1a1025;height:100vh;display:flex;align-items:center;justify-content:center;margin:0;font-family:sans-serif">403 - هذا القسم خاص بالأونر فقط</h1>');
    }
    next();
}

module.exports = { requireLogin, requireAdmin, requireOwner, fetchMemberRoles };
