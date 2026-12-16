const assert = require('assert');

async function testSimultaneousBids() {
  console.log('Sending two equal bids at the exact same millisecond...');

  const bid1 = fetch('http://localhost:4000/api/bid', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ auctionId: 1, bidder: 'User_A', amount: 5000 })
  }).then(r => r.json());

  const bid2 = fetch('http://localhost:4000/api/bid', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ auctionId: 1, bidder: 'User_B', amount: 5000 })
  }).then(r => r.json());

  const results = await Promise.all([bid1, bid2]);
  const winners = results.filter(r => r.success === true);

  assert.strictEqual(winners.length, 1, 'Only ONE bidder must win when bidding simultaneously!');
  console.log('✅ Test Passed: Exactly 1 winner accepted and duplicate bid blocked.');
}

testSimultaneousBids();
