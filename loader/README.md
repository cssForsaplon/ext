# ext

Repository: https://github.com/cssForsaplon/ext

Works in Chrome, Edge, Opera / Opera GX, Brave, Yandex Browser, Vivaldi (version 121 or newer) and Firefox (128 or newer).

## Tampermonkey (any browser)

Install Tampermonkey, then open the raw link and it will offer to install the script:

```
https://raw.githubusercontent.com/cssForsaplon/ext/main/loader/ext.user.js
```

Chrome, Edge and other Chromium browsers run userscripts only after you allow it once:
open the extensions page, Tampermonkey, Details, and turn on "Allow User Scripts"
(in older versions turn on "Developer mode" on the extensions page instead). Then reload the game.

The script runs at `document-start`, so it hooks the game's WebSocket in time, just like the real extension.

## As an extension (Chromium browsers)

Download the repository as ZIP and unpack it, open `chrome://extensions` (`edge://extensions`, `opera://extensions`,
`brave://extensions`, `browser://extensions`), turn on Developer mode, press "Load unpacked" and pick the folder.
It starts earlier than Tampermonkey, so the game's own menu does not flash before the intro.

## As an extension (Firefox)

`about:debugging` > This Firefox > Load Temporary Add-on > `manifest.json`. Firefox removes it on restart,
so for everyday use take the Tampermonkey version.
