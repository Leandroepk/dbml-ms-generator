import fs from 'node:fs';
import path from 'node:path';

export const getCurrVersion = () => {
    const folders = fs.readdirSync('.').filter((item) => {
        const fullPath = path.join('./', item);
        return fs.statSync(fullPath).isDirectory();
    });

    return +folders.reduce((acc, curr) => {
        const version = +curr.split('').pop();
        if (isNaN(version)) return acc;
        return version > acc ? version : acc;
    }, 0);
}

export const getCurrDBs = () => {
    const version = getCurrVersion() - 1;
    let currDbs = [];
    const versionFolder = path.join('./', `v${version}`);
    if (fs.existsSync(`./v${version}`)) {
        currDbs = fs.readdirSync(versionFolder).filter((item) => {
            const fullPath = path.join(versionFolder, item);
            return fs.statSync(fullPath).isFile() && item.endsWith('.dbml');
        }).map((item) => ({
            name: item.replace('.dbml', '').split('_').at(-1),
            fileName: item,
            path: path.join(versionFolder, item),
        }));
    }
    return currDbs;
}

export const moveOrCreateFilesToNextVersion = (currDBs, sortedDB) => {
    // curr version is now the empty one to be populated
    const currVersion = getCurrVersion();

    // move files to next version
    currDBs.forEach((item) => {
        const { path: itemPath } = item;
        const fileData = fs.readFileSync(itemPath, 'utf8');
        fs.writeFileSync(path.join(`./v${currVersion}`, item.fileName), fileData);
    });

    // move sortedDB to next version
    fs.writeFileSync(path.join(`./v${currVersion}`, '00_db.json'), JSON.stringify(sortedDB, null, 2));

    // create empty dbml files for new dbs
    sortedDB.forEach((item) => {
        const { name } = item;
        const index = (+item.order).toString().padStart(2, '0');
        const fileName = `${index}_${name}.dbml`;
        const newPath = path.join(`./v${currVersion}`, fileName);
        if (fs.existsSync(newPath)) return;
        fs.writeFileSync(newPath, '');
    });
}