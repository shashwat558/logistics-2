const { query } = require('../config/database');

class Transfer {
  static async create(transferData) {
    const {
      assetId,
      fromOwner,
      toOwner,
      location,
      consensusTimestamp,
      rawMessage,
      transactionId
    } = transferData;

    const sql = `
      INSERT INTO transfers (asset_id, from_owner, to_owner, location, consensus_timestamp, raw_message, transaction_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [assetId, fromOwner, toOwner, location, consensusTimestamp, rawMessage, transactionId];
    const result = await query(sql, values);
    return result.rows[0];
  }

  static async getByAssetId(assetId) {
    const sql = `
      SELECT * FROM transfers 
      WHERE asset_id = $1 
      ORDER BY consensus_timestamp DESC
    `;
    const result = await query(sql, [assetId]);
    return result.rows;
  }

  static async getAll(filters = {}) {
    let sql = 'SELECT * FROM transfers WHERE 1=1';
    const values = [];
    let paramCount = 1;

    if (filters.assetId) {
      sql += ` AND asset_id = $${paramCount}`;
      values.push(filters.assetId);
      paramCount++;
    }

    if (filters.fromDate) {
      sql += ` AND consensus_timestamp >= $${paramCount}`;
      values.push(filters.fromDate);
      paramCount++;
    }

    if (filters.toDate) {
      sql += ` AND consensus_timestamp <= $${paramCount}`;
      values.push(filters.toDate);
      paramCount++;
    }

    if (filters.location) {
      sql += ` AND location ILIKE $${paramCount}`;
      values.push(`%${filters.location}%`);
      paramCount++;
    }

    sql += ' ORDER BY consensus_timestamp DESC';

    if (filters.limit) {
      sql += ` LIMIT $${paramCount}`;
      values.push(filters.limit);
    }

    const result = await query(sql, values);
    return result.rows;
  }

  static async getAssetSummary() {
    const sql = `
      SELECT 
        asset_id,
        MAX(consensus_timestamp) as last_transfer,
        (SELECT to_owner FROM transfers t2 
         WHERE t2.asset_id = t1.asset_id 
         ORDER BY t2.consensus_timestamp DESC 
         LIMIT 1) as current_owner,
        (SELECT location FROM transfers t3 
         WHERE t3.asset_id = t1.asset_id 
         ORDER BY t3.consensus_timestamp DESC 
         LIMIT 1) as current_location,
        COUNT(*) as transfer_count
      FROM transfers t1
      GROUP BY asset_id
      ORDER BY last_transfer DESC
    `;
    const result = await query(sql);
    return result.rows;
  }

  static async getLatestByTimestamp(timestamp) {
    const sql = `
      SELECT * FROM transfers 
      WHERE consensus_timestamp > $1 
      ORDER BY consensus_timestamp ASC
    `;
    const result = await query(sql, [timestamp]);
    return result.rows;
  }
}

module.exports = Transfer;
