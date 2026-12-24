// The round picture, four ways. YouTube shows it at 98 px and smaller, so it holds one thing: a strip of till paper with a tick on it.
//   node studio/tools/stills.mjs studio/channel --scenes avatar.js --width 800 --png --out studio/channel/pictures
import { sign } from 'kit/receipt.js';
const one = (ground, o = {}) => s => { s.css(`.fill{position:absolute;inset:0;background:${ground}} svg{position:absolute;left:0;top:0;width:1080px;height:1080px}`); s.html('<div class="fill"></div>'); sign(s.world, { size: 1080, ground, ...o }); };
export default { theme: 'swiss', format: '1:1', voiceLabel: false, scenes: { 'sign-blue': one('#1f57b8'), 'sign-red': one('#e4502a'), 'sign-ink': one('#17191d'), 'sign-green': one('#1f7a5c') } };
