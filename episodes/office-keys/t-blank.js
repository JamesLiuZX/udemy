// a photograph that moves by itself, to see what the renderer costs without the theatre (temporary)
import { paperhouse, theatre, room } from './world.js';
export default paperhouse({ scenes: { blank(s) { const T = theatre(s, 'post'); room(T, 'post'); T.lamp('post', 0); const e = document.createElement('div'); e.style.cssText = 'position:absolute;left:0;top:0;width:40px;height:40px;background:#c9301f'; s.world.appendChild(e); s.onFrame(t => { e.style.transform = `translateX(${(t * 300).toFixed(1)}px)`; }); } } });
