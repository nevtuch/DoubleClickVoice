# DoubleClickVoice
Requires a double-click to join a voice channel in BetterDiscord

A BetterDiscord plugin that requires a double-click to join a voice channel — to prevent accidentally joining by a single click.

## What it does

- **Voice channels in the channel list** — require a double-click to join.
- **"Join Voice" button** in the voice channel's text chat header — also requires a double-click.
- **"Reconnect" banner** after restarting Discord — also requires a double-click.
- **Buttons inside a channel** (Open Chat, Invite, Edit Channel) — work normally, with a single click.

## How it works

The plugin patches Discord's internal `selectVoiceChannel` function using BetterDiscord's `BdApi.Patcher`. On the first click it blocks the call and starts a 500 ms timer. If a second click arrives before the timer expires, the original function is called and you join the channel.

Because this works at the logic level (not by reading button text), it works in **any interface language** and is resilient to Discord's UI changes.

## Installation

1. Install [BetterDiscord](https://betterdiscord.app).
2. Download [DoubleClickVoice.plugin.js](https://raw.githubusercontent.com/nevtuch/DoubleClickVoice/main/DoubleClickVoice.plugin.js).
3. Place the file into your BetterDiscord plugins folder.
4. Enable the plugin in **BetterDiscord → Plugins**.
