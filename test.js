const assert = require('node:assert/strict');
const { buildFrames } = require('./algorithms');
let count = 0;
for (const algorithm of ['bubble','insertion','merge','quick']) {
    const inputs = [[],[1],[3,2,1],[1,2,3],[2,2,2],[-5,0,-2,4],[999,-999,0], ...Array.from({length:100}, (_,i)=>Array.from({length:i%51},()=>Math.floor(Math.random()*21)-10))];
    for (const a of inputs) {
        const copy = [...a], frames = buildFrames(a, algorithm);
        assert.deepEqual(frames.at(-1).array, [...a].sort((x,y)=>x-y));
        assert.deepEqual(a,copy); assert.deepEqual(frames[0].array,copy);
        assert.equal(frames.at(-1).kind,'done'); count++;
    }
}
console.log(`${count} sorting tests passed`);
