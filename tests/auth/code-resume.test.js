/**
 * A login step waiting for an e-mailed code survives a reload of the tab (reported: a phone
 * reloads the game when the player comes back from the mail app, and the code field was gone).
 * client/util.js (MPUtil.authPending), client/app.js, client/mp/ui.js, routes/auth.js (login of an
 * account not activated yet). Against the local docker setup:
 *
 *   docker compose -f docker-compose.local.yml up -d --build
 *   npm i --no-save playwright-core
 *   node tests/auth/code-resume.test.js [http://localhost:3000]
 *
 *   1. Registering, reloading: the activation form again, with the username; the code activates.
 *   2. A password reset, reloading: the form for code and new password again; the code works.
 *   3. In the game's login dialog: registering, reloading the game – the dialog opens again on
 *      the activation form.
 *   4. Logging in to an account not activated yet: the right password opens its activation form
 *      (the valid code is sent again, not replaced); a wrong one says nothing about the account.
 *   5. A step older than its code is forgotten.
 *
 * Uses an installed Chrome or Edge (no browser download); set HOCHCIV_BROWSER to its path if
 * it is not found.
 */
const fs = require('fs');
const { execFileSync } = require('child_process');

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const BROWSER = process.env.HOCHCIV_BROWSER || [
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(p => fs.existsSync(p));
let failed = 0;
const ok = (cond, name, info) => {
    console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${info ? '  (' + info + ')' : ''}`);
    if (!cond) failed++;
};
const sql = q => execFileSync('docker', ['exec', 'hochciv-db', 'psql', '-U', 'hochciv', '-d', 'hochciv', '-tAc', q]).toString().trim();
const q = s => `'${String(s).replace(/'/g, "''")}'`;
const codeOf = (user, field) => sql(`SELECT "${field}" FROM users WHERE username = ${q(user)}`);

const TAG = Date.now().toString(36).slice(-6);
const NAMES = ['cra', 'crb', 'crc', 'crd'].map(n => `${n}_${TAG}`);
const PW = 'test-password-123';
const mail = name => `${name}@example.invalid`;

(async () => {
    const { chromium } = require('playwright-core');
    const browser = await chromium.launch({ executablePath: BROWSER });
    const errors = [];
    const newPage = async name => {
        const ctx = await browser.newContext({ locale: 'de-DE' });
        const page = await ctx.newPage();
        page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
        page.on('dialog', d => d.accept());
        return page;
    };
    const active = (where, id) => where.waitForSelector(`#${id}.active`, { timeout: 8000 }).then(() => true, () => false);
    const register = async (where, name) => {
        await where.click('.tab-btn[data-target="form-register"]');
        await where.fill('#reg-username', name);
        await where.fill('#reg-email', mail(name));
        await where.fill('#reg-password', PW);
        await where.click('#form-register button[type="submit"]');
    };
    const LOGIN = '/client/index.html?modal=true';

    try {
        // 1. Registering, then the tab reloads
        {
            const p = await newPage('register');
            await p.goto(BASE + LOGIN);
            await register(p, NAMES[0]);
            ok(await active(p, 'form-activate'), 'register: the activation form');
            await p.reload();
            ok(await active(p, 'form-activate'), 'register, reload: the activation form again');
            ok(await p.inputValue('#act-username') === NAMES[0], 'register, reload: with the username');
            await p.fill('#act-code', codeOf(NAMES[0], 'activationCode'));
            await p.click('#form-activate button[type="submit"]');
            ok(await active(p, 'view-dashboard'), 'register, reload: the code activates and logs in');
            ok(await p.evaluate(() => sessionStorage.getItem('hochciv_auth_pending')) === null, 'register: the step is forgotten after it');
            await p.context().close();
        }

        // 2. A password reset, then the tab reloads
        {
            const p = await newPage('reset');
            await p.goto(BASE + LOGIN);
            await p.click('#link-forgot-password');
            await p.fill('#reset-email', mail(NAMES[0]));
            await p.click('#form-reset-request button[type="submit"]');
            ok(await active(p, 'form-reset-confirm'), 'reset: the form for the code');
            await p.reload();
            ok(await active(p, 'form-reset-confirm'), 'reset, reload: the form for the code again');
            ok(await p.inputValue('#reset-conf-email') === mail(NAMES[0]), 'reset, reload: with the e-mail address');
            await p.fill('#reset-conf-code', codeOf(NAMES[0], 'resetCode'));
            await p.fill('#reset-conf-pw', PW + 'x');
            await p.click('#form-reset-confirm button[type="submit"]');
            ok(await active(p, 'form-login'), 'reset, reload: the code sets the new password');
            ok(codeOf(NAMES[0], 'resetCode') === '', 'reset: the code is used up');
            await p.reload();
            ok(await active(p, 'form-login'), 'reset: done, a reload shows the login');
            await p.context().close();
        }

        // 3. In the game's login dialog
        {
            const p = await newPage('game');
            await p.goto(BASE + '/');
            await p.waitForFunction(() => typeof MP !== 'undefined' && typeof MP.showAuthModal === 'function');
            await p.evaluate(() => MP.showAuthModal());
            const frameOf = async () => {
                const el = await p.waitForSelector('#mp-auth-frame', { timeout: 8000 });
                const f = await el.contentFrame();
                await f.waitForFunction(() => document.readyState === 'complete');
                return f;
            };
            let f = await frameOf();
            await register(f, NAMES[1]);
            ok(await active(f, 'form-activate'), 'game: the activation form in the dialog');
            await p.reload();
            await p.waitForFunction(() => typeof MP !== 'undefined');
            f = await frameOf().catch(() => null);
            ok(!!f, 'game, reload: the login dialog opens again');
            ok(!!f && await active(f, 'form-activate'), 'game, reload: on the activation form');
            ok(!!f && await f.inputValue('#act-username') === NAMES[1], 'game, reload: with the username');
            // a guest without a pending step gets no dialog
            await p.evaluate(() => sessionStorage.clear());
            await p.reload();
            await p.waitForFunction(() => typeof MP !== 'undefined' && MP.fetchUser);
            await p.waitForTimeout(1500);
            ok(!(await p.$('#mp-auth-frame')), 'game: no step, no dialog');
            await p.context().close();
        }

        // 4. Logging in to an account not activated yet
        {
            const p = await newPage('login');
            await p.goto(BASE + LOGIN);
            await register(p, NAMES[2]);
            ok(await active(p, 'form-activate'), 'login: registered');
            const first = codeOf(NAMES[2], 'activationCode');
            await p.evaluate(() => sessionStorage.clear());
            await p.reload();
            ok(await active(p, 'form-login'), 'login: the step forgotten, the login form');
            await p.fill('#login-username', NAMES[2]);
            await p.fill('#login-password', 'wrong-password-1');
            await p.click('#form-login button[type="submit"]');
            ok(await p.waitForSelector('#login-error', { state: 'visible', timeout: 8000 }).then(() => true, () => false)
                && await active(p, 'form-login'), 'login, wrong password: an error, no activation form');
            await p.fill('#login-password', PW);
            await p.click('#form-login button[type="submit"]');
            ok(await active(p, 'form-activate'), 'login, right password: the activation form');
            ok(await p.inputValue('#act-username') === NAMES[2], 'login: with the username');
            ok(codeOf(NAMES[2], 'activationCode') === first, 'login: the valid code is sent again, not replaced');
            await p.reload();
            ok(await active(p, 'form-activate'), 'login, reload: the activation form again');
            await p.fill('#act-code', first);
            await p.click('#form-activate button[type="submit"]');
            ok(await active(p, 'view-dashboard'), 'login: the code from the first mail activates');
            await p.context().close();
        }

        // API: the answers of a login to an account not activated yet
        {
            const post = (path, body) => fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
                .then(async r => ({ status: r.status, body: await r.json().catch(() => ({})) }));
            await post('/api/auth/register', { username: NAMES[3], email: mail(NAMES[3]), password: PW });
            const wrong = await post('/api/auth/login', { username: NAMES[3], password: 'wrong-password-1' });
            ok(wrong.status === 401 && !wrong.body.activate, 'api: wrong password – no username, no code', JSON.stringify(wrong.body));
            const right = await post('/api/auth/login', { username: NAMES[3], password: PW });
            ok(right.status === 403 && right.body.activate === NAMES[3] && right.body.code === 'activation_code_sent',
                'api: right password – the username to activate, the code sent', JSON.stringify(right.body));
            sql(`UPDATE users SET "activationCodeExpiresAt" = now() - interval '1 minute' WHERE username = ${q(NAMES[3])}`);
            const old = codeOf(NAMES[3], 'activationCode');
            await post('/api/auth/login', { username: NAMES[3], password: PW });
            ok(codeOf(NAMES[3], 'activationCode') !== old, 'api: an expired code is replaced by a new one');
            await post('/api/auth/login', { username: NAMES[3], password: PW });   // 3rd code this hour (register sent none through the limit)
            const limited = await post('/api/auth/login', { username: NAMES[3], password: PW });
            ok(limited.status === 403 && limited.body.code === 'account_not_activated' && limited.body.activate === NAMES[3],
                'api: past the limit – no mail, still the form', JSON.stringify(limited.body));
        }

        // 5. An expired step is forgotten
        {
            const p = await newPage('expired');
            await p.goto(BASE + LOGIN);
            await p.evaluate(() => sessionStorage.setItem('hochciv_auth_pending',
                JSON.stringify({ step: 'activate', value: 'someone', at: Date.now() - 61 * 60 * 1000 })));
            await p.reload();
            ok(await active(p, 'form-login'), 'expired: the login form');
            ok(await p.evaluate(() => sessionStorage.getItem('hochciv_auth_pending')) === null, 'expired: the step is removed');
            await p.context().close();
        }

        ok(errors.length === 0, 'no page errors', errors.join(' | '));
    } catch (e) {
        ok(false, 'test run', e.stack);
    } finally {
        await browser.close();
        sql(`DELETE FROM users WHERE username IN (${NAMES.map(q).join(',')})`);
    }
    console.log(failed ? `\n${failed} FAILED` : '\nall passed');
    process.exit(failed ? 1 : 0);
})();
