// WhatsApp Auto-Reply Bot
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');

//Replies now lives in replies.json. 
let REPLIES = JSON.parse(fs.readFileSync('replies.json', 'utf8'));

// Save the replies to replies.json after the owner changes it.
function saveReplies() {
    fs.writeFileSync('replies.json', JSON.stringify(REPLIES, null, 2));
}

//The bot's owner's WhatsApp number - filled in once it logs in.
let myNumber = '';

//Busy mode - when true, everyone gets the busy reply. When false, the bot replies normally.
let busyMode = false;

//Words that trigger each reply. And your own words here.
const KEYWORDS = {
    greeting: ["hi", "hello", "salam", "hey"],
    help: ["help", "menu", "options"],
    price: ["price", "charges", "fee", "cost", "rate"],
    timing: ["timing", "hours", "open", "close", "time"],
    location: ["location", "address", "where", "place"],
    };
    
    //Find which reply fits a message. Return the reply text.
    function findReply(text) {
        const lower = text.toLowerCase();
        for (const key of Object.keys(KEYWORDS)) {
            for (const word of KEYWORDS [key]) {
                if (lower.includes(word)) return REPLIES[key];
            }
        }
        return REPLIES.fallback;
    }

    // The WhatsApp client.
    // LocalAuth saves the login on your laptop. So you only scan the QR code once. 
    // After that, the bot will log in automatically.
    const client = new Client({
        authStrategy: new LocalAuth(),
        puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] },
    });

    //When the QR code is ready, show it in the terminal.
    client.on('qr', (qr) => {
        console.log('Scan this QR code with WhatsApp (Linked Devices):');
        qrcode.generate(qr, { small: true });
    });

    client.on('ready', () => {
        myNumber = client.info.wid._serialized;
        console.log('WhatsApp bot is ready! It will reply to messages automatically.');
    });

    client.on('auth_failure', (msg) => {
        console.log('Login Failed:', msg);
    });

    //When a message is received, decide what to do with it.
    client.on('message_create', async (msg) => {

        //Owner commands - only your own messages to yourself 
        if (msg.fromMe && msg.from === myNumber) {
            if (!msg.body) return;
            const text = msg.body.trim();

            //Set prices: yoour new reply here.
            if (text.toLowerCase().startsWith('set ')) {
                const rest = text.slice(4);
                const colon = rest.indexOf(':');
                if (colon === -1) {
                    await msg.reply('Write it like this: set prices: your new reply here');
                    return;
                }
                const name = rest.slice(0, colon).trim().toLowerCase();
                const newText = rest.slice(colon + 1).trim();
                if (!REPLIES[name]) {
                    await msg.reply('I do not have a reply called "' + name + '". Try: greeting, help, price, timing, location.');
                        return;
                }
                REPLIES[name] = newText;
                saveReplies();
                await msg.reply('Saved! The "'+ name + '" reply is now: ' + newText);
                return;
            }

            //Show Replies
            if (text.toLowerCase() === 'show replies') {
                let list = 'Current replies:';
                for (const name of Object.keys(REPLIES)) {
                    list += '\n'+ name + ': '+ REPLIES[name];
                }
                await msg.reply(list);
                return;
            }

            //If the owner writes "busy on", turn busy mode on.
            if (text.toLowerCase() === 'busy on') {
                busyMode = true;
                await msg.reply('Busy mode is on. I will reply to everyone with the busy message.');
                return; 
            }

            //If the owner writes "busy off", turn busy mode off/
            if (text.toLowerCase() === 'busy off') {
                busyMode = false;
                await msg.reply('Busy mode is off. I will reply normally.')
                return; 
            }

            return;
        }

        //1. Ignore your own messages (so the bot never replies to itself).
        if (msg.fromMe) return;

        // 2. Only answer 1-to-1 chats — ignore groups, channels and broadcasts.
        if (!msg.from.endsWith('@c.us') && !msg.from.endsWith('@lid')) return;

        //3. Ignore messages with no text (photos, voice notes, etc.).
        if (!msg.body) return;

        const text = msg.body.trim();
        console.log(`[${new Date().toLocaleTimeString()}] ${msg.from}: ${text}`);
        
        const reply = busyMode ? REPLIES.busy : findReply(text);
        await msg.reply(reply);
        console.log(` -> Replied: ${reply.split('\n')[0]}`);
    });

    //Start the bot.
    client.initialize();
