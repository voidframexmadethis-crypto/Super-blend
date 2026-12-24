function build(prompt, quality) {
 const p=prompt.toLowerCase(), seg=quality==="high"?48:quality==="draft"?16:28;
 let kind=/\\b(cube|box|crate|block|house)\\b/.test(p)?"box":/\\b(cylinder|pipe|tube|can|barrel)\\b/.test(p)?"cylinder":/\\b(cone|spike|rocket|mountain)\\b/.test(p)?"cone":/\\b(sphere|ball|planet|moon)\\b/.test(p)?"sphere":"sculpt";
 const pos=[], nor=[], idx=[];
 const add=(x,y,z,nx,ny,nz)=>{pos.push(x,y,z);const l=Math.hypot(nx,ny,nz)||1;nor.push(nx/l,ny/l,nz/l)};
 if(kind==="box"){
  const faces=[[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]],[[1,0,0],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]];
  for(const [n,vs] of faces){const b=pos.length/3;for(const v of vs)add(...v,...n);idx.push(b,b+1,b+2,b,b+2,b+3)}
 } else if(kind==="cylinder"||kind==="cone"){
  const b=pos.length/3;
  for(let y=0;y<=(kind==="cone"?1:1);y++){const yy=-1+2*y,r=kind==="cone"?1-y:0.72;for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,x=Math.cos(a),z=Math.sin(a);add(r*x,yy,r*z,x,0,z)}}
  if(kind==="cylinder"){for(let i=0;i<seg;i++){const a=b+i,c=a+seg+1;idx.push(a,c,a+1,a+1,c,c+1)}}else{const tip=pos.length/3;add(0,1,0,0,1,0);for(let i=0;i<seg;i++)idx.push(b+i,tip,b+i+1)}
 } else {
  const rings=Math.max(8,Math.floor(seg/2));
  for(let y=0;y<=rings;y++){const phi=y/rings*Math.PI;for(let x=0;x<=seg;x++){const theta=x/seg*Math.PI*2,nx=Math.sin(phi)*Math.cos(theta),ny=Math.cos(phi),nz=Math.sin(phi)*Math.sin(theta);const r=kind==="sculpt"?1+.1*Math.sin(theta*3)*Math.sin(phi*4)+.045*Math.cos(theta*5+phi*3):1;add(nx*r,ny*r,nz*r,nx,ny,nz)}}
  for(let y=0;y<rings;y++)for(let x=0;x<seg;x++){const a=y*(seg+1)+x,b=a+seg+1;idx.push(a,b,a+1,a+1,b,b+1)}
 }
 let color=[.48,.62,.82,1];if(/\\bred\\b/.test(p))color=[.82,.16,.14,1];else if(/\\bblue\\b/.test(p))color=[.12,.38,.88,1];else if(/\\bgreen\\b/.test(p))color=[.16,.62,.3,1];else if(/\\bgold(en)?\\b/.test(p))color=[.88,.62,.12,1];else if(/\\bblack\\b/.test(p))color=[.1,.11,.14,1];else if(/\\bwhite\\b/.test(p))color=[.88,.9,.93,1];
 return {pos,nor,idx,color,kind};
}
function glb(m){
 const P=Buffer.from(new Float32Array(m.pos).buffer),N=Buffer.from(new Float32Array(m.nor).buffer),I=Buffer.from((m.pos.length/3>65535?new Uint32Array(m.idx):new Uint16Array(m.idx)).buffer),chunks=[];let off=0;
 const add=b=>{while(off%4){chunks.push(Buffer.from([0]));off++}const o=off;chunks.push(b);off+=b.length;return {byteOffset:o,byteLength:b.length}};
 const pv=add(P),nv=add(N),iv=add(I),bin=Buffer.concat(chunks),xs=m.pos.filter((_,i)=>i%3===0),ys=m.pos.filter((_,i)=>i%3===1),zs=m.pos.filter((_,i)=>i%3===2),u32=m.pos.length/3>65535;
 const j={asset:{version:"2.0",generator:"VICZX 3D Foundry"},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:0}]}],materials:[{pbrMetallicRoughness:{baseColorFactor:m.color,metallicFactor:.12,roughnessFactor:.42}}],accessors:[{bufferView:0,componentType:5126,count:m.pos.length/3,type:"VEC3",min:[Math.min(...xs),Math.min(...ys),Math.min(...zs)],max:[Math.max(...xs),Math.max(...ys),Math.max(...zs)]},{bufferView:1,componentType:5126,count:m.nor.length/3,type:"VEC3"},{bufferView:2,componentType:u32?5125:5123,count:m.idx.length,type:"SCALAR"}],bufferViews:[{buffer:0,...pv,target:34962},{buffer:0,...nv,target:34962},{buffer:0,...iv,target:34963}],buffers:[{byteLength:bin.length}]};
  let jb=Buffer.from(JSON.stringify(j));jb=Buffer.concat([jb,Buffer.alloc((4-jb.length%4)%4,32)]);const bb=Buffer.concat([bin,Buffer.alloc((4-bin.length%4)%4)]),total=12+8+jb.length+8+bb.length,h=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);h.writeUInt32LE(0x46546c67);h.writeUInt32LE(2,4);h.writeUInt32LE(total,8);jh.writeUInt32LE(jb.length);jh.writeUInt32LE(0x4e4f534a,4);bh.writeUInt32LE(bb.length);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,jh,jb,bh,bb]);
}
module.exports=(req,res)=>{if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Use POST /api/generate"})}let b=req.body;if(typeof b==="string"){try{b=JSON.parse(b)}catch{b={}}}const prompt=String(b?.prompt||"").trim(),quality=["draft","standard","high"].includes(b?.quality)?b.quality:"standard";if(!prompt)return res.status(400).json({error:"Enter a description first."});if(prompt.length>500)return res.status(400).json({error:"Prompt must be 500 characters or fewer."});try{const m=build(prompt,quality),out=glb(m);res.setHeader("Content-Type","model/gltf-binary");res.setHeader("Content-Disposition",'attachment; filename="viczx-'+m.kind+'.glb"');res.setHeader("Cache-Control","no-store");return res.status(200).send(out)}catch(e){return res.status(500).json({error:"Generation failed."})}};
