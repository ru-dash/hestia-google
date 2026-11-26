// Shared by the content script and the popup.
// `mark` = where the "Google" lettering sits inside each image, in image pixels:
// left edge of the G, right edge of the e, cap top, and baseline. Used to line
// the lettering up exactly with the real logo it replaces.
var HESTIA_IMAGES = [
  { id: "wink",    name: "Wink",    file: "images/hestia-wink.png",    w: 600, h: 800, mark: { left: 31, right: 567, top: 311, base: 439 }, boost: 1 },
  { id: "cheer",   name: "Cheer",   file: "images/hestia-cheer.png",   w: 321, h: 298, mark: { left: 1,  right: 319, top: 94,  base: 172 }, boost: 1.3 },
  { id: "classic", name: "Classic", file: "images/hestia-classic.png", w: 321, h: 298, mark: { left: 1,  right: 319, top: 94,  base: 172 }, boost: 1.3 },
  { id: "glasses", name: "Glasses", file: "images/hestia-glasses.png", w: 321, h: 298, mark: { left: 0,  right: 320, top: 93,  base: 171 }, boost: 1.3 }
];

var HESTIA_DEFAULTS = {
  image: "random",   // an image id, or "random" (new pick each page load)
  home: true,        // replace on the Google homepage
  results: true,     // replace on search results pages
  favicon: true,     // replace the tab icon
  fade: true,        // soften the bottom edge on the homepage
  noAI: true,        // hide the AI Overview on results pages
  noAIMode: true,    // hide the AI Mode buttons and tab
  scale: 100         // percent
};
