var express = require('express');
var router = express.Router();
var db = require('../config/db');

async function initTable() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS test_users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(100) NOT NULL UNIQUE,
      age INTEGER DEFAULT 0,
      status VARCHAR(20) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

router.get('/init', async function(req, res, next) {
  try {
    await initTable();
    res.json({ success: true, message: 'test_users 表已就绪' });
  } catch (error) {
    next(error);
  }
});

router.post('/users', async function(req, res, next) {
  try {
    const { username, email, age } = req.body;
    if (!username || !email) {
      return res.status(400).json({ error: 'username 和 email 为必填项' });
    }

    const result = await db.query(
      'INSERT INTO test_users (username, email, age) VALUES ($1, $2, $3) RETURNING *',
      [username, email, age || 0]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: '用户名或邮箱已存在' });
    }
    next(error);
  }
});

router.get('/users', async function(req, res, next) {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let sql = 'SELECT * FROM test_users WHERE 1=1';
    let countSql = 'SELECT COUNT(*) FROM test_users WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (status) {
      sql += ` AND status = $${paramIndex}`;
      countSql += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    sql += ' ORDER BY created_at DESC';
    sql += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), parseInt(offset));

    const [dataResult, countResult] = await Promise.all([
      db.query(sql, params),
      db.query(countSql, params.slice(0, -2))
    ]);

    res.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].count),
        pages: Math.ceil(countResult.rows[0].count / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/users/:id', async function(req, res, next) {
  try {
    const result = await db.query('SELECT * FROM test_users WHERE id = $1', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

router.put('/users/:id', async function(req, res, next) {
  try {
    const { username, email, age, status } = req.body;
    const { id } = req.params;

    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (username !== undefined) {
      fields.push(`username = $${paramIndex}`);
      values.push(username);
      paramIndex++;
    }
    if (email !== undefined) {
      fields.push(`email = $${paramIndex}`);
      values.push(email);
      paramIndex++;
    }
    if (age !== undefined) {
      fields.push(`age = $${paramIndex}`);
      values.push(age);
      paramIndex++;
    }
    if (status !== undefined) {
      fields.push(`status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: '没有需要更新的字段' });
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await db.query(
      `UPDATE test_users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: '用户名或邮箱已存在' });
    }
    next(error);
  }
});

router.delete('/users/:id', async function(req, res, next) {
  try {
    const result = await db.query('DELETE FROM test_users WHERE id = $1 RETURNING *', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({
      success: true,
      message: '删除成功',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/clear', async function(req, res, next) {
  try {
    await db.query('DELETE FROM test_users');
    res.json({ success: true, message: '所有测试数据已清空' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
