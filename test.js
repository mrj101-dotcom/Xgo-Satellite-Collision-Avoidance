// Xgo Satellite Collision Avoidance v1000.0 tests — jsdom, no network
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log('FAIL:', name); } }

// --- static / honesty / offline checks ---
ok('copyright footer', html.includes('© 2026 Joel Garland / Xgo'));
ok('v1000.0 shown', html.includes('v1000.0'));
ok('A$20/month shown', html.includes('A$20/month'));
ok('no fetch', !/fetch\s*\(/.test(html));
ok('no XHR', !html.includes('XMLHttpRequest'));
ok('no WebSocket', !html.includes('WebSocket'));
ok('no external http src/href (except Stripe/PayPal subscription)', !/(src|href)\s*=\s*"https?:/.test(html.split('https://buy.stripe.com/').join('')));
ok('no external scripts', !/<script[^>]+src=/.test(html));
ok('no external stylesheets', !/<link(?![^>]*rel="(?:icon|apple-touch-icon)")[^>]+href=/.test(html));
ok('no css imports', !/@import/.test(html));
ok('simulation only stated', /simulation only/i.test(html));
ok('no real tracking stated', /no real (satellite )?tracking/i.test(html));
ok('no TLE stated', /no TLE/i.test(html));
ok('no flight control stated', /no flight control/i.test(html));
ok('left rail CSS', html.includes('nav.rail') && html.includes('overflow-y:auto') && html.includes('padding-left:68px'));
ok('phone media query', html.includes('@media(max-width:640px)'));
ok('canvas orbit map', html.includes('<canvas id="orbit"'));
ok('export JSON present', html.includes('Export / import JSON'));
ok('manoeuvre planner present', html.includes('Manoeuvre planner'));
ok('conjunction warnings present', html.includes('Conjunction warnings'));
ok('delta-v explained', html.includes('Delta-v'));
ok('rocket equation labelled', html.includes('rocket eq'));
ok('all rights reserved', html.includes('All rights reserved'));

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { if (!/canvas|Not implemented|window\.print|scrollIntoView/i.test(e.message)) errors.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://localhost/', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window, d = w.document;
const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
const input = el => el.dispatchEvent(new w.Event('input', { bubbles: true }));
const change = el => el.dispatchEvent(new w.Event('change', { bubbles: true }));
const $ = id => d.getElementById(id);
const X = w.XgoSat;

ok('no JS errors on load', errors.length === 0);
if (errors.length) console.log(errors);
ok('API exposed', !!X && typeof X.computeConjunctions === 'function');

// --- pure logic ---
ok('seed has 14 objects', X.seedObjects().length === 14);
ok('seed has 3 own satellites', X.seedObjects().filter(o => o.type === 'own').length === 3);
ok('seed has debris', X.seedObjects().some(o => o.type === 'debris'));
ok('period grows with altitude', X.periodMin(1200) > X.periodMin(400));
ok('period LEO plausible', X.periodMin(550) > 90 && X.periodMin(550) < 105);
ok('level critical', X.levelFor(5) === 'CRITICAL');
ok('level high', X.levelFor(20) === 'HIGH');
ok('level watch', X.levelFor(60) === 'WATCH');
const sat = { mass: 260, isp: 220, fuel: 18, alt: 550, angle: 0, dir: 1 };
ok('fuel cost zero dv', X.fuelCostKg(sat, 0) === 0);
ok('fuel cost positive', X.fuelCostKg(sat, 5) > 0);
ok('fuel cost grows with dv', X.fuelCostKg(sat, 10) > X.fuelCostKg(sat, 5));
ok('fuel cost plausible 5m/s', X.fuelCostKg(sat, 5) > 0.4 && X.fuelCostKg(sat, 5) < 0.9);
ok('prograde raises orbit', X.manoeuvreEffect('prograde', 5).altChange > 0);
ok('retrograde lowers orbit', X.manoeuvreEffect('retrograde', 5).altChange < 0);
ok('radial no alt change', X.manoeuvreEffect('radial', 5).altChange === 0);
ok('phase shifts opposite', X.manoeuvreEffect('prograde', 5).phaseChange > 0 && X.manoeuvreEffect('retrograde', 5).phaseChange < 0);
const twin = { alt: 550, angle: 10, dir: 1 };
ok('identical position dist 0', X.distAt(twin, { ...twin }, 0) < 0.001);
ok('projected identical 0', X.projected(twin, { ...twin }, 120).dist < 0.001);
const conj = X.computeConjunctions(X.seedObjects(), 75);
ok('seed conjunctions found', conj.length >= 2);
ok('conjunctions sorted by miss', conj.every((c, i) => i === 0 || conj[i - 1].miss <= c.miss));
ok('conjunction has TCA in horizon', conj.every(c => c.tca >= 0 && c.tca <= 120));
ok('tighter threshold fewer warnings', X.computeConjunctions(X.seedObjects(), 10).length <= conj.length);
ok('export data shape', (() => { const e = X.exportData(); return e.version === '1000.0' && Array.isArray(e.objects) && Array.isArray(e.warnings) && /Simulation only/.test(e.notice); })());

// --- rail / pages ---
const railBtns = d.querySelectorAll('nav.rail button');
ok('8 rail buttons', railBtns.length === 8);
ok('rail labels order', [...railBtns].map(b => b.textContent.replace(/^[^A-Za-z]+/, '').trim()).join(',') === 'Orbit,Alerts,Move,Objects,Log,Export,Set,Help');
ok('orbit visible first', $('page-orbit').classList.contains('on'));
['alerts', 'manoeuvre', 'objects', 'timeline', 'export', 'settings', 'help', 'orbit'].forEach(p => {
  click(d.querySelector(`nav.rail button[data-page="${p}"]`));
  ok('page ' + p + ' opens', $('page-' + p).classList.contains('on'));
  ok('page ' + p + ' single active rail', d.querySelectorAll('nav.rail button.on').length === 1);
});

// --- initial stats / selection ---
ok('stat objects 14', $('statObjects').textContent === '14');
ok('stat warnings >=2', parseInt($('statWarnings').textContent, 10) >= 2);
ok('stat time T+0', $('statTime').textContent === 'T+0m');
ok('selected XGO-1 first', $('selectedOut').textContent.includes('XGO-1'));
ok('pos grid 14 buttons', d.querySelectorAll('#posGrid button').length === 14);
ok('orbit summary text', $('orbitSummary').textContent.includes('14 simulated objects'));
click([...d.querySelectorAll('#posGrid button')].find(b => b.textContent.includes('XGO-2')));
ok('select XGO-2 from grid', $('selectedOut').textContent.includes('XGO-2'));
ok('selected shows fuel', $('selectedOut').textContent.includes('Fuel remaining'));
ok('selected shows nearest pass', $('selectedOut').textContent.includes('Nearest projected pass'));

// --- time stepping / play ---
click($('step1')); ok('step +1', X.getState().simMinutes === 1 && $('statTime').textContent === 'T+1m');
click($('step10')); ok('step +10', X.getState().simMinutes === 11);
click($('step60')); ok('step +60', X.getState().simMinutes === 71);
ok('angles stay normalised', X.getState().objects.every(o => o.angle >= 0 && o.angle < 360));
click($('resetTime')); ok('reset time', X.getState().simMinutes === 0 && X.getState().objects.length === 14);
click($('playBtn')); ok('play toggles to pause', $('playBtn').textContent.includes('Pause'));
click($('playBtn')); ok('pause toggles back', $('playBtn').textContent.includes('Play'));
ok('orbit msg after pause', $('orbitMsg').textContent.includes('Paused'));

// --- alerts ---
click($('alertsBtn')); ok('alerts button navigates', $('page-alerts').classList.contains('on'));
ok('alert items rendered', d.querySelectorAll('#alertList .item').length >= 2);
ok('alert shows miss distance', $('alertList').textContent.includes('miss distance'));
ok('alert shows TCA', $('alertList').textContent.includes('TCA'));
click(d.querySelector('[data-filter="own"]'));
ok('own filter keeps fleet warnings', $('alertList').textContent.includes('XGO'));
click(d.querySelector('[data-filter="critical"]'));
ok('critical filter renders', d.querySelectorAll('#alertList .item').length >= 1);
click(d.querySelector('[data-filter="all"]'));
click($('rescan')); ok('rescan message', $('alertMsg').textContent.includes('Rescanned'));
const planBtn = d.querySelector('[data-plan]');
ok('plan move button exists', !!planBtn);
click(planBtn); ok('plan move opens manoeuvre', $('page-manoeuvre').classList.contains('on'));
click(d.querySelector('nav.rail button[data-page="alerts"]'));
const watchBtn = d.querySelector('[data-watch]');
click(watchBtn); ok('watch opens orbit', $('page-orbit').classList.contains('on'));

// --- manoeuvre planner ---
click($('planForSelected')); ok('plan for selected or guidance', $('page-manoeuvre').classList.contains('on'));
ok('3 fleet options', $('mvSat').options.length === 3);
$('mvSat').value = 'xgo1'; change($('mvSat'));
ok('estimate shows fuel cost', $('mvOut').textContent.includes('Fuel cost'));
ok('estimate shows miss before/after', $('mvOut').textContent.includes('Nearest pass before') && $('mvOut').textContent.includes('Nearest pass after'));
$('mvDvRange').value = '8'; input($('mvDvRange'));
ok('range syncs exact dv', $('mvDv').value === '8');
$('mvDv').value = '3'; input($('mvDv'));
ok('exact dv syncs range', $('mvDvRange').value === '3');
$('mvDir').value = 'retrograde'; change($('mvDir'));
ok('retrograde estimate', $('mvOut').textContent.includes('retrograde'));
$('mvDir').value = 'prograde'; change($('mvDir'));
click($('suggestMv'));
ok('suggest gives guidance', $('mvMsg').textContent.length > 10);
const fuelBefore = X.getState().objects.find(o => o.id === 'xgo1').fuel;
const altBefore = X.getState().objects.find(o => o.id === 'xgo1').alt;
click($('applyMv'));
ok('apply manoeuvre message', $('mvMsg').textContent.includes('Manoeuvre applied'));
ok('fuel deducted', X.getState().objects.find(o => o.id === 'xgo1').fuel < fuelBefore);
ok('manoeuvre recorded', X.getState().manoeuvres.length === 1);
ok('timeline logged manoeuvre', X.getState().timeline.some(e => e.text.includes('Manoeuvre:')));
click($('undoMv'));
ok('undo restores fuel', Math.abs(X.getState().objects.find(o => o.id === 'xgo1').fuel - fuelBefore) < 1e-9);
ok('undo restores altitude', X.getState().objects.find(o => o.id === 'xgo1').alt === altBefore);
ok('undo clears record', X.getState().manoeuvres.length === 0);
click($('undoMv')); ok('second undo guidance', $('mvMsg').textContent.includes('Nothing to undo'));
// insufficient fuel disables apply
X.getState().objects.find(o => o.id === 'xgo1').fuel = 0.001;
$('mvDv').value = '20'; input($('mvDv'));
ok('insufficient fuel disables apply', $('applyMv').disabled === true);
ok('insufficient fuel verdict', $('mvVerdict').textContent.includes('Not enough fuel'));
X.getState().objects.find(o => o.id === 'xgo1').fuel = 18;
$('mvDv').value = '5'; input($('mvDv'));
ok('apply re-enabled with fuel', $('applyMv').disabled === false);

// --- objects ---
click(d.querySelector('nav.rail button[data-page="objects"]'));
ok('object list 14', d.querySelectorAll('#objectList .item').length === 14);
click(d.querySelector('[data-ofilter="debris"]'));
ok('debris filter', [...d.querySelectorAll('#objectList .item')].every(i => i.textContent.includes('debris')));
click(d.querySelector('[data-ofilter="own"]'));
ok('own filter 3', d.querySelectorAll('#objectList .item').length === 3);
click(d.querySelector('[data-ofilter="all"]'));
click($('addDebris'));
ok('add debris grows list', X.getState().objects.length === 15);
ok('add debris message', $('objMsg').textContent.includes('DEBRIS-X'));
$('newName').value = ''; click($('addObject'));
ok('empty name rejected', $('objMsg').textContent.includes('name'));
$('newName').value = 'XGO-1'; click($('addObject'));
ok('duplicate name rejected', $('objMsg').textContent.includes('already used'));
$('newName').value = 'XGO-9'; $('newAlt').value = '100'; click($('addObject'));
ok('bad altitude rejected', $('objMsg').textContent.includes('300'));
$('newAlt').value = '600'; $('newAngle').value = '400'; click($('addObject'));
ok('bad angle rejected', $('objMsg').textContent.includes('0–359'));
$('newAngle').value = '90'; $('newType').value = 'own'; click($('addObject'));
ok('valid object added', X.getState().objects.some(o => o.name === 'XGO-9' && o.type === 'own'));
ok('new fleet sat in planner', $('mvSat').options.length === 4);
const delBtn = [...d.querySelectorAll('[data-delobj]')].find(b => b.closest('.item').textContent.includes('XGO-9'));
click(delBtn);
ok('object removed', !X.getState().objects.some(o => o.name === 'XGO-9'));
click($('resetDemo'));
ok('reset demo fleet', X.getState().objects.length === 14 && X.getState().simMinutes === 0);

// --- timeline ---
click(d.querySelector('nav.rail button[data-page="timeline"]'));
ok('timeline has start event', $('timelineList').textContent.includes('Simulation started'));
$('noteText').value = ''; click($('addNote'));
ok('empty note rejected', $('tlMsg').textContent.includes('Write a note'));
$('noteText').value = 'Watching XGO-2'; click($('addNote'));
ok('note added', $('timelineList').textContent.includes('Watching XGO-2'));
click($('tlStep')); ok('timeline step +10', X.getState().simMinutes === 10);
click($('clearLog'));
ok('log cleared', $('timelineList').textContent.includes('Log cleared') && !$('timelineList').textContent.includes('Watching'));

// --- export / import ---
click(d.querySelector('nav.rail button[data-page="export"]'));
click($('genExport'));
let parsed = null; try { parsed = JSON.parse($('exportText').value); } catch (e) {}
ok('export JSON parses', !!parsed);
ok('export version', parsed && parsed.version === '1000.0');
ok('export objects', parsed && parsed.objects.length === 14);
ok('export warnings array', parsed && Array.isArray(parsed.warnings));
ok('export notice honest', parsed && /no real tracking/i.test(parsed.notice));
click($('copyExport'));
ok('copy gives feedback', $('exportMsg').textContent.length > 5);
click($('downloadExport'));
ok('download gives feedback', $('exportMsg').textContent.length > 5);
$('exportText').value = 'not json'; click($('importJson'));
ok('invalid import rejected', $('exportMsg').textContent.includes('could not be imported'));
$('exportText').value = ''; click($('importJson'));
ok('empty import guidance', $('exportMsg').textContent.includes('Paste'));
const scenario = JSON.stringify({ exportedSimMinutes: 25, thresholdKm: 100, objects: [
  { id: 'a', name: 'TEST-1', type: 'own', alt: 500, angle: 0, dir: 1, mass: 200, isp: 220, fuel: 10 },
  { id: 'b', name: 'TEST-DEB', type: 'debris', alt: 505, angle: 1, dir: 1 }
]});
$('exportText').value = scenario; click($('importJson'));
ok('valid import works', X.getState().objects.length === 2 && X.getState().simMinutes === 25);
ok('import threshold applied', X.getState().threshold === 100);
ok('import message', $('exportMsg').textContent.includes('Imported 2'));
click($('printReport'));
ok('print gives feedback', $('exportMsg').textContent.includes('print'));

// --- settings ---
click(d.querySelector('nav.rail button[data-page="settings"]'));
click(d.querySelector('[data-accent="#34d399"]'));
ok('accent changes', X.getState().settings.accent === '#34d399');
click(d.querySelector('[data-font="18px"]'));
ok('font changes', X.getState().settings.font === '18px');
$('threshold').value = '5'; click($('applyThreshold'));
ok('bad threshold rejected', $('setMsg').textContent.includes('10–300'));
$('threshold').value = '120'; click($('applyThreshold'));
ok('threshold applied', X.getState().threshold === 120);
click($('toggleLabels')); ok('labels toggle off', X.getState().settings.labels === false && $('toggleLabels').textContent.includes('off'));
click($('toggleLabels')); ok('labels toggle on', X.getState().settings.labels === true);
click($('toggleRings')); ok('rings toggle off', X.getState().settings.rings === false);
click($('toggleRings')); ok('rings toggle on', X.getState().settings.rings === true);
ok('persisted to localStorage', !!w.localStorage.getItem('xgo-satellite-collision-avoidance-v1000'));
click($('resetAll'));
ok('reset everything', X.getState().objects.length === 14 && X.getState().simMinutes === 0 && X.getState().threshold === 75);
ok('reset returns to orbit', $('page-orbit').classList.contains('on'));

// --- help ---
click(d.querySelector('nav.rail button[data-page="help"]'));
ok('help honest limits', $('page-help').textContent.includes('no TLE'));
click($('helpStart')); ok('help start navigates', $('page-orbit').classList.contains('on'));

// --- every button sweep (no dead buttons / no throws) ---
let sweepErrors = 0;
[...d.querySelectorAll('button')].forEach(b => {
  if (b.id === 'playBtn' || b.id === 'resetAll') return;
  try { click(b); } catch (e) { sweepErrors++; console.log('SWEEP FAIL', b.id || b.textContent, e.message); }
});
ok('every button clickable without throwing', sweepErrors === 0);
ok('still no JS errors after sweep', errors.length === 0);
if (errors.length) console.log(errors);

// --- 3D pop-out icon rail buttons ---
ok('3D rail marker', html.includes('3D pop-out icon rail buttons'));
ok('3D rail perspective', html.includes('perspective:520px'));
ok('3D rail preserve-3d', html.includes('transform-style:preserve-3d'));
ok('3D rail pop-in animation', html.includes('@keyframes railPopIn'));
ok('3D rail hover only on fine pointers', html.includes('@media(hover:hover) and (pointer:fine)'));
ok('3D rail press animation', html.includes('.rail button:active'));
ok('3D rail selected pop', html.includes('.rail button.on,.rail button.active'));
ok('3D rail phone tap', html.includes('touch-action:manipulation'));
ok('3D rail reduced motion', html.includes('@media(prefers-reduced-motion:reduce){.rail button'));

// --- realistic 3D orbital map ---
ok('3D map marker', html.includes('Realistic 3D orbital map'));
ok('Earth atmosphere glow', html.includes('atmosphere glow') && html.includes('atmosphere rim'));
ok('Earth continents and clouds', html.includes('REAL_EARTH_LAND') && html.includes('REAL_EARTH_CLOUDS'));
ok('Earth terminator shading', html.includes('terminator: soft night side'));
ok('starfield drawn', html.includes('drawStars'));
ok('tilted orbit planes', html.includes('orbitPlane') && html.includes('18-65 degree tilt'));
ok('depth scaling', html.includes('depth=z/r') && html.includes('behindEarth'));
ok('satellites move along orbits', html.includes('animMinutes+=') && html.includes('requestAnimationFrame(animLoop)'));
ok('pause control present', !!$('animToggle') && $('animToggle').textContent.includes('animation'));
ok('speed control present', !!$('animSpeed') && $('animSpeed').options.length === 4);
ok('reduced motion respected', html.includes("matchMedia('(prefers-reduced-motion: reduce)')") && html.includes('@media(prefers-reduced-motion:reduce){canvas#orbit'));
ok('no external images for map', !/<img[^>]+src="https?:/.test(html));
ok('map labelled stylised not to scale', html.includes('stylised, not to scale'));
const projA = X.project3D(X.seedObjects()[0], 0, 640, 640);
ok('project3D returns screen point', isFinite(projA.x) && isFinite(projA.y) && projA.scale > 0.7 && projA.scale < 1.2);
ok('project3D depth in range', projA.depth >= -1 && projA.depth <= 1);
const projLater = X.project3D(X.seedObjects()[0], 20, 640, 640);
ok('satellite moves with visual time', Math.hypot(projLater.x - projA.x, projLater.y - projA.y) > 5);
ok('higher orbit larger radius', X.orbitRadiusPx(1600, 118, 306) > X.orbitRadiusPx(400, 118, 306));
ok('orbit planes differ per object', X.orbitPlane(X.seedObjects()[0]).inc !== X.orbitPlane(X.seedObjects()[1]).inc);
X.setAnimPaused(true);
ok('animation pauses', X.getAnimState().paused === true && $('animToggle').textContent.includes('Resume'));
X.setAnimPaused(false);
ok('animation resumes', X.getAnimState().paused === false && $('animToggle').textContent.includes('Pause'));
ok('speed setter accepts 2x', X.setAnimSpeed(2) === 2 && X.getAnimState().speed === 2);
ok('speed setter rejects junk', X.setAnimSpeed(99) === 2);
$('animSpeed').value = '4'; change($('animSpeed'));
ok('speed select wires through', X.getAnimState().speed === 4 && $('orbitMsg').textContent.includes('4×'));
click($('animToggle'));
ok('pause button toggles', X.getAnimState().paused === true);
click($('animToggle'));
ok('resume button toggles', X.getAnimState().paused === false);
X.setAnimPaused(true); // leave paused so jsdom timers stay quiet


// --- zoom / pan / track-follow ---
ok('zoom buttons present', !!$('zoomIn') && !!$('zoomOut') && !!$('zoomReset') && !!$('zoomLevel'));
ok('track buttons present', !!$('trackBtn') && !!$('stopTrackBtn') && !!$('trackReadout'));
ok('pinch/wheel/drag hint', html.includes('Pinch or scroll to zoom') && html.includes('drag to pan'));
ok('wheel zoom wired', html.includes("addEventListener('wheel'") && html.includes('preventDefault'));
ok('pinch zoom wired', html.includes('pinchDist') && html.includes('pointermove'));
ok('drag pan wired', html.includes('targetPanX+=dx'));
ok('touch-action none for gestures', html.includes('touch-action:none'));
ok('zoom clamps high', X.setZoom(99) === 5 && X.getViewState().targetZoom === 5);
ok('zoom clamps low', X.setZoom(0.01) === 0.6);
X.resetView();
ok('reset view 100%', X.getViewState().targetZoom === 1 && X.getViewState().targetPanX === 0);
click($('zoomIn'));
ok('zoom in button', X.getViewState().targetZoom > 1 && $('zoomLevel').textContent.includes('%'));
click($('zoomOut')); click($('zoomOut'));
ok('zoom out button', X.getViewState().targetZoom < 1.35);
click($('zoomReset'));
ok('zoom reset button', X.getViewState().targetZoom === 1);
ok('sim speed LEO plausible', X.simSpeedKmS({alt:550}) > 7.3 && X.simSpeedKmS({alt:550}) < 7.9);
const trackedObj = X.startTracking(X.getState().objects[0].id);
ok('start tracking', !!trackedObj && X.getTrackingState().trackingId === trackedObj.id);
ok('tracking zooms in', X.getViewState().targetZoom >= 2.2);
ok('stop button shown while tracking', $('stopTrackBtn').hidden === false);
X.draw();
ok('track readout simulated', $('trackReadout').textContent.includes('TRACKING') && $('trackReadout').textContent.includes('simulated') && $('trackReadout').textContent.includes('km/s'));
ok('trail path code', html.includes('tracked trail path') && html.includes('trail.push'));
click($('stopTrackBtn'));
ok('stop tracking button', X.getTrackingState().trackingId === null && $('stopTrackBtn').hidden === true);
click($('trackBtn'));
ok('track selected button', X.getTrackingState().trackingId === X.getState().selectedId);
X.stopTracking();
ok('honest simulated tracking', html.includes('simulated tracking only, not real'));

// --- zoom gestures: real wheel / pinch / drag / tap events ---
X.stopTracking(); X.resetView();
const orbitEl = $('orbit');
const ptr = (type, id, x, y) => { const e = new w.Event(type, { bubbles: true, cancelable: true }); e.pointerId = id; e.clientX = x; e.clientY = y; orbitEl.dispatchEvent(e); };
const wheelEv = (dy, mode) => { const e = new w.Event('wheel', { bubbles: true, cancelable: true }); e.deltaY = dy; e.deltaMode = mode || 0; e.clientX = 320; e.clientY = 320; orbitEl.dispatchEvent(e); };
const clickAt = (x, y) => orbitEl.dispatchEvent(new w.MouseEvent('click', { bubbles: true, clientX: x, clientY: y }));
wheelEv(-240);
ok('wheel event zooms in', X.getViewState().targetZoom > 1.3);
ok('zoom smooths toward target, not instant', X.getViewState().zoom < X.getViewState().targetZoom);
wheelEv(240);
ok('wheel event zooms back out', Math.abs(X.getViewState().targetZoom - 1) < 0.01);
wheelEv(-3, 1);
ok('wheel line-mode delta handled', X.getViewState().targetZoom > 1.05);
X.resetView();
ptr('pointerdown', 1, 300, 320); ptr('pointerdown', 2, 340, 320); ptr('pointermove', 2, 380, 320);
ok('pinch event zooms in', X.getViewState().targetZoom > 1.8);
ptr('pointerup', 2, 380, 320);
const panBeforePinchDrag = X.getViewState().targetPanX;
ptr('pointermove', 1, 310, 320);
ok('pinch-to-drag has no pan jump', Math.abs(X.getViewState().targetPanX - panBeforePinchDrag) < 40);
ptr('pointerup', 1, 310, 320);
const selAfterPinch = X.getState().selectedId;
clickAt(310, 320);
ok('click after pinch does not select', X.getState().selectedId === selAfterPinch);
X.stopTracking(); X.resetView();
const selBeforeDrag = X.getState().selectedId;
ptr('pointerdown', 1, 200, 200); ptr('pointermove', 1, 260, 240); ptr('pointerup', 1, 260, 240);
ok('drag event pans the map', X.getViewState().targetPanX > 30 && X.getViewState().targetPanY > 20);
clickAt(260, 240);
ok('click after drag does not select (drag, not tap)', X.getState().selectedId === selBeforeDrag);
X.resetView();
ptr('pointerdown', 1, 0, 0); ptr('pointermove', 1, 5000, 0); ptr('pointerup', 1, 5000, 0);
ok('pan is clamped', X.getViewState().targetPanX <= 0.75 * 640 * X.getViewState().targetZoom + 0.001);
clickAt(5000, 0); // consume the suppressed post-drag click
X.stopTracking(); X.resetView();
const vmNow = X.getAnimState().visualMinutes;
let tapObj = null, tapPt = null, bestGap = -1;
X.getState().objects.forEach(o => {
  const p = X.project3D(o, vmNow, 640, 640); if (p.behindEarth) return;
  let gap = 1e9;
  X.getState().objects.forEach(q => { if (q !== o) { const r = X.project3D(q, vmNow, 640, 640); if (!r.behindEarth) gap = Math.min(gap, Math.hypot(p.x - r.x, p.y - r.y)); } });
  if (gap > bestGap && o.id !== X.getState().selectedId) { bestGap = gap; tapObj = o; tapPt = p; }
});
ok('tap target found on map', !!tapObj && bestGap > 20);
ptr('pointerdown', 1, tapPt.x, tapPt.y); ptr('pointermove', 1, tapPt.x + 3, tapPt.y + 2); ptr('pointerup', 1, tapPt.x + 3, tapPt.y + 2);
clickAt(tapPt.x + 3, tapPt.y + 2);
ok('tap still selects the object', X.getState().selectedId === tapObj.id);
X.stopTracking(); X.resetView();
ok('reset view after gestures', X.getViewState().targetZoom === 1 && X.getViewState().targetPanX === 0 && X.getViewState().targetPanY === 0);
ok('reduced-motion zoom snaps instantly', html.includes('if(reducedMotion){view.zoom=view.targetZoom'));
ok('tap-vs-drag displacement threshold', html.includes('tap vs drag by displacement'));

// --- realistic procedural Earth ---
ok('realistic Earth renderer', html.includes('drawRealisticEarth'));
ok('Earth Australia/Asia start view', html.includes('122-animMinutes*0.55'));
ok('Earth detailed Australia polygon', html.includes('142,-11') && html.includes('153,-28'));
ok('Earth biome detail', html.includes('REAL_EARTH_BIOME') && html.includes('Australian interior'));
ok('Earth mountain ranges', html.includes('REAL_EARTH_RANGES') && html.includes('Himalayas'));
ok('Earth swirling clouds', html.includes('swirling cloud systems'));
ok('Earth ice caps', html.includes('Arctic ice cap') && html.includes('Antarctic crescent'));
ok('Earth ocean shading', html.includes('ocean sphere') && html.includes('sun glint'));
ok('Earth specular highlight', html.includes('final specular highlight'));
ok('Earth city lights night side', html.includes('city lights on the night side'));
ok('Earth sphere projection', html.includes('orthographic') && html.includes('clipFront'));
ok('Earth no external texture', !/earth[^"']*\.(png|jpg|jpeg|webp)/i.test(html));


/* spacey cosmic icon buttons */
ok('spacey: Spacey cosmic icon buttons', html.includes('Spacey cosmic icon buttons'));
ok('spacey: nebula', html.includes('nebula'));
ok('spacey: orbit ring', html.includes('orbit ring'));
ok('spacey: starTwinkle', html.includes('starTwinkle'));
ok('spacey: orbitRing', html.includes('orbitRing'));
ok('spacey: radial-gradient(1.5px', html.includes('radial-gradient(1.5px'));

/* readable font pass */
ok('font: Readable font pass', html.includes('Readable font pass'));
ok('font: font-size:15.5px', html.includes('font-size:15.5px'));
ok('font: line-height:1.55', html.includes('line-height:1.55'));
ok('font: letter-spacing:.015em', html.includes('letter-spacing:.015em'));
ok('font: font-size:11.5px', html.includes('font-size:11.5px'));
ok('font: font-weight:500', html.includes('font-weight:500'));
ok('font: font-size:15px', html.includes('font-size:15px'));
ok('font: color:#f8fbff', html.includes('color:#f8fbff'));
ok('font: font-weight:700', html.includes('font-weight:700'));

/* Xgo style + picture guide */
;(()=>{const _h=require("fs").readFileSync(__dirname+"/index.html","utf8");const _ok=(c,m)=>{if(!c){console.error("FAIL style: "+m);process.exitCode=1;throw new Error(m);}};
_ok(_h.includes("xgo-watermark"),"watermark");_ok(_h.includes("data:image/webp;base64,"),"embedded icon");_ok(_h.includes("xgo-diagram"),"diagram");_ok(_h.includes("How it works — picture guide"),"picture guide");_ok(_h.includes("Watch orbits")&&_h.includes("Export plan"),"diagram steps");_ok(_h.includes("font-size:15.5px"),"smaller clearer font");})();
console.log(`\n${pass}/${pass + fail} tests passed`);
process.exit(fail ? 1 : 0);
