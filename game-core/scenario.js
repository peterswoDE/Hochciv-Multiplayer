/**
 * Player-made challenges (#144) – the rules that need no database: the state a challenge starts
 * from, its goal, and whether an attempt has reached or missed it. utils/scenario.js stores the
 * challenges; async/logic.js checks the goal after every turn of an attempt (config.scenario).
 *
 * Goals ({ type, rounds, points }):
 *   win     – win the game (by the engine's rules), without a round limit
 *   winBy   – win within `rounds` rounds (counting the start round)
 *   survive – still have an empire after `rounds` rounds
 *   points  – reach `points` victory points within `rounds` rounds
 * The engine's own victories end an attempt as in every game: the challenger's one is a won
 * challenge, a KI's one a lost challenge. An attempt is also lost when the challenger's empire
 * falls.
 */

const GOALS = ['win', 'winBy', 'survive', 'points'];
const MAX_ROUNDS = 50;
const MAX_POINTS = 10000;

/** The goal of a request, checked: { type, rounds?, points? } or null. */
function cleanGoal(raw) {
    if (!raw || typeof raw !== 'object' || !GOALS.includes(raw.type)) return null;
    if (raw.type === 'win') return { type: 'win' };
    const rounds = Number(raw.rounds);
    if (!Number.isInteger(rounds) || rounds < 1 || rounds > MAX_ROUNDS) return null;
    if (raw.type !== 'points') return { type: raw.type, rounds };
    const points = Number(raw.points);
    if (!Number.isInteger(points) || points < 1 || points > MAX_POINTS) return null;
    return { type: 'points', rounds, points };
}

/** Barbarians and dead empires are out of the game. */
const inGame = (S, i) => !!S.players[i] && !S.players[i].dead && S.players[i].kind !== 'barbar';

/** Why a challenge can't start with the empire `seat` in state `S` (null: it can). */
function seatError(S, seat) {
    if (!S || !Array.isArray(S.players) || !S.players.length) return 'scenario_no_frame';
    if (S.over) return 'scenario_frame_over';
    if (!Number.isInteger(seat) || !inGame(S, seat)) return 'scenario_bad_seat';
    if (!S.players.some((_, i) => i !== seat && inGame(S, i))) return 'scenario_bad_seat';
    return null;
}

/**
 * The state a challenge starts from, out of a replay frame (a copy): every empire but the
 * challenger's is KI on `kiLevel` (people and bots alike; barbarians stay), nobody has a name,
 * the log is empty (it holds the names of the original players), and there are no dice – every
 * attempt gets its own S.seed and the challenge's fixed dice (startState). The seats are 0..n-1
 * in state order when the slots don't already say so (very old states).
 */
function cleanState(frame, seat, kiLevel) {
    const S = JSON.parse(JSON.stringify(frame));
    delete S.seed;
    delete S.fixedDice;
    S.over = null;
    S.log = [];
    const seats = S.players.filter(p => p.kind !== 'barbar');
    const slots = seats.map(p => p.slot);
    const ok = slots.every(s => Number.isInteger(s) && s >= 0 && s < seats.length) && new Set(slots).size === seats.length;
    if (!ok) seats.forEach((p, k) => { p.slot = k; });
    S.players.forEach((p, i) => {
        p.name = null;
        if (p.kind === 'barbar') return;
        if (i === seat) Object.assign(p, { kind: 'human', kiLevel: null });
        else Object.assign(p, { kind: 'ki', kiLevel });
    });
    return S;
}

/** An attempt's state: the challenge's, with new dice and the challenge's fixed dice. */
function startState(stored, fixedDice, name) {
    const S = JSON.parse(JSON.stringify(stored.state));
    S.seed = Math.floor(Math.random() * 2 ** 31);
    S.fixedDice = fixedDice | 0;
    S.players[stored.seat].name = name || null;
    return S;
}

/** The last round of the goal (null: no limit). */
const lastRound = sc => (sc.goal && sc.goal.rounds ? sc.startRound + sc.goal.rounds - 1 : null);

/** Rounds played in the attempt, counting the start round. */
function roundsPlayed(S, sc) {
    const last = lastRound(sc);
    const r = last == null ? S.round : Math.min(S.round, last);
    return Math.max(1, r - sc.startRound + 1);
}

const scoreOf = (E, S, i) => { try { return (E.victoryScore(S, i) || {}).total || 0; } catch (_) { return 0; } };

/**
 * After a turn of an attempt (`sc` = config.scenario { idx, goal, startRound }): an S.over when
 * the goal is reached or missed, else null. A missed goal names the KI empires with the most
 * points as the winners (the end screen expects one).
 */
function checkGoal(E, S, sc) {
    if (S.over) return null;
    const me = sc.idx;
    const win = how => ({ winner: me, winners: [me], how, scenario: 'won' });
    const lose = how => {
        let rivals = S.players.map((_, i) => i).filter(i => i !== me && inGame(S, i));
        if (!rivals.length) rivals = S.players.map((_, i) => i).filter(i => i !== me);
        const best = Math.max(...rivals.map(i => scoreOf(E, S, i)));
        const winners = rivals.filter(i => scoreOf(E, S, i) === best);
        return { winner: winners[0], winners, how, scenario: 'lost' };
    };
    if (!inGame(S, me)) return lose('Challenge verloren – dein Reich ist untergegangen');
    const goal = sc.goal || {};
    if (goal.type === 'points' && scoreOf(E, S, me) >= goal.points) return win('Challenge geschafft – Punkteziel erreicht');
    const last = lastRound(sc);
    if (last == null || S.round <= last) return null;
    if (goal.type === 'survive') return win('Challenge geschafft – überlebt');
    return lose('Challenge verloren – die Zeit ist um');
}

module.exports = { GOALS, MAX_ROUNDS, MAX_POINTS, cleanGoal, seatError, cleanState, startState, lastRound, roundsPlayed, checkGoal, inGame };
