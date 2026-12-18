import { test, expect } from '../support/test';
import { group, createMatch, auth, body, live } from '../support/factory';
import { readFileSync } from 'node:fs';

test('generating test players for a second game preserves the first live lineup and allows its goal', async ({ request, control }) => {
  const g = await group(request, 0);
  const first = await createMatch(request, control, g.id, g.owner, { modality: 'FUT7', maxPlayers: 14 });
  const prepare = async (id: string) => {
    const generated = await body(await request.post(`/api/dev/test-data/matches/${id}/generate`, { headers: auth(g.owner), data: { count: 14 } }));
    await body(await request.post(`/api/dev/test-data/matches/${id}/attendance`, { headers: auth(g.owner) }));
    const teams = await body(await request.post(`/api/matches/${id}/teams/generate`, { headers: auth(g.owner) }));
    await body(await request.put(`/api/matches/${id}/live/start`, { headers: auth(g.owner) }));
    return { generated, players: teams.teams.flatMap((team: any) => team.assignments) };
  };
  const firstRoster = await prepare(first.id);
  const scorer = firstRoster.players[0];
  const second = await createMatch(request, control, g.id, g.owner, { modality: 'FUT7', maxPlayers: 14 });
  const secondRoster = await prepare(second.id);
  expect(secondRoster.players.every((player: any) => !firstRoster.players.some((firstPlayer: any) => firstPlayer.participantId === player.participantId))).toBe(true);
  expect(secondRoster.generated).toMatchObject({ created: 14, reused: 0, totalTestPlayers: 14 });
  expect((await live(request, first.id, g.owner)).status).toBe('IN_PROGRESS');
  expect((await live(request, second.id, g.owner)).status).toBe('IN_PROGRESS');
  const saved = await body(await request.post(`/api/matches/${first.id}/live/goals`, { headers: auth(g.owner), data: { scorerAssignmentId: scorer.id, penalty: false } }), 201);
  expect(saved.event).toMatchObject({ matchId: first.id, scorerAssignmentId: scorer.id, scorerParticipantId: scorer.participantId });
  const retained = await body(await request.get(`/api/matches/${first.id}/teams`, { headers: auth(g.owner) }));
  expect(retained.teams.flatMap((team: any) => team.assignments.map((player: any) => player.id)).sort())
    .toEqual(firstRoster.players.map((player: any) => player.id).sort());
  const secondState = await live(request, second.id, g.owner);
  expect(secondState.status).toBe('IN_PROGRESS');
  expect(secondState.goalEvents).toHaveLength(0);
  expect(secondState.scores.every((side: any) => side.score === 0)).toBe(true);
});

test('Spring registers all 103 inventoried operations when test tools are explicitly enabled', async ({ control }) => {
  const inventory = JSON.parse(readFileSync('coverage/backend-endpoints.json', 'utf8')) as { id: string }[];
  expect(await control.call('/routes')).toEqual(inventory.map(e => e.id).sort());
});

test('explicitly enabled tools regenerate players, apply scenarios and add/remove attendance', async ({ request, control }) => {
  const g = await group(request, 1);
  const match = await createMatch(request, control, g.id, g.owner, { maxPlayers: 14 });
  expect(match.canManageTestData).toBe(true);
  const path = `/api/dev/test-data/matches/${match.id}`;
  const initial = await body(await request.get(path, { headers: auth(g.owner) }));
  expect(initial.testPlayers).toBe(0);
  expect((await request.post(path + '/generate', { headers: auth(g.members[0]), data: { count: 6 } })).status()).toBe(403);
  expect((await request.post(path + '/generate', { headers: auth(g.owner), data: { count: 41 } })).status()).toBe(400);
  const generated = await body(await request.post(path + '/generate', { headers: auth(g.owner), data: { count: 6 } }));
  expect(generated.created).toBe(6);
  const reused = await body(await request.post(path + '/generate', { headers: auth(g.owner), data: { count: 6 } }));
  expect(reused).toMatchObject({ created: 6, reused: 0, totalTestPlayers: 6 });
  for (const scenario of ['BALANCED','ATTACK_VS_DEFENSE','UNEVEN','SPECIALISTS','SECONDARY_POSITIONS','GOALKEEPER_PRIORITY']) {
    const applied = await body(await request.put(path + '/scenario', { headers: auth(g.owner), data: { scenario } }));
    expect(applied).toMatchObject({ scenario, updatedPlayers: 6 });
  }
  const added = await body(await request.post(path + '/attendance', { headers: auth(g.owner) }));
  expect(added.added).toBe(6);
  const again = await body(await request.post(path + '/attendance', { headers: auth(g.owner) }));
  expect(again).toMatchObject({ added: 0, alreadyGoing: 6 });
  const removed = await body(await request.delete(path + '/attendance', { headers: auth(g.owner) }));
  expect(removed.removed).toBe(6);
  const final = await body(await request.get(path, { headers: auth(g.owner) }));
  expect(final.testPlayersGoing).toBe(0);
});
