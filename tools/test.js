#!/usr/bin/env node
// DEPARTAMENTO DE TESTING — corre la app REAL en un navegador (Edge sin pantalla)
// con Firebase falso y datos de prueba, en celular/iPad/escritorio, claro y oscuro.
// Uso:  node tools/test.js            (completo: 3 tamaños)
//       node tools/test.js --quick    (1 tamaño, para iterar)
//       node tools/test.js --size=390 --only=regress   (un tamaño y una batería)
// Sale con código 0 solo si NO hay fallas ni errores de consola. NO toca datos reales.
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), {execSync, spawn, spawnSync} = require('child_process');
const puppeteer = require('./node_modules/puppeteer-core');
const build = require('./harness/build');
const {start} = require('./harness/server');

const EDGE = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(p => p && fs.existsSync(p));

const SCENARIOS = [
  {label: 'escritorio 1280 oscuro', width: 1280, height: 800, theme: 'dark'},
  {label: 'iPad 768 claro', width: 768, height: 1024, theme: 'light'},
  {label: 'celular 390 oscuro', width: 390, height: 844, theme: 'dark', mobile: true},
];
const onlyArg = process.argv.find(a => a.startsWith('--only='));
const SCRIPTS = onlyArg ? [onlyArg.slice(7) + '.js'] : ['regress.js', 'athlete.js', 'nav.js'];
const NO_DOWNLOADS = {downloadBehavior: {policy: 'deny'}};
const quick = process.argv.includes('--quick');

(async () => {
  if (!EDGE) { console.error('No encontré Edge/Chrome. Definí BROWSER_PATH.'); process.exit(2); }
  try { execSync('node --version', {stdio: 'ignore'}); } catch (e) {}
  const b = build();
  console.log('Build de prueba OK (' + b.bytes + ' bytes)');
  const {srv, port} = await start(0);
  // Edge/Chrome se lanzan a mano (el método por pipe de puppeteer falla con Edge) y nos conectamos por puerto.
  let profile, proc, browser, dbgPort;
  const launch = async () => {
  dbgPort = 9400 + Math.floor(Math.random() * 400);
  profile = path.join(os.tmpdir(), 'gm-test-profile-' + Date.now());
  proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=' + dbgPort, '--user-data-dir=' + profile, 'about:blank'], {stdio: 'ignore'});
  const ready = async () => { for (let i = 0; i < 60; i++) { const ok = await new Promise(r => http.get('http://127.0.0.1:' + dbgPort + '/json/version', x => { x.resume(); r(x.statusCode === 200); }).on('error', () => r(false))); if (ok) return true; await new Promise(r => setTimeout(r, 500)); } return false; };
  if (!(await ready())) {
    // a veces Edge no levanta al primer intento: uno más, con otro puerto y otro perfil
    try { proc.kill(); } catch (e) {}
    dbgPort = 9400 + Math.floor(Math.random() * 400);
    profile = path.join(os.tmpdir(), 'gm-test-profile-' + Date.now());
    proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=' + dbgPort, '--user-data-dir=' + profile, 'about:blank'], {stdio: 'ignore'});
    if (!(await ready())) { console.error('El navegador de prueba no arrancó.'); proc.kill(); process.exit(2); }
  }
  // protocolTimeout mayor que el timeout de 7 min de waitForFunction: si no, una prueba de más de 3 min cae con "Runtime.callFunctionOn timed out"
  browser = await puppeteer.connect({browserURL: 'http://127.0.0.1:' + dbgPort, defaultViewport: null, protocolTimeout: 480000});
  };
  await launch();
  const killBrowser = () => {
    // Edge deja procesos hijos sueltos: se cierran TODOS los que usan el perfil temporal de esta corrida.
    try {
      if (process.platform === 'win32') spawnSync('powershell', ['-NoProfile', '-File', path.join(__dirname, 'kill-profile.ps1'), path.basename(profile)], {stdio: 'ignore'});
      else proc.kill('SIGKILL');
    } catch (e) { try { proc.kill(); } catch (e2) {} }
    try { fs.rmSync(profile, {recursive: true, force: true}); } catch (e) {}
  };
  const seed = fs.readFileSync(path.join(__dirname, 'harness', 'seed_full.js'), 'utf8');
  const report = [];
  let failed = false;
  // --size=390 (o 768 / 1280): un solo tamaño, para reproducir una falla de ese tamaño
  const sizeArg = (process.argv.find(a => a.startsWith('--size=')) || '').slice(7);
  const scenarios = sizeArg ? SCENARIOS.filter(s => String(s.width) === sizeArg) : (quick ? SCENARIOS.slice(0, 1) : SCENARIOS);
  for (const sc of scenarios) {
    // Un navegador nuevo por tamaño: con muchas pruebas seguidas Edge se cerraba solo antes de la última.
    if (sc !== SCENARIOS[0]) { try { await browser.disconnect(); } catch (e) {} killBrowser(); await launch(); }
    for (const script of SCRIPTS) {
      const code = fs.readFileSync(path.join(__dirname, 'harness', script), 'utf8');
      const key = '__' + script.replace('.js', '');
      // Edge a veces se cierra solo después de varias pruebas: se lo vuelve a abrir y se sigue.
      let ctx, page;
      // sin esto, la prueba de "Descargar copia de todo" dejaba un .json vacío en Descargas en cada corrida
      try { ctx = await browser.createBrowserContext(NO_DOWNLOADS); page = await ctx.newPage(); }
      catch (e) { console.log('    (el navegador de prueba se cerró solo; lo vuelvo a abrir)'); killBrowser(); await launch(); ctx = await browser.createBrowserContext(NO_DOWNLOADS); page = await ctx.newPage(); }
      await page.setViewport({width: sc.width, height: sc.height, isMobile: !!sc.mobile, hasTouch: !!sc.mobile, deviceScaleFactor: 1});
      const consoleErrs = [];
      // con la ubicación del error (función y línea), para encontrarlo rápido
      page.on('pageerror', e => consoleErrs.push('pageerror: ' + e.message + String(e.stack||'').split(/\r?\n/).slice(1,3).map(x=>' | '+x.trim()).join('')));
      page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|manifest|serviceworker|sw\.js/i.test(m.text())) consoleErrs.push('console: ' + m.text().slice(0, 200)); });
      const t0 = Date.now();
      let res = null, err = null;
      try {
        await page.evaluateOnNewDocument(t => { try { localStorage.setItem('gm-theme', t); } catch (e) {} }, sc.theme);
        await page.goto(`http://localhost:${port}/`, {waitUntil: 'load'});
        await page.evaluate(seed);                       // deja los datos de prueba en el Firestore falso
        const user = script === 'athlete.js' ? 'u1' : 'admin1';
        if (user !== 'admin1') await page.evaluate(u => localStorage.setItem('__testUser', JSON.stringify({uid: u, email: u + '@test.com'})), user);
        await page.reload({waitUntil: 'load'});
        await new Promise(r => setTimeout(r, 2500));
        // Si el script de prueba se corta por un error, se informa enseguida (no se espera al timeout).
        await page.evaluate((k, c) => {
          window[k] = null;
          const cut = e => { window[k] = {fails: ['el script de prueba se cortó: ' + ((e && e.message) || e)], errs: []}; };
          try { Promise.resolve((0, eval)(c)).catch(cut); } catch (e) { cut(e); }
        }, key, code).catch(e => { err = e.message; });
        await page.waitForFunction(k => window[k], {timeout: 420000, polling: 500}, key);
        res = await page.evaluate(k => window[k], key);
      } catch (e) {
        err = e.message;
        // si se colgó, en qué paso quedó
        try { const last = await page.evaluate(() => window.__lastOk); if (last) err += ' — última prueba que corrió: ' + last; } catch (e2) {}
      }
      // si Edge se cerró solo, se informa como falla de esta batería en vez de cortar todo el testing sin decir dónde
      try { await ctx.close(); } catch (e) { err = (err ? err + ' | ' : '') + 'el navegador de prueba se cerró: ' + e.message; }
      const fails = (res && res.fails) || [];
      const errs = [...((res && res.errs) || []), ...consoleErrs];
      const ok = !err && res && !fails.length && !errs.length;
      if (!ok) failed = true;
      report.push({sc: sc.label, script, ok});
      console.log(`${ok ? '✓' : '✗'} ${script.padEnd(12)} ${sc.label.padEnd(26)} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      if (err) console.log('    error del runner:', err);
      fails.forEach(f => console.log('    FALLA:', f));
      errs.forEach(e => console.log('    ERROR:', e));
    }
  }
  try { await browser.disconnect(); } catch (e) {} killBrowser(); srv.close();
  console.log(failed ? '\nTESTING: HAY FALLAS — no se puede publicar.' : '\nTESTING: todo en verde.');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
