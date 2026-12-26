// WhatsApp Auto-Reply Bot
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// The bot's answers.
const REPLIES = {
    greeting: "Hello! Thanks for messaging. This is an auto-reply bot. Type *help* to see what I can answer.",
    help: "I can answer these words:\n- *hi* - greeting\n- *price* - prices\n- *timing* - opening hours\n- *location* - where we are\n- *help* - this list",
    price: "Our price list is being updated. Please leave your name and we will send it to you shortly.",
    timing: "We are open Monday to Saturday, 9:00 AM to 6:00 PM.",
    location: "We are based in Islamabad, Pakistan. Full address coming soon.",
    fallback: "Sorry, I didn't understand that. Type *help* to see what I can answer.",
};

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
        console.log('WhatsApp bot is ready! It will reply to messages automatically.');
    });

    client.on('auth_failure', (msg) => {
        console.log('Login Failed:', msg);
    });

    //When a message is received, decide what to do with it.
    client.on('message', async (msg) => {
        //1. Ignore your own messages (so the bot never replies to itself).
        if (msg.fromMe) return;

        // 2. Only answer 1-to-1 chats — ignore groups, channels and broadcasts.
        if (!msg.from.endsWith('@c.us') && !msg.from.endsWith('@lid')) return;

        //3. Ignore messages with no text (photos, voice notes, etc.).
        if (!msg.body) return;

        const text = msg.body.trim();
        console.log(`[${new Date().toLocaleTimeString()}] ${msg.from}: ${text}`);
        
        const reply = findReply(text);
        await msg.reply(reply);
        console.log(` -> Replied: ${reply.split('\n')[0]}`);
    });

    //Start the bot.
    client.initialize();
