CREATE TABLE auctions (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  current_bid INT NOT NULL DEFAULT 1000,
  highest_bidder VARCHAR(100) DEFAULT 'None',
  ends_at TIMESTAMP NOT NULL
);

CREATE TABLE bids (
  id SERIAL PRIMARY KEY,
  auction_id INT REFERENCES auctions(id),
  bidder VARCHAR(100) NOT NULL,
  amount INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO auctions (title, current_bid, ends_at)
VALUES ('Travis Scott x Jordan 1 Low', 4500, NOW() + INTERVAL '60 seconds');
