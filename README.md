# Hestia Google

A Firefox add-on that replaces the Google logo with Hestia from Danmachi. It can also hide Google's AI Overview and AI Mode buttons.

![Google homepage with Hestia](docs/homepage.png)

## Features

- **Logo replacement.** The "Google" lettering in the artwork lines up with the real logo, so she appears to stand behind the search box. This works on the homepage and on search results pages, and also covers Google Doodles.
- **Four images.** Pick Wink, Cheer, Classic or Glasses, or choose Random to get a new one on each page load.
- **Tab icon.** Google's tab icon (favicon) is replaced with Hestia's face.
- **Hide AI Overview.** Removes the AI Overview box from search results so the normal results move up.
- **Hide AI Mode.** Removes the AI Mode button from the homepage search box and the AI Mode tab from results pages.
- **Settings popup.** Click the toolbar icon to switch each feature on or off and to change her size. Changes apply to open Google tabs straight away.

## Install

### Signed release (easiest)

Download the `.xpi` from the [Releases](../../releases) page and drag it into Firefox. Mozilla has signed it, so regular Firefox installs it normally.

### From source (temporary)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select `extension/manifest.json`.

Firefox removes temporary add-ons when it restarts. To install your own build permanently, sign it with [web-ext](https://extensionworkshop.com/documentation/develop/web-ext-command-reference/#web-ext-sign):

```sh
cd extension
npx web-ext sign --channel=unlisted --api-key=<your JWT issuer> --api-secret=<your JWT secret>
```

Before you sign your own build, change `browser_specific_settings.gecko.id` in `manifest.json` to your own ID. Mozilla registers an add-on ID to the account that first signs it, so the existing ID won't work for you.

## Firefox extras (optional)

The `firefox-extras/` folder has an anime fox icon you can use for Firefox itself.

- **Windows shortcut / taskbar icon:** right-click the Firefox shortcut, choose **Properties → Change Icon…**, and select `firefox-anime.ico`. Keep Firefox's own app icon setting (Settings → General → Appearance) on **Default**, or Firefox will overwrite your custom icon each time it starts.
- **New Tab icon:** open `about:support`, click **Open Folder** next to **Profile Folder**, and do the following in that folder:
  1. Copy `user.js` into it. If you already have a `user.js`, add its line to yours instead.
  2. Create a `chrome` folder there and copy `userChrome.css` and `firefox-anime.png` into it.
  3. Restart Firefox.

## How it works

- `extension/content.js` finds Google's logo, hides it while keeping it clickable, and places the artwork over it. It scales the artwork so the lettering matches the logo's size and position, using the letter positions measured for each image in `images.js`.
- The AI Overview is found by a container that is the same in every language, plus its heading. The add-on never hides a section that contains normal results.
- Google changes its page code from time to time. If something stops working, the selectors near the top of `content.js` are the place to look.

## Credits

The add-on code is under the MIT license (see `LICENSE`). The Hestia artwork, the Google logo and the Firefox logo belong to their respective owners. This is a non-commercial fan project and isn't affiliated with Google or Mozilla.
