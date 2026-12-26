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