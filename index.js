import fs from 'node:fs';
import path from 'node:path';
import infra from './infra.json' with { type: 'json' };
import { cin } from './lib/cin.js';

const sortedInfra = infra.sort((a, b) => a.order - b.order);

const folders = fs.readdirSync('.').filter((item) => {
    const fullPath = path.join('.', item);
    return fs.statSync(fullPath).isDirectory();
});

const currVersion = +folders.reduce((acc, curr) => {
    const version = +curr.split('').pop();
    if (isNaN(version)) return acc;
    return version > acc ? version : acc;
}, 0);
const nextVersion = currVersion + 1;

fs.mkdirSync(`v${nextVersion}`);

let currDbs = [];
if (fs.existsSync(`./v${currVersion}`)) {
    currDbs = fs.readdirSync(`./v${currVersion}`).filter((item) => {
        const fullPath = path.join(`./v${currVersion}`, item);
        return fs.statSync(fullPath).isFile() && item.endsWith('.dbml');
    }).map((item) => ({
        name: item.replace('.dbml', '').split('_').at(-1),
        fileName: item,
        path: path.join(`./v${currVersion}`, item),
    }));
}

const dbToTransfer = [];
const infraNames = sortedInfra.map((item) => item.name);
for (let i = 0; i < currDbs.length; i++) {
    const item = currDbs[i];
    const isInInfra = infraNames.includes(item.name);
    let shouldTransfer = isInInfra;

    if (!isInInfra) {
        console.log(item)
        const prevName = item.name.split('_').at(-1);
        item.fileName = `na_${prevName}.dbml`;
        const answer = await cin(`Do you want to transfer ${item.name} to v${nextVersion}? (y/N): `);
        shouldTransfer = answer.toLowerCase() === 'y';
    }
    if (shouldTransfer) {
        dbToTransfer.push(item);
    }
}

// move files to next version
dbToTransfer.forEach((item) => {
    const { path: itemPath } = item;
    const fileData = fs.readFileSync(itemPath, 'utf8');
    fs.writeFileSync(path.join(`./v${nextVersion}`, item.fileName), fileData);
});

// move sortedInfra to next version
fs.writeFileSync(path.join(`./v${nextVersion}`, '00_infra.json'), JSON.stringify(sortedInfra, null, 2));

// create empty dbml files for new dbs
const allCurrDbs = currDbs.map((item) => item.fileName);
sortedInfra.forEach((item) => {
    const { name } = item;
    const index = item.order.toString().padStart(2, '0');
    const fileName = `${index}_${name}.dbml`;
    if (allCurrDbs.includes(fileName)) return;
    fs.writeFileSync(path.join(`./v${nextVersion}`, fileName), '');
});

process.exit(0);