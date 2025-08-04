import fs, { writeFileSync } from 'node:fs';
import DB from '../db.json' with { type: 'json' };
import { cin } from './cin.js';
import { getCurrVersion, getCurrDBs, moveOrCreateFilesToNextVersion } from './utils.js';
import { populateScore } from './populate_score.js';

const sortedDB = DB.sort((a, b) => a.order - b.order);
const DBWithScore = await populateScore(sortedDB);
writeFileSync('./db.json', JSON.stringify(DBWithScore, null, 2));

const currVersion = getCurrVersion();
const nextVersion = currVersion + 1;

fs.mkdirSync(`v${nextVersion}`);

let currDBs = getCurrDBs();

const dbToTransfer = [];
const DBNames = DBWithScore.map((item) => item.name);
for (let i = 0; i < currDBs.length; i++) {
    const item = currDBs[i];
    const isInDB = DBNames.includes(item.name);
    let shouldTransfer = isInDB;

    if (!isInDB) {
        const prevName = item.name.split('_').at(-1);
        item.fileName = `na_${prevName}.dbml`;
        const answer = await cin(`Do you want to transfer ${item.name} to v${nextVersion}? (y/N): `);
        shouldTransfer = answer.toLowerCase() === 'y';
    }
    if (shouldTransfer) {
        dbToTransfer.push(item);
    }
}

moveOrCreateFilesToNextVersion(currDBs, DBWithScore);

process.exit(0);