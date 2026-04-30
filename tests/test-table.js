// tests/test-table.js
import { Table } from '../js/Table.js';
import { Ball } from '../js/Ball.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const table = new Table(800, 400);
const R = Ball.RADIUS;

assert(table.width === 800, 'width');
assert(table.height === 400, 'height');
assert(table.playingWidth === 624, 'playingWidth = 78% of width');
assert(table.playingHeight === 312, 'playingHeight = 78% of height');
assert(table.pockets.length === 6, '6 pockets');
assert(table.cushions.length === 6, '6 cushion segments');
assert(table.isInsidePlayingArea(400, 200, R), 'center is inside playing area');
assert(!table.isInsidePlayingArea(10, 200, R), 'far left is outside');
assert(!table.isInsidePlayingArea(790, 200, R), 'far right is outside');
assert(table.isInsideTable(400, 200), 'center is inside table');
assert(table.isInsideTable(50, 200), 'left rail area is inside table');
assert(!table.isInsideTable(900, 200), 'beyond right is outside table');

console.log('\nAll Table tests passed!');
