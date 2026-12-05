<!-- Made by BUSY Bar Emulator from catalog.json. Edit it freely: once you change it, it is yours and is not made again. -->

# Questodoro

Questodoro turns the Pomodoro technique into a small retro game on the BUSY Bar. Each focus session is a quest: a horned beast to hunt, a dungeon to explore or a radar to sneak past. Breaks are a rest, and every few rounds you earn a long break. All the pixel art is original.

## Try it in 30 seconds

No setup, no Internet.
1. Open the app: the quest is ready. **Hold Start** to play a 25-second demo focus session.
2. Watch the quest play out on the front; the back shows the time left and today's and this week's sessions (the demo does not count).
3. **Press OK (the wheel)** to switch theme: beast hunt, dungeon, radar. **Turn the wheel** to change the length before starting.
4. A short **Start** runs a real 25-minute session; hold Start again to give it up.

<img src="screenshots/front-24@8x.png" width="576" alt="Questodoro, the front display">
<img src="screenshots/front-25@8x.png" width="576" alt="Questodoro, the front display">
<img src="screenshots/front-26@8x.png" width="576" alt="Questodoro, the front display">
<img src="screenshots/front-27@8x.png" width="576" alt="Questodoro, the front display">
<img src="screenshots/front-28@8x.png" width="576" alt="Questodoro, the front display">
<img src="screenshots/front-29@8x.png" width="576" alt="Questodoro, the front display">
<img src="screenshots/back-8@8x.png" width="480" alt="Questodoro, the back display">

## How to use

- **Start**: Starts, pauses or resumes the timer; hold it to give up a focus session or skip a break
- **Wheel turn**: One minute more or less, before starting or while paused
- **Wheel press**: Next theme; hold it to skip to the next phase
- **Back**: Quits

Focus length, short and long breaks, rounds before a long break and automatic breaks are set in the app's settings, on the BUSY Bar or in its web page.

## Settings

Change them in the BUSY Bar's local web interface.

- **Focus (minutes)**: Default: 25.
- **Short break (minutes)**: Default: 5.
- **Long break (minutes)**: Default: 15.
- **Focus sessions before a long break**: Default: 4.
- **Start breaks automatically**: Default: on.

## Build and install

```sh
npm ci
npm run build         # dist/io.github.laitos-collab.quest.tgz
npm run app:install   # on a BUSY Bar connected over USB
```

Or open the folder in BUSY Bar Emulator and press Refresh.

## License

MIT: see [LICENSE](LICENSE).

Made for [BUSY Bar](https://busy.app).
