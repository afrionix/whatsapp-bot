# WhatsApp Auto-Reply Bot

A small bot that replies to WhatsApp messages automatically, based on simple keywords. Built with Node.js and whatsapp-web.js as a learning project for Google Summer of Code 2027 preparation.

## What it does

When someone messages the linked WhatsApp number, the bot reads the message and replies automatically:

- `hi`, `hello`, `salam` — greeting
- `price` — prices
- `timing` — opening hours
- `location` — where we are
- `help` — list of what it can answer

It only replies in 1-to-1 chats. It ignores groups, channels and broadcasts, and its own messages.

## How to run it

1. Install [Node.js](https://nodejs.org/) (version 18 or newer).
2. Clone this repo and open a terminal in the project folder.
3. Install the libraries:

   ```bash
   npm install
   ```

4. Start the bot:

   ```bash
   node index.js
   ```

5. A QR code appears in the terminal. Scan it with WhatsApp on your phone (WhatsApp → Linked devices → Link a device).
6. The bot prints "WhatsApp bot is ready!" and starts replying automatically.
7. To stop the bot, press Ctrl + C in the terminal.

Your login is saved, so you don't need to scan the QR code again next time.

## Owner commands

Message the bot's own number (WhatsApp "message yourself") to control it. Only your own messages work — customers can't change anything.

- `set price: Our prices start at Rs 500` — change any reply (greeting, help, price, timing, location, fallback, busy). The new text is saved in `replies.json`.
- `show replies` — see all the current replies.
- `busy on` — everyone gets the busy reply instead of the normal ones.
- `busy off` — back to normal replies.

Note: busy mode turns off if the bot restarts. Send `busy on` again after restarting.

## Changing the replies

All replies live in `replies.json`. You can edit that file directly, or change them from WhatsApp with the `set` command above — no code editing needed.

## Note

This bot uses whatsapp-web.js, an unofficial library built on WhatsApp Web. It is not made by or affiliated with WhatsApp, and using automation can get a number flagged — so don't run it on your main number.
