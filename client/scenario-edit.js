/**
 * The challenge editor's rules (#144): changes to a replay turn before it becomes a challenge.
 * Shared by the browser (client/scenario.js shows each change on the map as it is made) and the
 * server (utils/scenario.js applies them again and keeps only what passes).
 *
 * The client sends a list of changes, never a state – the server applies them to the replay's
 * frame itself, so a challenge can only hold what these rules allow. A change:
 *
 *   { t: 'city', r, c, owner, pop }   found a city (pop 1..MAX_POP)
 *   { t: 'cityPop', id, pop }         set a city's population
 *   { t: 'cityOwner', id, owner }     give a city to another empire (not a capital)
 *   { t: 'cityDel', id }              remove a city (not a capital)
 *   { t: 'army', r, c, owner }        place an army (barbarians too)
 *   { t: 'armyDel', id }              remove an army
 *   { t: 'tech', owner, k, on }       give or take a technology (not the Singularity)
 *   { t: 'res', owner, sci, food, coins }  the stock of the empire whose turn it is (0..MAX_RES)
 *
 * New cities and armies get the next ids of the state (S.nextId), in order – so a later change
 * can name a city made by an earlier one, in the browser and on the server alike.
 *
 * `lib` holds the engine's rules of the replay's version: in the browser its globals, on the
 * server the engine sandbox (engineLib in utils/scenario.js). An unknown change, or one the
 * rules don't allow, stops with an error code (client/errors.js).
 */
(function (root) {
    const MAX_EDITS = 300;
    const MAX_POP = 30;
    const MAX_RES = 999;

    const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
    const err = (code, ...args) => ({ error: code, args });
    const alive = (S, i) => Number.isInteger(i) && !!S.players[i] && !S.players[i].dead;
    const empire = (S, i) => alive(S, i) && S.players[i].kind !== 'barbar';
    const terrain = (S, r, c) => (S.map.rows[r] || '')[c] || null;
    const free = (lib, S, r, c) => {
        const t = terrain(S, r, c), T = t && lib.TERRAIN[t];
        return !!T && T.land && !T.block && !T.off;
    };
    const hasWonder = (S, city) => (S.wonders || []).some(w => w.cityId === city.id || (w.r === city.r && w.c === city.c));
    const dropSieges = (S, city) => { for (const k of Object.keys(S.sieges || {})) if (k.endsWith('|' + city.id)) delete S.sieges[k]; };
    const techsOf = (lib, S) => lib.TECHS.filter(t => t.k !== 'singularitaet' && (!lib.techActive || lib.techActive(S, t)));

    /** Apply one change to S (in place). null, or { error, args }. */
    function applyOne(S, e, lib) {
        if (!e || typeof e !== 'object') return err('scenario_bad_edit');
        const cityById = id => S.cities.find(x => x.id === id);
        switch (e.t) {
        case 'city': {
            const { r, c, owner, pop } = e;
            if (!Number.isInteger(r) || !Number.isInteger(c) || !empire(S, owner) || !isInt(pop, 1, MAX_POP)) return err('scenario_bad_edit');
            if (lib.isVenice && lib.isVenice(S.players[owner])) return err('scenario_edit_venice');
            if (!free(lib, S, r, c)) return err('scenario_edit_site');
            const a = S.armies.find(x => x.r === r && x.c === c);
            if (a && a.owner !== owner) return err('scenario_edit_site');
            if (S.cities.some(x => lib.hexDistance(x.r, x.c, r, c) < 3)) return err('scenario_edit_city_near');
            if (lib.foreignClaimNear && lib.foreignClaimNear(S, owner, r, c)) return err('scenario_edit_claim');
            S.cities.push({ id: S.nextId++, owner, r, c, pop, cap: false, grown: 0, born: S.round });
            if (lib.claimsApart && S.bought && S.bought[owner]) S.bought[owner] = lib.claimsApart(S, owner, r, c);
            return null;
        }
        case 'cityPop': {
            const city = cityById(e.id);
            if (!city || !isInt(e.pop, 1, MAX_POP)) return err('scenario_bad_edit');
            city.pop = e.pop;
            return null;
        }
        case 'cityOwner': {
            const city = cityById(e.id);
            if (!city || !empire(S, e.owner) || e.owner === city.owner) return err('scenario_bad_edit');
            if (city.cap) return err('scenario_edit_capital');
            if (hasWonder(S, city)) return err('scenario_edit_wonder');
            const a = S.armies.find(x => x.r === city.r && x.c === city.c);
            if (a && a.owner !== e.owner) return err('scenario_edit_site');
            city.owner = e.owner;
            dropSieges(S, city);
            return null;
        }
        case 'cityDel': {
            const city = cityById(e.id);
            if (!city) return err('scenario_bad_edit');
            if (city.cap) return err('scenario_edit_capital');
            if (hasWonder(S, city)) return err('scenario_edit_wonder');
            S.cities = S.cities.filter(x => x !== city);
            dropSieges(S, city);
            return null;
        }
        case 'army': {
            const { r, c, owner } = e;
            if (!Number.isInteger(r) || !Number.isInteger(c) || !alive(S, owner)) return err('scenario_bad_edit');
            if (!free(lib, S, r, c) || S.armies.some(x => x.r === r && x.c === c)) return err('scenario_edit_site');
            const city = S.cities.find(x => x.r === r && x.c === c);
            if (city && city.owner !== owner) return err('scenario_edit_site');
            // the empire whose turn it is may move it at once, as any of its armies
            const mp = owner === S.cur && lib.moveAllowance ? lib.moveAllowance(S, owner) : 0;
            S.armies.push({ id: S.nextId++, owner, r, c, mp, born: S.round });
            return null;
        }
        case 'armyDel': {
            const a = S.armies.find(x => x.id === e.id);
            if (!a) return err('scenario_bad_edit');
            S.armies = S.armies.filter(x => x !== a);
            return null;
        }
        case 'tech': {
            if (!empire(S, e.owner) || typeof e.on !== 'boolean') return err('scenario_bad_edit');
            if (!techsOf(lib, S).some(t => t.k === e.k)) return err('scenario_bad_edit');
            const p = S.players[e.owner];
            if (e.on) { p.techs[e.k] = true; (p.avail = p.avail || {})[e.k] = true; } else delete p.techs[e.k];
            return null;
        }
        case 'res': {
            if (e.owner !== S.cur || !empire(S, e.owner)) return err('scenario_edit_res_turn');
            if (!['sci', 'food', 'coins'].every(k => isInt(e[k], 0, MAX_RES))) return err('scenario_bad_edit');
            S.players[e.owner].res = { sci: e.sci, food: e.food, coins: e.coins };
            return null;
        }
        default: return err('scenario_bad_edit');
        }
    }

    /**
     * Apply `edits` to S (in place). { ok: true } or { error, args, at } (`at`: the index of the
     * change that failed). Technologies given by the editor open the next ages of their field as
     * research does (lib.rollAgesUpTo – the server only, with the challenge's dice).
     */
    function apply(S, edits, lib) {
        if (edits == null) return { ok: true };
        if (!Array.isArray(edits)) return err('scenario_bad_edit');
        if (edits.length > MAX_EDITS) return err('scenario_edit_too_many', MAX_EDITS);
        for (let i = 0; i < edits.length; i++) {
            const e = applyOne(S, edits[i], lib);
            if (e) return Object.assign(e, { at: i });
        }
        if (lib.rollAgesUpTo) {
            for (const e of edits) {
                if (e.t !== 'tech' || !e.on || !S.players[e.owner].techs[e.k]) continue;
                const t = lib.TECHS.find(x => x.k === e.k);
                const f = lib.techFeld ? lib.techFeld(S, t) : t.f;
                lib.rollAgesUpTo(S, e.owner, f, (t.age || 0) + 1);
            }
        }
        // the empire whose turn it is feeds the population it has now (beginTurn did it for the old one)
        const p = S.players[S.cur];
        if (p && lib.popFoodCost && edits.some(e => e.t !== 'res' && e.t !== 'tech')) p.popFood = lib.popFoodCost(S, S.cur);
        return { ok: true };
    }

    const SCENARIO_EDIT = { MAX_EDITS, MAX_POP, MAX_RES, apply, applyOne, techsOf };
    if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO_EDIT;
    else root.SCENARIO_EDIT = SCENARIO_EDIT;
})(typeof window !== 'undefined' ? window : globalThis);
