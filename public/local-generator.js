import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

const mat = (color, metalness=0, roughness=.55) => new THREE.MeshStandardMaterial({color,metalness,roughness});
const box = (g,name,size,pos,material,bevel=0) => { const geo=new THREE.BoxGeometry(...size); const m=new THREE.Mesh(geo,material); m.name=name; m.position.set(...pos); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; };
const cyl = (g,name,r1,r2,depth,pos,rot,material,segments=32) => { const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,depth,segments),material); m.name=name; m.position.set(...pos); m.rotation.set(...rot); m.castShadow=true; g.add(m); return m; };
const sphere = (g,name,size,pos,material) => { const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),material); m.name=name; m.scale.set(...size); m.position.set(...pos); m.castShadow=true; g.add(m); return m; };
const torus = (g,name,r,t,pos,rot,material) => { const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,12,40),material); m.name=name; m.position.set(...pos); m.rotation.set(...rot); m.castShadow=true; g.add(m); return m; };
function truck(prompt){
 const g=new THREE.Group(); g.name="Original Monster Truck";
 const paint=mat(/blue|cyan/i.test(prompt)?0x087fd0:/red/i.test(prompt)?0xb51f32:/green/i.test(prompt)?0x16834b:/purple/i.test(prompt)?0x6739b7:/white/i.test(prompt)?0xe8edf4:0xf07819,.48,.28), rubber=mat(0x11151c,0,.88), dark=mat(0x252d38,.65,.35), chrome=mat(0xb9c9d8,.85,.22), glass=mat(0x15364b,.55,.15), glow=mat(0xffe49a,.25,.2), accent=mat(0xf5c542,.35,.3);
 box(g,"ladder chassis",[3.7,.42,1.5],[0,1.05,0],dark);
 box(g,"lower frame",[3.3,.22,1.35],[0,.78,0],chrome);
 box(g,"engine block",[1.0,.65,.85],[.2,1.48,0],dark);
 box(g,"front hood",[1.25,.42,1.45],[1.15,1.75,0],paint);
 box(g,"rear bed",[1.05,.38,1.4],[-1.15,1.72,0],paint);
 box(g,"cab",[1.45,1.12,1.35],[-.05,2.28,0],paint);
 box(g,"windshield",[.055,.78,1.15],[.72,2.38,0],glass);
 box(g,"rear window",[.055,.72,1.12],[-.82,2.35,0],glass);
 for(const z of [-.69,.69]){box(g,"side window",[.86,.66,.035],[-.04,2.42,z],glass);box(g,"door panel",[.82,.55,.06],[-.02,1.9,z],paint);box(g,"door handle",[.2,.045,.035],[-.15,2.08,z*1.04],chrome);}
 box(g,"roof panel",[1.5,.12,1.4],[-.05,2.88,0],accent);
 for(const x of [-1.28,1.28]) for(const z of [-.94,.94]){
   cyl(g,"axle",.13,.13,2.25,[x,.85,0],[Math.PI/2,0,0],chrome);
   const tire=cyl(g,"giant off-road tire",.72,.72,.48,[x,.82,z],[Math.PI/2,0,0],rubber,48);
   torus(g,"raised tire sidewall",.54,.10,[x,.82,z+(z>0?.25:-.25)],[Math.PI/2,0,0],dark);
   cyl(g,"wheel rim",.38,.38,.5,[x,.82,z],[Math.PI/2,0,0],chrome,40);
   cyl(g,"rim inset",.25,.25,.51,[x,.82,z+(z>0?.012:-.012)],[Math.PI/2,0,0],dark,32);
   cyl(g,"hub cap",.12,.12,.53,[x,.82,z+(z>0?.025:-.025)],[Math.PI/2,0,0],accent,24);
   for(let k=0;k<12;k++){const a=k*Math.PI/6;box(g,"tire tread lug",[.22,.12,.12],[x+Math.cos(a)*.67,.82+Math.sin(a)*.67,z],[rubber][0]);}
 }
 for(const z of [-.52,.52]){cyl(g,"front coil spring",.16,.16,.5,[1.1,1.12,z],[0,0,0],accent);cyl(g,"rear coil spring",.16,.16,.5,[-1.2,1.12,z],[0,0,0],accent);}
 box(g,"front bumper",[.25,.28,1.8],[2.05,1.0,0],chrome);box(g,"rear bumper",[.25,.25,1.8],[-2.05,1.0,0],chrome);
 for(const z of [-.48,.48]){sphere(g,"headlamp",[.1,.18,.18],[1.81,1.9,z],glow);box(g,"tail lamp",[.08,.24,.2],[-1.7,1.85,z],mat(0xd82032));}
 box(g,"front grille",[.035,.34,.7],[1.83,1.52,0],dark);
 for(let i=0;i<5;i++)box(g,"grille slat",[.045,.025,.62],[1.86,1.4+i*.06,0],chrome);
 box(g,"roof light bar",[.18,.16,1.0],[-.05,3.02,0],dark);
 for(let i=0;i<5;i++)sphere(g,"roof lamp",[.09,.09,.09],[-.48+i*.21,3.12,0],glow);
 g.userData.description=prompt;return g;
}
function creature(prompt){
 const g=new THREE.Group();g.name="Original Creature";const skin=mat(/ice|frost|blue/i.test(prompt)?0x5ab9cf:/red|fire/i.test(prompt)?0x9f342b:0x477b45,.12,.72),belly=mat(0xc6a66b),eye=mat(0xffc12f,.2,.18),horn=mat(0xe1dfd1,.25,.3);
 sphere(g,"torso",[1.05,.72,.58],[0,1.55,0],skin);sphere(g,"chest",[.62,.68,.55],[.68,1.58,0],skin);sphere(g,"belly plates",[.72,.48,.59],[.35,1.32,0],belly);
 sphere(g,"neck",[.38,.7,.4],[.95,2.0,0],skin);sphere(g,"head",[.58,.5,.5],[1.3,2.35,0],skin);sphere(g,"snout",[.42,.24,.36],[1.66,2.22,0],skin);
 for(const z of [-.28,.28]){sphere(g,"eye socket",[.13,.15,.07],[1.42,2.52,z],darkMat());sphere(g,"glowing eye",[.07,.08,.04],[1.47,2.53,z*1.13],eye);cyl(g,"horn",.02,.16,.48,[1.08,2.72,z],[0,0,z>0?-.35:.35],horn,16);}
 for(const x of [-.55,.62])for(const z of [-.36,.36]){cyl(g,"limb",.22,.28,.85,[x,.82,z],[0,0,x<0?-.15:.12],skin);sphere(g,"claw paw",[.28,.18,.25],[x,.35,z],skin);for(let k=0;k<3;k++)cyl(g,"claw",.015,.07,.22,[x+.08,.25,z-.12+k*.12],[0,0,-.25],horn,12);}
 const tail=cyl(g,"tail",.12,.3,1.3,[-1.25,1.55,0],[0,0,Math.PI/2],skin);sphere(g,"tail tip",[.28,.18,.22],[-1.95,1.55,0],skin);
 return g;
}
function building(prompt){const g=new THREE.Group();g.name="Original Building";const wall=mat(/white/i.test(prompt)?0xe5e8ee:0xb7a58c),roof=mat(0x343b50),trim=mat(0x6e8298,.5,.35);box(g,"foundation",[3,.25,2.5],[0,.15,0],trim);box(g,"main structure",[2.8,2.1,2.3],[0,1.3,0],wall);box(g,"roof",[3.2,.25,2.7],[0,2.48,0],roof);for(const x of [-.85,0,.85]){box(g,"front window",[.48,.75,.06],[x,1.55,1.18],mat(0x24465f,.4,.2));box(g,"window sill",[.58,.08,.12],[x,1.15,1.22],trim);}box(g,"entrance door",[.55,1.2,.08],[0,.82,1.2],roof);return g;}
function generic(prompt){const g=new THREE.Group();g.name="Original Procedural Object";const a=mat(0x8b7cff,.25,.42),b=mat(0x50d7e8,.5,.25),d=mat(0x29374d,.65,.3);const words=prompt.toLowerCase();if(/sphere|ball|planet|moon|orb/.test(words))sphere(g,"main form",[1,1,1],[0,1,0],a);else if(/cone|spike|mountain/.test(words))cyl(g,"main form",0,1.0,2,[0,1,0],[0,0,0],a,48);else if(/cylinder|pipe|tank/.test(words))cyl(g,"main form",.8,.8,2,[0,1,0],[0,0,0],a,48);else box(g,"main form",[1.8,1.8,1.8],[0,1,0],a);sphere(g,"detail",[.32,.32,.32],[.9,1.6,.65],b);box(g,"base",[2.1,.18,2.1],[0,.08,0],d);return g;}
function darkMat(){return mat(0x10151b);}
export async function buildModel(prompt,quality="balanced"){const p=prompt.toLowerCase();let model;if(/monster truck|monster-truck|big[- ]wheel truck/.test(p))model=truck(prompt);else if(/dragon|monster|creature|beast|dinosaur|skinwalker|animal|alien/.test(p))model=creature(prompt);else if(/building|house|castle|tower|garage|warehouse/.test(p))model=building(prompt);else if(/truck|car|vehicle|bus|van|jeep|tractor/.test(p))model=truck(prompt);else model=generic(prompt);const detail=quality==="ultra"?2:quality==="high"?1:0;model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();if(detail)o.geometry=o.geometry.toNonIndexed();}});return model;}
export async function exportGLB(model){return await new GLTFExporter().parseAsync(model,{binary:true,trs:false,onlyVisible:true});}
