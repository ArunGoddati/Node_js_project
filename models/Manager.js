const db = require('../db/database');

const getActiveManagers = () => new Promise((res, rej) => {
  db.all(`SELECT manager_id FROM managers WHERE is_active = 1`, (e, rows) => e ? rej(e) : res(rows));
});

module.exports = { getActiveManagers };
