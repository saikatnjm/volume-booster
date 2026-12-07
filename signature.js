// The maker's signature in this page's DevTools console. A separate file because the MV3 extension
// CSP forbids inline scripts. Console only: nothing on the page, nothing stored, nothing sent.
(() => {
  // `portfolio` is shown when set; the GitHub page stands in if it is ever emptied.
  const AUTHOR = {
    name: 'Saikat',
    portfolio: 'https://saikatroy.netlify.app/',
    github: 'https://github.com/saikatnjm',
    coffee: 'https://buymeacoffee.com/njmsaikat',
  };

  // "Saikat" in figlet's Small font
  const NAME_ART = [
    '  ___       _ _        _   ',
    ' / __| __ _(_) |____ _| |_ ',
    ' \\__ \\/ _` | | / / _` |  _|',
    ' |___/\\__,_|_|_\\_\\__,_|\\__|',
  ].join('\n');

  const SLOTH = [
    ' _____________________________',
    '      \\\\  //                  ',
    '       \\\\//    .-"""-.         ',
    '        ||    / -   - \\    z  ',
    '        ||   | (o) (o) |  z   ',
    '        ||    \\   ^   /  z    ',
    "        ||   / '-...-' \\      ",
    '        ||__/ /|     |\\ \\__   ',
    '        \\____/ |_____| \\____/ ',
  ].join('\n');

  try {
    if (window.__sig) return;
    window.__sig = 1;
    const lines = [
      [NAME_ART, 'color:#4caf50;font-weight:bold;font-family:monospace'],
      [`Simple Volume Booster — made by ${AUTHOR.name}`, 'font-weight:bold'],
      [SLOTH, 'color:#b07a3a;font-family:monospace'],
      ["I'm a sloth: I move at 1%, but this tab goes to 600%. 🦥🔊", 'color:#999;font-style:italic'],
      [`🌐 ${AUTHOR.portfolio ? 'Portfolio' : 'GitHub'}: ${AUTHOR.portfolio || AUTHOR.github}`, 'color:#4a96ec'],
      [`☕ Buy me a coffee: ${AUTHOR.coffee}`, 'color:#e0a030;font-weight:bold'],
    ];
    for (const [text, css] of lines) console.log('%c' + text, css);
  } catch (e) { /* a console greeting must never break the extension */ }
})();
