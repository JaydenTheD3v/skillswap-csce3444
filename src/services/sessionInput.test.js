import assert from 'node:assert/strict';
import test from 'node:test';
import { meetingLink, parseSession } from './sessionInput.js';

const form = {
  title: ' Python review ', skill: ' Python ', description: ' Loops ',
  date: '2030-01-15', time: '14:45', mode: 'in_person', location: ' Willis Library ',
};

test('converts device-local date and time into a UTC timestamp and trims text', () => {
  assert.deepEqual(parseSession(form, 0), {
    title: 'Python review', skill: 'Python', description: 'Loops', mode: 'in_person',
    location: 'Willis Library', starts_at: new Date('2030-01-15T14:45').toISOString(),
  });
});

test('rejects past, invalid and incomplete sessions', () => {
  assert.throws(() => parseSession(form, Date.parse('2031-01-01')), /future/);
  assert.throws(() => parseSession({ ...form, date: '' }, 0), /future/);
  assert.throws(() => parseSession({ ...form, location: ' ' }, 0), /meeting details/);
  assert.throws(() => parseSession({ ...form, mode: 'unknown' }, 0), /format/);
});

test('virtual meetings require HTTPS and reject credential-bearing links', () => {
  for (const location of ['javascript:alert(1)', 'http://meet.example', 'https://user@meet.example', 'meet.example']) {
    assert.equal(meetingLink(location), null);
    assert.throws(() => parseSession({ ...form, mode: 'virtual', location }, 0), /HTTPS/);
  }
  const location = 'https://meet.example/room';
  assert.equal(parseSession({ ...form, mode: 'virtual', location }, 0).location, location);
});
