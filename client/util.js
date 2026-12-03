/**
 * Helpers every client page shares (window.MPUtil). Loaded first: by inject.js on the game page,
 * by account.html and admin.html on theirs – the scripts after it keep a short local name
 * (const esc = MPUtil.esc) instead of a copy of their own.
 */
(function () {
    'use strict';

    /** Escape text for use inside HTML – element text and attributes in either quote. */
    const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    /**
     * A JSON request to the server: the answer's data, or an Error with the server's message in
     * the player's language (client/i18n.js), with the server's code and args (CQ-32) – `error` is the
 * German text when there is none.
     */
    async function api(url, { method = 'GET', body, error = 'Fehler' } = {}) {
        const opts = { method, cache: 'no-cache', credentials: 'include' };
        if (body !== undefined) Object.assign(opts, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const res = await fetch(url, opts);
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.error) throw Object.assign(new Error(data.error ? HC_I18N.tr(data) : HC_I18N.t(error)), { code: data.code, args: data.args });
        return data;
    }

    /**
     * A login step waiting for an e-mailed code (the activation, a password reset, the second
     * factor): phones often reload a tab left for the mail app, so the login page (client/app.js)
     * keeps the step here and opens it again – the game page (client/mp/ui.js) its login dialog.
     * sessionStorage: this tab only; kept as long as the code is valid (an hour at most).
     */
    const AUTH_PENDING_KEY = 'hochciv_auth_pending';
    const AUTH_PENDING_MS = { activate: 60 * 60 * 1000, reset: 60 * 60 * 1000, mfa: 10 * 60 * 1000 };
    const authPending = {
        save(step, value) {
            try { sessionStorage.setItem(AUTH_PENDING_KEY, JSON.stringify({ step, value, at: Date.now() })); } catch (_) { /* storage off: no resume */ }
        },
        /** { step, value } while it lasts, else null. */
        load() {
            let p = null;
            try { p = JSON.parse(sessionStorage.getItem(AUTH_PENDING_KEY)); } catch (_) { /* none or broken */ }
            if (p && typeof p.value === 'string' && Date.now() - p.at < (AUTH_PENDING_MS[p.step] || 0)) return { step: p.step, value: p.value };
            if (p) authPending.clear();
            return null;
        },
        clear() {
            try { sessionStorage.removeItem(AUTH_PENDING_KEY); } catch (_) { /* storage off */ }
        },
    };

    window.MPUtil = { esc, api, authPending };
})();
