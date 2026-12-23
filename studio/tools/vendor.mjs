// Bundles the libraries the browser runtime needs into vendor/ so a render needs no network and no node_modules.
// Run after changing versions in package.json:  node tools/vendor.mjs
import {build} from 'esbuild';
const V={ 
 'd3.mjs':`export * from 'd3';`,
 'rough.mjs':`import r from 'roughjs';export default r;`,
 'topojson.mjs':`export * from 'topojson-client';`,
 'freehand.mjs':`export * from 'perfect-freehand';`,
 'sankey.mjs':`export * from 'd3-sankey';`,
 'three.mjs':`export * from 'three';
export {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';`,
 'gsap.mjs':`import {gsap} from 'gsap';import {CustomEase} from 'gsap/CustomEase';import {CustomBounce} from 'gsap/CustomBounce';import {CustomWiggle} from 'gsap/CustomWiggle';import {DrawSVGPlugin} from 'gsap/DrawSVGPlugin';import {MorphSVGPlugin} from 'gsap/MorphSVGPlugin';import {MotionPathPlugin} from 'gsap/MotionPathPlugin';import {Physics2DPlugin} from 'gsap/Physics2DPlugin';import {SplitText} from 'gsap/SplitText';import {ScrambleTextPlugin} from 'gsap/ScrambleTextPlugin';import {TextPlugin} from 'gsap/TextPlugin';import {Flip} from 'gsap/Flip';import {RoughEase,ExpoScaleEase,SlowMo} from 'gsap/EasePack';
gsap.registerPlugin(CustomEase,CustomBounce,CustomWiggle,DrawSVGPlugin,MorphSVGPlugin,MotionPathPlugin,Physics2DPlugin,SplitText,ScrambleTextPlugin,TextPlugin,Flip,RoughEase,ExpoScaleEase,SlowMo);
export {gsap,CustomEase,CustomBounce,CustomWiggle,DrawSVGPlugin,MorphSVGPlugin,MotionPathPlugin,Physics2DPlugin,SplitText,Flip};export default gsap;`,
};
import fs from 'fs';
for(const [f,c] of Object.entries(V)){fs.writeFileSync('.tmp-entry.js',c);await build({entryPoints:['.tmp-entry.js'],bundle:true,format:'esm',minify:true,outfile:'vendor/'+f,legalComments:'inline'});console.log(f,fs.statSync('vendor/'+f).size)}
fs.unlinkSync('.tmp-entry.js');
