const db = require('../db/database');

const normalizeMobile = (mob) => {
  if (!mob) return null;
  let digits = ('' + mob).replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  return digits;
};

const isValidPAN = (pan) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan || '');

const requireKeys = (obj, keys) => keys.every(k => Object.prototype.hasOwnProperty.call(obj, k));

const managerIsActive = (manager_id) => new Promise((resolve, reject) => {
  db.get(`SELECT is_active FROM managers WHERE manager_id = ?`, [manager_id], (err, row) => {
    if (err) return reject(err);
    resolve(!!(row && row.is_active === 1));
  });
});

module.exports = { normalizeMobile, isValidPAN, requireKeys, managerIsActive };
