const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { normalizeMobile, isValidPAN, requireKeys, managerIsActive } = require('../middleware/validate');
const { createUser, assignManager, deactivateAssignments, findUsers, deleteUser, updateUserFields } = require('../models/User');


router.post('/create_user', async (req, res) => {
  try {
    const body = req.body || {};
    if (!requireKeys(body, ['full_name','mob_num','pan_num','manager_id']))
      return res.status(400).json({ error: 'Missing required keys' });

    const mob = normalizeMobile(body.mob_num);
    if (!mob) return res.status(400).json({ error: 'Invalid mob_num (must resolve to 10 digits)' });

    const pan = String(body.pan_num).toUpperCase();
    if (!isValidPAN(pan)) return res.status(400).json({ error: 'Invalid pan_num' });

    const managerOk = await managerIsActive(body.manager_id);
    if (!managerOk) return res.status(400).json({ error: 'Invalid or inactive manager_id' });

    const user_id = uuidv4();
    await createUser({ user_id, full_name: body.full_name, mob_num: mob, pan_num: pan });
    await assignManager({ user_id, manager_id: body.manager_id });

    res.json({ message: 'User created', user_id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


router.post('/get_users', async (req, res) => {
  try {
    const { user_id, mob_num, manager_id } = req.body || {};
    const mob = mob_num ? normalizeMobile(mob_num) : undefined;
    if (mob_num && !mob) return res.status(400).json({ error: 'Invalid mob_num' });

    const users = await findUsers({ user_id, mob_num: mob, manager_id });
    res.json({ users });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/delete_user', async (req, res) => {
  try {
    const { user_id, mob_num } = req.body || {};
    if (!user_id && !mob_num) return res.status(400).json({ error: 'Provide user_id or mob_num' });

    const mob = mob_num ? normalizeMobile(mob_num) : undefined;
    if (mob_num && !mob) return res.status(400).json({ error: 'Invalid mob_num' });

    const changes = await deleteUser({ user_id, mob_num: mob });
    if (!changes) return res.status(404).json({ error: 'User not found' });


    if (user_id) await deactivateAssignments(user_id);
    res.json({ message: 'User deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/update_user', async (req, res) => {
  try {
    const { user_ids, update_data } = req.body || {};
    if (!Array.isArray(user_ids) || user_ids.length === 0 || typeof update_data !== 'object')
      return res.status(400).json({ error: 'Missing user_ids or update_data' });

    
    if (update_data.full_name !== undefined && String(update_data.full_name).trim() === '')
      return res.status(400).json({ error: 'full_name must not be empty' });

    let mob;
    if (update_data.mob_num !== undefined) {
      mob = normalizeMobile(update_data.mob_num);
      if (!mob) return res.status(400).json({ error: 'Invalid mob_num' });
      update_data.mob_num = mob;
    }

    if (update_data.pan_num !== undefined) {
      const pan = String(update_data.pan_num).toUpperCase();
      if (!isValidPAN(pan)) return res.status(400).json({ error: 'Invalid pan_num' });
      update_data.pan_num = pan;
    }

  
    const keys = Object.keys(update_data);
    const managerOnly = keys.length === 1 && keys[0] === 'manager_id';

    if (update_data.manager_id !== undefined) {
      const active = await managerIsActive(update_data.manager_id);
      if (!active) return res.status(400).json({ error: 'Invalid or inactive manager_id' });
    }

    if (managerOnly) {
      
      for (const uid of user_ids) {
        await deactivateAssignments(uid);
        await assignManager({ user_id: uid, manager_id: update_data.manager_id });
      }
      return res.json({ message: 'Manager reassigned for users' });
    }

  
    for (const uid of user_ids) {
    
      await updateUserFields(uid, update_data);
    
      if (update_data.manager_id !== undefined) {
        await deactivateAssignments(uid);
        await assignManager({ user_id: uid, manager_id: update_data.manager_id });
      }
    }
    res.json({ message: 'Users updated' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
