import { Request, Response } from 'express';
import { pool } from '../config/db';

export const getExpenses = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id; // Lấy userId từ middleware auth
    const result = await pool.query(
      `SELECT e.*, c.name as category_name, c.color as category_color
       FROM expenses e
       LEFT JOIN categories c ON e.category_id = c.id
       WHERE e.user_id = $1`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lấy danh sách chi tiêu thất bại' });
  }
};

export const createExpense = async (req: Request, res: Response) => {
  const { amount, description, date, category_id } = req.body;
  const userId = (req as any).user.id; // Lấy userId từ middleware auth

  try {
    const result = await pool.query(
      'INSERT INTO expenses (amount, description, date, category_id, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [amount, description, date, category_id, userId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Thêm khoản chi tiêu thất bại' });
  }
};