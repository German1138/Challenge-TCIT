import { pool } from "../db/pool.js";

const columns = 'id, name, description, created_at AS "createdAt"';

export const postsRepository = {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT ${columns} FROM posts ORDER BY id`,
    );
    return rows;
  },

  async create({ name, description }) {
    const { rows } = await pool.query(
      `INSERT INTO posts (name, description) VALUES ($1, $2) RETURNING ${columns}`,
      [name, description],
    );
    return rows[0];
  },

  async remove(id) {
    //Template string
    const { rows } = await pool.query(
      `DELETE FROM posts WHERE id = $1 RETURNING ${columns}`,
      [id],
    );
    return rows[0] ?? null;
  },
};
