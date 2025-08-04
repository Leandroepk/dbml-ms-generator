
import readline from 'node:readline';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
})

export const cin = async (prompt) => {
    return new Promise((resolve) => {
        rl.question(`> ${prompt}`, (answer) => {
            resolve(answer);
        });
    });
}