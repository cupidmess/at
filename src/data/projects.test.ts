import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterProjects, nextStillIndex, projects, workFilters } from './projects';

test('All shows every project', () => assert.equal(filterProjects(projects, 'All').length, projects.length));
test('a category shows only its own projects', () => {
  assert.deepEqual(filterProjects(projects, 'Music Videos').map(p => p.title), ['Saanjh']);
  assert.deepEqual(filterProjects(projects, 'Brand Films').map(p => p.title), ['authentiQ']);
});
test('creator collabs are their own category: ChatGPT, Dyson and 1664', () => assert.deepEqual(filterProjects(projects, 'Creator Collabs').map(p => p.title), ['Dyson', 'ChatGPT', '1664']));
test('every category only returns projects tagged with it', () => {
  for (const filter of workFilters) if (filter !== 'All') for (const p of filterProjects(projects, filter)) assert.ok(p.filters.includes(filter));
});
test('projects are numbered 001 onwards in order', () => assert.deepEqual(projects.map(p => p.number), projects.map((_, i) => String(i + 1).padStart(3, '0'))));
test('tapping advances to the next still and wraps after the last', () => {
  assert.equal(nextStillIndex(0, 3), 1);
  assert.equal(nextStillIndex(1, 3), 2);
  assert.equal(nextStillIndex(2, 3), 0);
});
test('a single or missing still does not advance', () => {
  assert.equal(nextStillIndex(0, 1), 0);
  assert.equal(nextStillIndex(0, 0), 0);
});

test('Work follows the owner’s requested sequence', () => assert.deepEqual(projects.map(p => p.title), ['authentiQ', "L'Oréal Paris", 'Pechu', 'Saanjh', 'Fashion Week', 'Offbeat Bhatak', 'Dyson', 'ChatGPT', '1664']));
