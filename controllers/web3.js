const { ethers } = require('ethers');
const provider = new ethers.providers.JsonRpcProvider(process.env.ALCHEMY_API_URL); // This Can Be Any Of API URL From Block Chain

const BAYC_ADDRESS = "0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d";

const BAYC_ABI = [
    "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
];

const contract = new ethers.Contract(BAYC_ADDRESS, BAYC_ABI, provider);

async function getBlockFromEpoch(epochTime) {
    let low = 0;
    let high = await provider.getBlockNumber();
    let result = high;

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const block = await provider.getBlock(mid);

        if (!block) break;

        if (block.timestamp === Math.floor(epochTime / 1000)) {
            return mid;
        } else if (block.timestamp < Math.floor(epochTime / 1000)) {
            low = mid + 1;
        } else {
            result = mid;
            high = mid - 1;
        }
    }

    return result;
}

async function getTransferEventsInBatches(startBlock, endBlock, batchSize = 1000) {
    const events = [];
    let current = startBlock;

    while (current <= endBlock) {
        const to = Math.min(current + batchSize - 1, endBlock);
        console.log(`Fetching events from block ${current} to ${to}...`);

        const batchEvents = await contract.queryFilter("Transfer", current, to);

        const blocks = await Promise.all(batchEvents.map(e => provider.getBlock(e.blockNumber)));
        batchEvents.forEach((e, i) => {
            e.blockTimestamp = blocks[i].timestamp * 1000;
        });

        events.push(...batchEvents);
        current = to + 1;
    }

    return events;
}


async function getTotalETHValueAtTime(startEpoch, endEpoch) {
    const startBlock = await getBlockFromEpoch(startEpoch);
    const endBlock = await getBlockFromEpoch(endEpoch);

    console.log(`Checking blocks from ${startBlock} to ${endBlock} for time range ${startEpoch} → ${endEpoch}`);

    const events = await getTransferEventsInBatches(startBlock, endBlock);

    const ownershipMap = {};
    for (const e of events) {
        if (e.blockTimestamp >= startEpoch && e.blockTimestamp <= endEpoch) {
            const tokenId = e.args.tokenId.toString();
            const to = e.args.to;
            ownershipMap[tokenId] = to;
        }
    }

    const owners = [...new Set(Object.values(ownershipMap))];
    const messageOwners = `Found ${owners.length} unique BAYC owners`
    console.log(messageOwners);

    const balances = await Promise.all(
        owners.map(owner => provider.getBalance(owner, endBlock))
    );

    const total = balances.reduce((acc, b) => acc.add(b), ethers.BigNumber.from(0));
    return {
        total: ethers.utils.formatEther(total),
        owners: messageOwners
    };
}

const moment = require('moment');

const startEpochMillis = moment('2024-04-01 00:30:00', 'YYYY-MM-DD HH:mm:ss').valueOf();
const endEpochMillis = moment('2024-04-01 01:00:00', 'YYYY-MM-DD HH:mm:ss').valueOf();

console.log(startEpochMillis, endEpochMillis)

async function handlerWeb3(req, res, next) {
    try {
        const totalEth = await getTotalETHValueAtTime(startEpochMillis, endEpochMillis);
        console.log(totalEth)
        res.json({ startEpochMillis, endEpochMillis, totalEth });
    } catch (err) {
        console.error(err);
        res.status(500).send("Something went wrong");
    }
}

module.exports = {
    handlerWeb3
}
