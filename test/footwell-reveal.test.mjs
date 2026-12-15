import assert from 'node:assert/strict';
import test from 'node:test';

import { pedalPress, rudderBias } from '../src/footwell/motion.ts';
import { backAction, canLift, opensFootwell, resistedLift, settledPhase } from '../src/footwell/reveal.ts';

test('a footer pull starts only when the footer is fully visible at rest', () => {
  assert.equal(canLift(600, 700, 32, 90, false), false);
  assert.equal(canLift(600, 700, 32, 100, true), false);
  assert.equal(canLift(600, 700, 32, 100, false), true);
  assert.equal(canLift(600, 600, 32, 0, false), true);
  assert.equal(canLift(600, 0, 0, 0, false), false);
});

test('open thresholds use inclusive net distance and signed release velocity', () => {
  assert.equal(opensFootwell(400, 0, 800, false), true);
  assert.equal(opensFootwell(200, 1500, 800, false), true);
  assert.equal(opensFootwell(399.9, 1499.9, 800, false), false);
  assert.equal(opensFootwell(199.9, 2000, 800, false), false);
  assert.equal(opensFootwell(200, 1499.9, 800, false), false);
  assert.equal(opensFootwell(250, -2000, 800, false), false);
  assert.equal(opensFootwell(600, 2000, 800, true), false);
  assert.equal(resistedLift(400, 800), 0.25);
  assert.equal(resistedLift(-40, 800), 0);
});

test('Back and interruption preserve the accepted target without a second close', () => {
  assert.equal(backAction('dashboard'), 'navigate');
  assert.equal(backAction('pulling'), 'cancel');
  assert.equal(backAction('opening'), 'close');
  assert.equal(backAction('footwell'), 'close');
  assert.equal(backAction('closing'), 'consume');
  assert.equal(backAction('returning'), 'consume');
  assert.equal(settledPhase('pulling'), 'dashboard');
  assert.equal(settledPhase('opening'), 'footwell');
  assert.equal(settledPhase('closing'), 'dashboard');
});

test('physical roll biases the matching pedal and clamps to a held pair', () => {
  const reading = (roll) => ({ status: 'live', reading: { roll } });
  assert.equal(rudderBias(reading(-8)), -1);
  assert.equal(rudderBias(reading(8)), 1);
  assert.equal(rudderBias(reading(3)), 0.5);
  assert.equal(rudderBias({ status: 'waiting' }), 0);
  assert.equal(rudderBias({ status: 'unavailable' }), 0);
  assert.equal(pedalPress(0, 0, true), 0);
  assert.equal(pedalPress(0, 0, false), 1);
  assert.equal(pedalPress(800, 0, true), 1);
  assert.equal(pedalPress(800, 0, false), 0);
  assert.equal(pedalPress(0, -0.5, true), 0.5);
  assert.equal(pedalPress(0, -1, true), 1);
  assert.equal(pedalPress(0, -1, false), 0);
  assert.equal(pedalPress(800, 1, true), 0);
  assert.equal(pedalPress(800, 1, false), 1);
});
