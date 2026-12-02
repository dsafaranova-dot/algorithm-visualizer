/** Builds an independent snapshot for every comparison or array write. */
function buildFrames(input, algorithm) {
    const a = [...input];
    const frames = [];
    let comparisons = 0, writes = 0;
    function record(kind, indices = []) {
        frames.push({ array: [...a], kind, indices, comparisons, writes });
    }
    function compare(x, y, indices) {
        comparisons++;
        record('compare', indices);
        return x - y;
    }
    function write(i, value) {
        a[i] = value;
        writes++;
        record('write', [i]);
    }
    function swap(i, j) {
        if (i === j) return;
        [a[i], a[j]] = [a[j], a[i]];
        writes += 2;
        record('write', [i, j]);
    }
    function bubble() {
        for (let end = a.length - 1; end > 0; end--) {
            let changed = false;
            for (let j = 0; j < end; j++) {
                if (compare(a[j], a[j + 1], [j, j + 1]) > 0) {
                    swap(j, j + 1);
                    changed = true;
                }
            }
            if (!changed) break;
        }
    }
    function insertion() {
        for (let i = 1; i < a.length; i++) {
            const key = a[i];
            let j = i - 1;
            while (j >= 0 && compare(a[j], key, [j]) > 0) {
                write(j + 1, a[j]);
                j--;
            }
            write(j + 1, key);
        }
    }
    function mergeSort(l, r) {
        if (l >= r) return;
        const m = Math.floor((l + r) / 2);
        mergeSort(l, m);
        mergeSort(m + 1, r);
        const left = a.slice(l, m + 1), right = a.slice(m + 1, r + 1);
        let i = 0, j = 0, k = l;
        // Comparisons use auxiliary arrays; the next destination is highlighted.
        while (i < left.length && j < right.length) {
            if (compare(left[i], right[j], [k]) <= 0) write(k++, left[i++]);
            else write(k++, right[j++]);
        }
        while (i < left.length) write(k++, left[i++]);
        while (j < right.length) write(k++, right[j++]);
    }
    function quickSort(l, r) {
        if (l >= r) return;
        const pivot = a[r];
        let i = l;
        for (let j = l; j < r; j++) {
            if (compare(a[j], pivot, [j, r]) <= 0) swap(i++, j);
        }
        swap(i, r);
        quickSort(l, i - 1);
        quickSort(i + 1, r);
    }
    record('start');
    switch (algorithm) {
        case 'bubble': bubble(); break;
        case 'insertion': insertion(); break;
        case 'merge': mergeSort(0, a.length - 1); break;
        case 'quick': quickSort(0, a.length - 1); break;
        default: throw new Error('Unknown algorithm');
    }
    record('done');
    return frames;
}
// Available both in Node.js tests and in the webview browser.
if (typeof module !== 'undefined') module.exports = { buildFrames };
