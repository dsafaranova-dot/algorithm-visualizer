const $ = id => document.getElementById(id);
const canvas = $('chart'), ctx = canvas.getContext('2d');
let frames = [], index = 0, timer = null;
const complexities = {
    bubble: 'Best O(n), average/worst O(n²), auxiliary O(1)',
    insertion: 'Best O(n), average/worst O(n²), auxiliary O(1)',
    merge: 'All cases O(n log n), auxiliary O(n)',
    quick: 'Best/average O(n log n), worst O(n²), recursion stack O(log n) average / O(n) worst'
};
/** Draws the current snapshot, including signed values around a zero axis. */
function render() {
    const f = frames[index];
    if (!f) return;
    const a = f.array, w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const min = Math.min(0, ...a), max = Math.max(0, ...a);
    const scale = (h - 70) / (max - min || 1);
    const zero = 35 + max * scale, slot = (w - 30) / a.length;
    const foreground = getComputedStyle(document.body).color;
    ctx.strokeStyle = foreground; ctx.beginPath(); ctx.moveTo(10, zero); ctx.lineTo(w - 10, zero); ctx.stroke();
    ctx.font = `${Math.min(16, Math.max(9, slot / 3))}px sans-serif`; ctx.textAlign = 'center';
    a.forEach((v, i) => {
        const x = 15 + i * slot, y = zero - Math.max(0, v) * scale;
        ctx.fillStyle = f.kind === 'done' ? '#16a34a' : f.indices.includes(i) ? (f.kind === 'compare' ? '#ef4444' : '#f59e0b') : '#3b82f6';
        ctx.fillRect(x + 2, y, slot - 4, Math.max(2, Math.abs(v) * scale));
        ctx.fillStyle = foreground; ctx.fillText(String(v), x + slot / 2, v >= 0 ? y - 6 : zero + Math.abs(v) * scale + 16);
    });
    $('comparisons').textContent = f.comparisons; $('writes').textContent = f.writes;
    $('step').textContent = `${index}/${frames.length - 1}`;
    $('status').textContent = f.kind === 'done' ? 'Sorted' : f.kind === 'compare' && $('algorithm').value === 'merge' ? 'Comparing temporary arrays; highlighted next destination' : f.kind;
    $('prev').disabled = index === 0; $('next').disabled = index === frames.length - 1;
    $('play').disabled = timer !== null || index === frames.length - 1; $('pause').disabled = timer === null;
}
/** Stops playback without losing the current frame. */
function stop() { clearInterval(timer); timer = null; }
function reset() {
    stop(); frames = []; index = 0;
    const raw = $('array').value.trim();
    const a = raw.split(',').map(Number);
    $('complexity').textContent = complexities[$('algorithm').value];
    if (!/^-?\d+(?:\s*,\s*-?\d+)*$/.test(raw) || a.length > 50 || a.some(v => !Number.isInteger(v) || Math.abs(v) > 999)) {
        $('error').textContent = 'Enter 1–50 comma-separated integers from -999 to 999.';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const id of ['play','pause','prev','next']) $(id).disabled = true;
        for (const id of ['comparisons','writes','step']) $(id).textContent = '0';
        $('status').textContent = ''; return;
    }
    $('error').textContent = '';
    frames = buildFrames(a, $('algorithm').value); render();
}
function move(delta) { if (!frames.length) return; index = Math.max(0, Math.min(frames.length - 1, index + delta)); if (index === frames.length - 1) stop(); render(); }
function play() { if (!frames.length || timer !== null || index === frames.length - 1) return; timer = setInterval(() => move(1), 1100 - Number($('speed').value) * 100); render(); }
$('play').onclick = play; $('pause').onclick = () => { stop(); render(); };
$('next').onclick = () => { stop(); move(1); }; $('prev').onclick = () => { stop(); move(-1); };
$('reset').onclick = reset; $('algorithm').onchange = reset; $('array').oninput = reset;
$('speed').oninput = () => { if (timer !== null) { stop(); play(); } };
$('random').onclick = () => { $('array').value = Array.from({length: 15}, () => 1 + Math.floor(Math.random() * 99)).join(', '); reset(); };
reset();
