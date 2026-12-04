/**
 * Challenges made by players (#144) on the game page – loaded after mp.js (inject.js).
 *
 *   · In a replay, *🎯 Als Challenge speichern* (client/replay.js) turns the shown turn into a
 *     challenge: one empire to play, a goal (win, win within N rounds, survive N rounds, reach X
 *     points within N rounds), the KI level of the others, a name and a description.
 *   · *🎯 Challenges* in the multiplayer menu: one's own challenges and opening one by its code.
 *   · A challenge's dialog: what it is, its leaderboard, start / continue an attempt, and for its
 *     author publish (a 6-character code and a link ?scenario=<id>), unpublish and delete.
 * An attempt is a Rundenspiel (ASYNC.open). Server: utils/scenario.js, /api/scenarios.
 */
(function () {
    'use strict';
    if (window.SCENARIO) return;
    const $ = id => document.getElementById(id);
    const esc = MPUtil.esc;
    const T = (de, ...a) => HC_I18N.t(de, ...a);
    const TS = m => HC_I18N.tr(m);

    async function api(path, method, body) {
        const r = await fetch('/api/scenarios' + path, {
            method: method || 'GET', credentials: 'same-origin',
            headers: body ? { 'Content-Type': 'application/json' } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error ? TS(d) : T('Fehler'));
        return d;
    }
    const civName = k => { const c = (typeof CIVS !== 'undefined' ? CIVS : []).find(x => x.k === k); return c ? c.n : k; };
    const levelName = k => { const l = (typeof KI_LEVELS !== 'undefined' ? KI_LEVELS : []).find(x => x.k === k); return l ? l.n : k; };
    const wide = () => { const ov = $('overlay'); if (ov) ov.classList.add('wide'); };
    const fail = (id, e) => { const b = $(id); if (b) b.innerHTML = `<p class="sub error">${esc(e.message)}</p>`; };

    const SCENARIO = {
        data: null,

        hubText: () => T('Spielsituationen anderer Spieler mit einem Ziel – oder mach eine aus einer Wiederholung.'),

        goalText: function (g) {
            if (!g) return '';
            if (g.type === 'winBy') return T('Gewinne innerhalb von %s Runden', g.rounds);
            if (g.type === 'survive') return T('Überlebe %s Runden', g.rounds);
            if (g.type === 'points') return T('Erreiche %s Punkte innerhalb von %s Runden', g.points, g.rounds);
            return T('Gewinne das Spiel');
        },

        resultText: function (r, goal) {
            if (r.won) return goal && goal.type === 'survive' ? T('Geschafft') : T('Geschafft in %s Runden', r.rounds);
            return T('%s Punkte, nicht geschafft', r.points);
        },

        // ── Browser: published challenges, favourites, own ones, by code ───────

        // tab, search, goal filter and page of the browser; `list`: the entries shown
        hub: { tab: 'popular', q: '', goal: '', page: 0, list: [], more: false, loading: 0 },

        openHub: function () {
            const h = this.hub;
            if ((h.tab === 'favorites' || h.tab === 'mine') && !MP.user) h.tab = 'popular';
            const tabs = [['popular', T('Beliebt')], ['new', T('Neu')], ['played', T('Meistgespielt')],
                ['favorites', '★ ' + T('Favoriten'), true], ['mine', T('Meine'), true]];
            modal('🎯 ' + T('Challenges'), `<div id="sc-box">
                <p class="sub">${T('Eine Challenge ist eine Spielsituation mit einem Ziel: du spielst ein Reich, die KI alle anderen. Machen kannst du eine in jeder Wiederholung (🎯 in der Leiste unten).')}</p>
                <form class="sc-code" id="sc-code-form" onsubmit="SCENARIO.openCode(this.code.value); return false">
                  <input name="code" id="sc-code" maxlength="8" autocomplete="off" placeholder="${esc(T('Code, z. B. K7QX2M'))}" aria-label="${esc(T('Challenge-Code'))}">
                  <button class="btn" type="submit">${T('Öffnen')}</button></form>
                <div class="mph-tabs sc-tabs" role="tablist">${tabs.filter(t => !t[2] || MP.user).map(([k, label]) =>
                    `<button class="mph-tab sc-tab" role="tab" data-tab="${k}" onclick="SCENARIO.hubTab('${k}')">${esc(label)}</button>`).join('')}</div>
                <div class="sc-bar" id="sc-bar">
                  <input type="search" id="sc-q" maxlength="40" autocomplete="off" placeholder="${esc(T('Challenge oder Autor suchen'))}" value="${esc(h.q)}">
                  <select id="sc-goal-filter" aria-label="${esc(T('Ziel'))}" onchange="SCENARIO.hub.goal = this.value; SCENARIO.hubLoad(true)">
                    <option value="">${T('Alle Ziele')}</option>
                    ${['win', 'winBy', 'survive', 'points'].map(k => `<option value="${k}"${h.goal === k ? ' selected' : ''}>${esc(this.goalKind(k))}</option>`).join('')}
                  </select></div>
                <div id="sc-list"></div>
                <button class="btn ghost wide" id="sc-more" hidden onclick="SCENARIO.hubLoad(false)">${T('Mehr laden')}</button></div>`);
            wide();
            let timer = null;
            $('sc-q').oninput = () => {
                clearTimeout(timer);
                timer = setTimeout(() => { h.q = ($('sc-q') || {}).value.trim(); this.hubLoad(true); }, 300);
            };
            this.hubLoad(true);
        },

        hubTab: function (tab) {
            this.hub.tab = tab;
            this.hubLoad(true);
        },

        /** The goal types for the filter. */
        goalKind: k => ({ win: T('Gewinnen'), winBy: T('Gewinnen innerhalb von N Runden'), survive: T('N Runden überleben'), points: T('X Punkte innerhalb von N Runden') })[k],

        hubLoad: async function (reset) {
            const h = this.hub;
            if (reset) { h.page = 0; h.list = []; }
            document.querySelectorAll('#sc-box .sc-tab').forEach(b => { b.classList.toggle('on', b.dataset.tab === h.tab); b.setAttribute('aria-selected', String(b.dataset.tab === h.tab)); });
            const mine = h.tab === 'mine';
            if ($('sc-bar')) $('sc-bar').hidden = mine;
            const ticket = ++h.loading;
            if (reset && $('sc-list')) $('sc-list').innerHTML = `<p class="sub">${T('Lade...')}</p>`;
            let d;
            try {
                if (mine) d = await api('');
                else {
                    const only = h.tab === 'favorites' ? 'favorites' : '';
                    const params = new URLSearchParams({ sort: only ? 'new' : h.tab, page: h.page });
                    if (only) params.set('only', only);
                    if (h.q) params.set('q', h.q);
                    if (h.goal) params.set('goal', h.goal);
                    d = await api('/browse?' + params);
                }
            } catch (e) {
                if (ticket === h.loading) fail('sc-list', e);
                return;
            }
            if (ticket !== h.loading || !$('sc-list')) return;          // a newer search is on its way
            h.list = h.list.concat(d.scenarios);
            h.more = !mine && d.more;
            h.page++;
            h.max = d.max;
            this.hubRender();
        },

        hubRender: function () {
            const h = this.hub, box = $('sc-list');
            if (!box) return;
            const mine = h.tab === 'mine';
            const empty = mine ? T('Du hast noch keine Challenge gemacht.')
                : h.tab === 'favorites' ? T('Noch keine Favoriten. Tippe bei einer Challenge auf ★.')
                    : h.q || h.goal ? T('Keine Challenge gefunden.') : T('Noch keine veröffentlichten Challenges.');
            box.innerHTML = h.list.length ? `<ul class="sc-list">${h.list.map((s, i) => `<li>
                <div class="sc-li-head"><a href="#" class="sc-open" data-id="${esc(s.id)}" onclick="SCENARIO.open(this.dataset.id); return false"><b>${esc(s.name)}</b></a>
                  ${!mine && MP.user ? `<button class="icon-btn sc-fav${s.fav ? ' on' : ''}" data-i="${i}" onclick="SCENARIO.toggleFav(SCENARIO.hub.list[this.dataset.i])" aria-pressed="${s.fav}" title="${esc(T('Favorit'))}">${s.fav ? '★' : '☆'}</button>` : ''}</div>
                <span class="sub">${esc(this.goalText(s.goal))} · ${esc(civName(s.civ))} · ${esc(T('Runde %s', s.round))}${mine
                    ? (s.code ? ' · ' + esc(T('Code %s', s.code)) : ' · ' + esc(T('nicht veröffentlicht')))
                    : (s.author ? ' · ' + esc(T('von %s', s.author)) : '')}</span>
                ${mine ? '' : `<span class="sub sc-stats"><span title="${esc(T('Favoriten'))}">★ ${esc(s.favorites)}</span> <span title="${esc(T('Gespielt'))}">▶ ${esc(s.plays)}</span></span>`}</li>`).join('')}</ul>
                ${mine ? `<p class="sub">${esc(T('%s von %s', h.list.length, h.max))}</p>` : ''}`
                : `<p class="sub mph-empty">${empty}</p>`;
            if ($('sc-more')) $('sc-more').hidden = !h.more;
        },

        /** Mark or unmark a published challenge as a favourite – from the list or its dialog. */
        toggleFav: async function (s) {
            if (!s) return;
            if (!MP.user) return toast(T('Melde dich an, um Favoriten zu speichern.'));
            const on = !s.fav;
            let r;
            try { r = await api('/' + encodeURIComponent(s.id) + '/favorite', 'POST', { on }); } catch (e) { return toast(e.message); }
            for (const x of this.hub.list.filter(x => x.id === s.id).concat(s)) Object.assign(x, { fav: r.fav, favorites: r.favorites });
            if (!on && this.hub.tab === 'favorites') this.hub.list = this.hub.list.filter(x => x.id !== s.id);
            if (this.data && this.data.scenario.id === s.id) {
                Object.assign(this.data.scenario, { favorites: r.favorites });
                if (this.data.me) this.data.me.fav = r.fav;
                if ($('sc-name')) return this.show();
            }
            this.hubRender();
        },

        report: async function () {
            const s = this.data.scenario;
            const reason = prompt(T('Warum meldest du „%s“? (z. B. beleidigender Name oder Text)', s.name));
            if (reason === null) return;
            try {
                await api('/' + encodeURIComponent(s.id) + '/report', 'POST', { reason });
                toast(T('Danke – ein Admin sieht sich die Challenge an.'));
            } catch (e) { toast(e.message); }
        },

        /** Admin: out of the browser – the challenge stays with its author, its code stops working. */
        unlist: async function () {
            const s = this.data.scenario;
            if (!confirm(T('„%s“ aus dem Browser entfernen? Die Challenge bleibt bei %s, ihr Code funktioniert nicht mehr.', s.name, s.author || '?'))) return;
            try {
                await MPUtil.api(`${MP.serverUrl}/api/admin/scenarios/${encodeURIComponent(s.id)}/unpublish`, { method: 'POST' });
            } catch (e) { return toast(e.message); }
            this.hub.list = this.hub.list.filter(x => x.id !== s.id);
            toast(T('Entfernt'));
            this.openHub();
        },

        openCode: async function (code) {
            try { this.data = await api('/code/' + encodeURIComponent(String(code || '').trim())); }
            catch (e) { return toast(e.message); }
            this.show();
        },

        // ── One challenge ──────────────────────────────────────────────────────

        open: async function (id) {
            modal('🎯 ' + T('Challenge'), `<div id="sc-box"><p class="sub">${T('Lade...')}</p></div>`);
            wide();
            try { this.data = await api('/' + encodeURIComponent(id)); } catch (e) { return fail('sc-box', e); }
            this.show();
        },

        show: function () {
            const d = this.data, s = d.scenario;
            if (!$('sc-box')) { modal('🎯 ' + T('Challenge'), '<div id="sc-box"></div>'); wide(); }
            const row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
            const players = s.players.map(p => `<span class="sc-civ${p.me ? ' me' : ''}${p.dead ? ' dead' : ''}"${p.color ? ` style="border-color:${esc(p.color)}"` : ''}>${esc(civName(p.civ))}${p.roman ? ' ' + esc(p.roman) : ''}</span>`).join(' ');
            const meId = MP.user ? MP.user.id : null;
            $('sc-box').innerHTML = `
              <h3 class="sc-name" id="sc-name">${esc(s.name)}</h3>
              ${s.author ? `<p class="sub">${esc(T('von %s', s.author))}${s.plays ? ' · ' + esc(T('%s-mal gespielt', s.plays)) : ''}</p>` : ''}
              ${s.description ? `<p class="sc-desc">${esc(s.description)}</p>` : ''}
              ${this.socialHtml(d)}
              <p class="sc-goal" id="sc-goal">🎯 ${esc(this.goalText(s.goal))}</p>
              <table class="ch-setup">
                ${row(T('Start'), esc(T('Runde %s', s.round)))}
                ${row(T('Deine Nation'), `<b>${esc(civName(s.civ))}</b>`)}
                ${row(T('Reiche'), players)}
                ${row(T('Gegner'), esc(T('KI · %s', levelName(s.kiLevel))))}
                ${row(T('Ereignisse'), s.events ? (s.events === 'easy' ? T('Leicht (selten)') : T('Hart (jede Runde)')) : T('Ohne'))}
                ${row(T('Weltwunder'), s.wonders ? T('Mit') : T('Ohne'))}</table>
              ${s.source ? `<p class="sub"><a href="/?replay=${esc(encodeURIComponent(s.source.gameId))}&turn=${esc(s.source.turn + 1)}">▶ ${T('Zur Wiederholung dieses Zugs')}</a></p>` : ''}
              <p class="sub">${T('Allein gegen die KI als Rundenspiel, so oft du willst. Die Würfel für Techniken und Ereignisse fallen bei jedem Versuch gleich. Aufgeben zählt als Niederlage.')}</p>
              ${this.meHtml(d)}
              ${d.me && d.me.own ? this.ownerHtml(s) : ''}
              <h4 class="mpa-h">${T('Bestenliste')} <span class="sub">${esc(T('%s Spieler, %s Versuche laufen', d.finished, d.playing))}</span></h4>
              ${d.list.length ? `<table class="rk-table ch-table" id="sc-board"><thead><tr><th>#</th><th>${T('Name')}</th><th>${T('Ergebnis')}</th><th>${T('Runden')}</th><th>${T('Punkte')}</th></tr></thead><tbody>
                ${d.list.map(r => `<tr class="${r.userId === meId ? 'rk-me' : ''}"><td class="rk-num">${esc(r.rank)}</td>
                  <td><a href="#" class="hcp-link" data-profile="${esc(r.userId)}">${esc(r.username)}</a></td>
                  <td>${r.won ? '✓ ' + esc(T('Geschafft')) : '–'}</td><td class="rk-num">${esc(r.rounds)}</td><td class="rk-num">${esc(r.points)}</td></tr>`).join('')}
              </tbody></table>` : `<p class="sub mph-empty">${T('Noch hat niemand diese Challenge beendet.')}</p>`}`;
        },

        /** ★ favourite, ⚑ report and – for admins – out of the browser: only for a published challenge. */
        socialHtml: function (d) {
            const s = d.scenario, me = d.me;
            if (!s.code) return '';
            const parts = [];
            parts.push(me
                ? `<button class="btn small ghost sc-fav${me.fav ? ' on' : ''}" id="sc-fav" aria-pressed="${!!me.fav}" onclick="SCENARIO.toggleFav(Object.assign(SCENARIO.data.scenario, { fav: SCENARIO.data.me.fav }))">${me.fav ? '★' : '☆'} ${esc(s.favorites === 1 ? T('1 Favorit') : T('%s Favoriten', s.favorites || 0))}</button>`
                : `<span class="sub">★ ${esc(s.favorites === 1 ? T('1 Favorit') : T('%s Favoriten', s.favorites || 0))}</span>`);
            if (me && !me.own) parts.push(`<button class="btn small ghost" id="sc-report" onclick="SCENARIO.report()">⚑ ${T('Melden')}</button>`);
            if (d.moderator && !(me && me.own)) parts.push(`<button class="btn small error" id="sc-unlist" onclick="SCENARIO.unlist()">${T('Aus dem Browser entfernen')}</button>`);
            return `<div class="sc-social">${parts.join(' ')}</div>`;
        },

        meHtml: function (d) {
            if (!MP.user) return `<p>${T('Eigene Challenges gibt es nur mit Anmeldung.')}</p>
                <button class="btn wide" onclick="MP.showAuthModal()">${T('Anmelden')}</button>`;
            const me = d.me || {};
            const lines = [];
            if (me.best) lines.push(`<p class="ch-mine" id="sc-best">${T('Dein Ergebnis: Platz %s', me.best.rank)} · ${esc(this.resultText(me.best, d.scenario.goal))}</p>`);
            if (me.attempts) lines.push(`<p class="sub">${T('%s Versuch(e) beendet', me.attempts)}</p>`);
            if (me.running) lines.push(`<p>${T('Dein Versuch läuft.')}</p>
                <div class="ch-actions"><button class="btn primary" id="sc-continue" onclick="SCENARIO.continue_('${esc(me.running.asyncId)}')">${T('Weiterspielen')}</button>
                <button class="btn ghost" id="sc-restart" onclick="SCENARIO.start()">${T('Neu starten')}</button></div>`);
            else lines.push(`<button class="btn wide primary" id="sc-start" onclick="SCENARIO.start()">${me.attempts ? T('Nochmal spielen') : T('Challenge starten')}</button>`);
            return lines.join('');
        },

        ownerHtml: function (s) {
            const pub = s.code
                ? `<p id="sc-published">${T('Veröffentlicht – Code %s', `<b class="sc-codeval">${esc(s.code)}</b>`)}
                     · <a href="#" onclick="SCENARIO.copyLink(); return false">${T('Link kopieren')}</a></p>
                   <button class="btn ghost" id="sc-unpublish" onclick="SCENARIO.setPublished(false)">${T('Nicht mehr veröffentlichen')}</button>`
                : `<p class="sub">${T('Nur du siehst diese Challenge. Veröffentlicht bekommt sie einen Code, mit dem jeder sie spielen kann.')}</p>
                   <button class="btn" id="sc-publish" onclick="SCENARIO.setPublished(true)">${T('Veröffentlichen')}</button>`;
            return `<div class="sc-owner">${pub} <button class="btn ghost" id="sc-delete" onclick="SCENARIO.remove()">🗑 ${T('Löschen')}</button></div>`;
        },

        link: function () {
            return location.origin + '/?scenario=' + encodeURIComponent(this.data.scenario.id);
        },
        copyLink: function () {
            const url = this.link();
            const done = () => toast(T('Link kopiert.'));
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => prompt(T('Link zur Challenge:'), url));
            else prompt(T('Link zur Challenge:'), url);
        },

        setPublished: async function (on) {
            const id = this.data.scenario.id;
            try {
                const r = await api('/' + encodeURIComponent(id) + (on ? '/publish' : '/unpublish'), 'POST');
                Object.assign(this.data.scenario, { code: r.scenario.code, publishedAt: r.scenario.publishedAt });
            } catch (e) { return toast(e.message); }
            this.show();
        },

        remove: async function () {
            if (!confirm(T('Diese Challenge mit ihrer Bestenliste löschen?'))) return;
            try { await api('/' + encodeURIComponent(this.data.scenario.id), 'DELETE'); } catch (e) { return toast(e.message); }
            toast(T('Challenge gelöscht.'));
            this.openHub();
        },

        start: async function () {
            const run = this.data && this.data.me && this.data.me.running;
            if (run && !confirm(T('Dein laufender Versuch wird aufgegeben und zählt als Niederlage. Neu beginnen?'))) return;
            const btn = $(run ? 'sc-restart' : 'sc-start');
            if (btn) btn.disabled = true;
            try {
                const d = await api('/' + encodeURIComponent(this.data.scenario.id) + '/start', 'POST');
                this.continue_(d.asyncId);
            } catch (e) {
                toast(e.message);
                if (btn) btn.disabled = false;
            }
        },

        continue_: function (asyncId) {
            // from a replay the page is in replay mode: open the attempt on a fresh page
            if (MP.replay) { location.href = '/?async=' + encodeURIComponent(asyncId); return; }
            if (typeof closeModal === 'function') closeModal();
            ASYNC.open(asyncId);
        },

        // ── Making one from a replay turn (client/replay.js) ───────────────────

        /** Whether the replay's shown turn can become a challenge. */
        canSave: function () {
            if (typeof REPLAY === 'undefined' || !REPLAY.doc || !MP.user || MP.user.accountType === 'bot') return false;
            const f = REPLAY.doc.frames[REPLAY.at];
            return !!f && !f.over;
        },

        saveFromReplay: function () {
            if (!MP.user) { toast(T('Eigene Challenges gibt es nur mit Anmeldung.')); return MP.showAuthModal(); }
            if (typeof REPLAY !== 'undefined') REPLAY.pause();
            const f = REPLAY.doc.frames[REPLAY.at];
            if (!f || f.over) return toast(T('In diesem Zug ist das Spiel schon zu Ende.'));
            const empires = f.players.map((p, i) => ({ p, i })).filter(x => x.p.kind !== 'barbar' && !x.p.dead);
            const who = p => { const lp = MP.lobbyPlayerOf ? MP.lobbyPlayerOf(p) : null; return lp && lp.name ? ' – ' + lp.name : ''; };
            const score = i => { try { return typeof victoryScore === 'function' ? (victoryScore(f, i) || {}).total || 0 : null; } catch (_) { return null; } };
            const levels = typeof KI_LEVELS !== 'undefined' ? KI_LEVELS : [{ k: 'leicht', n: 'leicht' }, { k: 'mittel', n: 'mittel' }, { k: 'schwer', n: 'schwer' }];
            const mine = empires.find(x => x.i === f.cur) || empires[0];
            modal('🎯 ' + T('Als Challenge speichern'), `<form id="sc-save" class="sc-save" onsubmit="SCENARIO.submitSave(); return false">
                <p class="sub">${esc(T('Runde %s, Zug %s: Die Challenge beginnt hier. Du spielst ein Reich, die KI alle anderen.', f.round, REPLAY.at + 1))}</p>
                <label>${T('Dein Reich')}<select id="sc-seat">${empires.map(x => {
                    const s = score(x.i);
                    return `<option value="${x.i}"${x === mine ? ' selected' : ''}>${esc(civName(x.p.civ))}${x.p.roman ? ' ' + esc(x.p.roman) : ''}${esc(who(x.p))}${s != null ? ' · ' + esc(T('%s Punkte', s)) : ''}</option>`;
                }).join('')}</select></label>
                <label>${T('Ziel')}<select id="sc-goal-type" onchange="SCENARIO.goalFields()">
                  <option value="winBy">${T('Gewinnen innerhalb von N Runden')}</option>
                  <option value="win">${T('Gewinnen')}</option>
                  <option value="survive">${T('N Runden überleben')}</option>
                  <option value="points">${T('X Punkte innerhalb von N Runden')}</option></select></label>
                <div class="sc-row"><label id="sc-rounds-l">${T('Runden')}<input type="number" id="sc-rounds" min="1" max="50" value="10"></label>
                  <label id="sc-points-l" hidden>${T('Punkte')}<input type="number" id="sc-points" min="1" max="10000" value="100"></label></div>
                <label>${T('KI-Stufe der Gegner')}<select id="sc-ki">${levels.map(l => `<option value="${esc(l.k)}"${l.k === 'mittel' ? ' selected' : ''}>${esc(l.n)}</option>`).join('')}</select></label>
                <label>${T('Name')}<input id="sc-title" maxlength="40" required></label>
                <label>${T('Beschreibung (freiwillig)')}<textarea id="sc-description" maxlength="300" rows="3"></textarea></label>
                <p class="sub">${T('Gespeichert werden nur der Spielstand und das Ziel – keine Namen und kein Protokoll.')}</p>
                <button class="btn wide primary" id="sc-save-btn" type="submit">${T('Speichern')}</button></form>`);
            wide();
            this.goalFields();
        },

        goalFields: function () {
            const t = ($('sc-goal-type') || {}).value;
            const r = $('sc-rounds-l'), p = $('sc-points-l');
            if (r) r.hidden = t === 'win';
            if (p) p.hidden = t !== 'points';
        },

        submitSave: async function () {
            const type = $('sc-goal-type').value;
            const goal = { type };
            if (type !== 'win') goal.rounds = parseInt($('sc-rounds').value, 10);
            if (type === 'points') goal.points = parseInt($('sc-points').value, 10);
            const btn = $('sc-save-btn');
            btn.disabled = true;
            try {
                const d = await api('', 'POST', {
                    gameId: REPLAY.id, turn: REPLAY.at, seat: parseInt($('sc-seat').value, 10),
                    goal, kiLevel: $('sc-ki').value, name: $('sc-title').value, description: $('sc-description').value,
                });
                toast(T('Challenge gespeichert.'));
                this.open(d.scenario.id);
            } catch (e) {
                toast(e.message);
                btn.disabled = false;
            }
        },

        /** The challenge's name for lists of Rundenspiele (client/mp/async.js). */
        label: c => '🎯 ' + T('Challenge „%s“', c.scenario.name),
    };

    const style = document.createElement('style');
    style.textContent = `
        .sc-code { display:flex; gap:8px; margin:8px 0 4px; }
        .sc-code input { flex:1; font:inherit; text-transform:uppercase; letter-spacing:.08em; }
        .sc-code .btn { flex:0 0 auto; width:auto; margin:0; }
        .sc-list { list-style:none; padding:0; margin:0; }
        .sc-list li { padding:6px 0; border-bottom:1px solid rgba(127,127,127,.2); display:flex; flex-direction:column; gap:2px; }
        .sc-li-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
        .sc-fav { font-size:18px; line-height:1; color:#c9a227; background:none; border:0; cursor:pointer; padding:2px 4px; }
        .btn.sc-fav { font-size:13px; width:auto; }
        .sc-fav.on { color:#e0b400; }
        .sc-stats span { margin-right:8px; }
        .sc-tabs { margin:10px 0 6px; }
        .sc-bar { display:flex; gap:8px; margin:0 0 8px; }
        .sc-bar[hidden] { display:none; }
        .sc-bar input { flex:1; font:inherit; min-width:0; }
        .sc-bar select { flex:0 0 auto; font:inherit; max-width:45%; }
        .sc-social { display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin:4px 0; }
        .sc-social .btn { width:auto; margin:0; }
        .sc-name { margin:0 0 2px; }
        .sc-desc { margin:6px 0; white-space:pre-wrap; }
        .sc-goal { font-weight:600; font-size:16px; margin:8px 0; }
        .sc-civ { display:inline-block; border-left:4px solid #999; padding:0 5px; margin:1px 2px 1px 0; background:rgba(127,127,127,.1); border-radius:3px; font-size:13px; }
        .sc-civ.me { font-weight:700; }
        .sc-civ.dead { opacity:.5; text-decoration:line-through; }
        .sc-owner { margin:12px 0; padding:8px 10px; border-radius:6px; background:rgba(127,127,127,.12); }
        .sc-owner .btn { width:auto; margin:4px 6px 0 0; }
        .sc-codeval { letter-spacing:.1em; }
        .sc-save label { display:block; margin:0 0 8px; font-size:14px; }
        .sc-save select, .sc-save input, .sc-save textarea { display:block; width:100%; box-sizing:border-box; font:inherit; margin-top:2px; }
        .sc-row { display:flex; gap:10px; }
        .sc-row label { flex:1; }
    `;
    document.head.appendChild(style);

    window.SCENARIO = SCENARIO;
})();
