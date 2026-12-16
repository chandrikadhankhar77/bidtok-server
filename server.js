const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/bidtok'
});

let viewerCount = 0;

// 1. Socket.IO: Real-time bids, chat, and viewer count
io.on('connection', (socket) => {
  viewerCount++;
  io.emit('viewer_count', viewerCount);

  socket.on('chat_message', (msg) => {
    io.emit('chat_message', { user: msg.user, text: msg.text, serverTime: new Date() });
  });

  socket.on('disconnect', () => {
    viewerCount = Math.max(0, viewerCount - 1);
    io.emit('viewer_count', viewerCount);
  });
});

// 2. Bidding API: PostgreSQL Row Locking (FOR UPDATE) & Server Clock
app.post('/api/bid', async (req, res) => {
  const { auctionId, bidder, amount } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Lock the auction row so simultaneous bids are processed strictly one by one
    const { rows } = await client.query(
      'SELECT *, NOW() AS server_clock FROM auctions WHERE id = $1 FOR UPDATE',
      [auctionId]
    );

    if (rows.length === 0) throw new Error('Auction not found');
    const auction = rows[0];

    // Check against the server's clock, never the client's phone clock
    if (new Date(auction.server_clock) > new Date(auction.ends_at)) {
      throw new Error('Auction has already ended');
    }

    if (amount <= auction.current_bid) {
      throw new Error(`Bid must be higher than ₹${auction.current_bid}`);
    }

    const updated = await client.query(
      `UPDATE auctions
       SET current_bid = $1,
           highest_bidder = $2,
           ends_at = CASE WHEN ends_at - NOW() < INTERVAL '10 seconds' THEN NOW() + INTERVAL '10 seconds' ELSE ends_at END
       WHERE id = $3 RETURNING *`,
      [amount, bidder, auctionId]
    );

    await client.query(
      'INSERT INTO bids (auction_id, bidder, amount) VALUES ($1, $2, $3)',
      [auctionId, bidder, amount]
    );

    await client.query('COMMIT');

    io.emit('new_bid', updated.rows[0]);
    res.json({ success: true, auction: updated.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ success: false, error: err.message });
  } finally {
    client.release();
  }
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`BidTok Backend running on port ${PORT}`));
