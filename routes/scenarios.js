/**
 * Challenges made by players (#144, utils/scenario.js).
 *
 *   GET    /api/scenarios/code/:code  – a published challenge by its code (no login needed)
 *   GET    /api/scenarios/:id         – a challenge (own, or published): what it is, its
 *                                       leaderboard (top 20) and – logged in – one's attempts
 *   GET    /api/scenarios             – the own challenges (login)
 *   POST   /api/scenarios             – { gameId, turn, seat, name, description, goal, kiLevel }:
 *                                       a new challenge from that replay turn (login)
 *   DELETE /api/scenarios/:id
 *   POST   /api/scenarios/:id/publish – gives it its 6-character code
 *   POST   /api/scenarios/:id/unpublish
 *   POST   /api/scenarios/:id/start   – start an attempt (a Rundenspiel); a running one is resigned
 */
const express = require('express');
const rateLimitLib = require('../utils/rateLimit');
const service = require('../utils/scenario');
const { fail } = require('../utils/errors');

const router = express.Router();
const send = require('../utils/http').sendResult('[Scenario API]');
const viewer = req => (req.isAuthenticated && req.isAuthenticated() ? req.user : null);

// guessing codes: far fewer tries than normal use needs
const codeLimit = rateLimitLib.perMinute(20, { message: fail('too_many_code_requests') });
router.get('/code/:code', codeLimit, (req, res) => send(res, service.byCode(viewer(req), req.params.code)));

router.use(rateLimitLib.perMinute(60));
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
router.get('/:id', (req, res, next) => (UUID_RE.test(req.params.id) ? send(res, service.info(viewer(req), req.params.id)) : next()));

router.use(require('../utils/auth').requireLogin('scenario_login_needed'));
router.get('/', (req, res) => send(res, service.list(req.user)));
router.post('/', (req, res) => send(res, service.create(req.user, req.body || {})));
router.delete('/:id', (req, res) => send(res, service.remove(req.user, req.params.id)));
router.post('/:id/publish', (req, res) => send(res, service.publish(req.user, req.params.id)));
router.post('/:id/unpublish', (req, res) => send(res, service.unpublish(req.user, req.params.id)));
router.post('/:id/start', (req, res) => send(res, service.start(req.user, req.params.id)));

module.exports = router;
