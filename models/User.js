const db = require('../db/database');

const createUser = ({ user_id, full_name, mob_num, pan_num }) => new Promise((resolve, reject) => {
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO users (user_id, full_name, mob_num, pan_num, created_at, updated_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [user_id, full_name, mob_num, pan_num.toUpperCase(), now, now],
    function (err) { if (err) reject(err); else resolve(); }
  );
});

const assignManager = ({ user_id, manager_id }) => new Promise((resolve, reject) => {
  const ts = new Date().toISOString();
  db.run(
    `INSERT INTO user_manager_assignments (user_id, manager_id, is_active, assigned_at)
     VALUES (?, ?, 1, ?)`,
    [user_id, manager_id, ts],
    function (err) { if (err) reject(err); else resolve(); }
  );
});

const deactivateAssignments = (user_id) => new Promise((resolve, reject) => {
  db.run(`UPDATE user_manager_assignments SET is_active = 0 WHERE user_id = ? AND is_active = 1`,
    [user_id], function (err) { if (err) reject(err); else resolve(); });
});

const findUsers = ({ user_id, mob_num, manager_id }) => new Promise((resolve, reject) => {
  if (manager_id) {
    db.all(`
      SELECT u.* , a.manager_id
      FROM users u
      JOIN user_manager_assignments a ON a.user_id = u.user_id AND a.is_active = 1
      WHERE a.manager_id = ? AND u.is_active = 1
    `, [manager_id], (e, rows) => e ? reject(e) : resolve(rows || []));
  } else if (user_id || mob_num) {
    let q = `SELECT * FROM users WHERE is_active = 1`;
    const params = [];
    if (user_id) { q += ` AND user_id = ?`; params.push(user_id); }
    if (mob_num) { q += ` AND mob_num = ?`; params.push(mob_num); }
    db.all(q, params, (e, rows) => e ? reject(e) : resolve(rows || []));
  } else {
    db.all(`SELECT * FROM users WHERE is_active = 1`, (e, rows) => e ? reject(e) : resolve(rows || []));
  }
});

const deleteUser = ({ user_id, mob_num }) => new Promise((resolve, reject) => {
  const where = user_id ? ['user_id = ?', user_id] : ['mob_num = ?', mob_num];
  db.run(`DELETE FROM users WHERE ${where[0]}`, [where[1]], function (err) {
    if (err) return reject(err);
    resolve(this.changes);
  });
});

const updateUserFields = (user_id, fields) => new Promise((resolve, reject) => {
  const allowed = ['full_name', 'mob_num', 'pan_num'];
  const set = [];
  const params = [];
  allowed.forEach(k => {
    if (fields[k] !== undefined) { set.push(`${k} = ?`); params.push(k === 'pan_num' ? String(fields[k]).toUpperCase() : fields[k]); }
  });
  set.push(`updated_at = ?`); params.push(new Date().toISOString());
  if (set.length === 1) return resolve(0);
  params.push(user_id);
  db.run(`UPDATE users SET ${set.join(', ')} WHERE user_id = ?`, params, function (err) {
    if (err) reject(err); else resolve(this.changes);
  });
});

module.exports = {
  createUser,
  assignManager,
  deactivateAssignments,
  findUsers,
  deleteUser,
  updateUserFields
};
