import * as THREE from '../node_modules/three/build/three.module.js';

const W=1080,H=1920;
const canvas=document.getElementById('world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(1); renderer.setSize(W,H,false); renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.18;
const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x183344,.009);
const camera=new THREE.PerspectiveCamera(42,W/H,.1,140);
scene.add(new THREE.HemisphereLight(0xd9f5ff,0x152534,2.9));
const key=new THREE.DirectionalLight(0xd5f1ff,4.8);key.position.set(-5,12,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-15;key.shadow.camera.right=15;key.shadow.camera.top=18;key.shadow.camera.bottom=-12;key.shadow.bias=-.0007;scene.add(key);
const rim=new THREE.PointLight(0x3ddafa,36,34);rim.position.set(4,6,-4);scene.add(rim);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
const gold=new THREE.MeshStandardMaterial({color:0x48cee5,metalness:.35,roughness:.36,emissive:0x126279,emissiveIntensity:.16});
const steel=new THREE.MeshStandardMaterial({color:0xb7d5e4,metalness:.58,roughness:.32});
const dark=new THREE.MeshStandardMaterial({color:0x142636,metalness:.24,roughness:.54});
const blue=new THREE.MeshStandardMaterial({color:0x1686c4,emissive:0x075080,emissiveIntensity:.42,metalness:.18,roughness:.35});
const red=new THREE.MeshStandardMaterial({color:0xff4545,emissive:0x9f0f19,emissiveIntensity:.92});
const green=new THREE.MeshStandardMaterial({color:0x64e9a2,emissive:0x15844f,emissiveIntensity:.72});
const cream=new THREE.MeshStandardMaterial({color:0xf2f7f8,metalness:.16,roughness:.42});
const trainBody=new THREE.MeshStandardMaterial({color:0xf1f5f6,metalness:.3,roughness:.34});
const coachBody=new THREE.MeshStandardMaterial({color:0xeaf1f4,metalness:.22,roughness:.4});
const vandeBlue=new THREE.MeshStandardMaterial({color:0x0574b8,metalness:.26,roughness:.34});
const glass=new THREE.MeshStandardMaterial({color:0x203a3a,metalness:.18,roughness:.2,emissive:0x091512,emissiveIntensity:.3});
const wood=new THREE.MeshStandardMaterial({color:0x594832,metalness:.04,roughness:.84});
const ballast=new THREE.MeshStandardMaterial({color:0x59614b,metalness:.02,roughness:.98});
const routeGlow=new THREE.MeshStandardMaterial({color:0xe4ae58,emissive:0x8e4e1a,emissiveIntensity:.45,metalness:.1,roughness:.46});
const vest=new THREE.MeshStandardMaterial({color:0xb84e2f,metalness:.08,roughness:.58});
function box(parent,mat,x,y,z,sx,sy,sz){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cyl(parent,mat,x,y,z,r1,r2,h,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function line(parent,points,mat,r=.035){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(16,points.length*8),r,6,false),mat);parent.add(m);return m;}
function ring(parent,mat,x,y,z,r,t=.035){const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,72),mat);m.position.set(x,y,z);parent.add(m);return m;}
function screenMaterial(title,rows,accent='#52d5eb'){
  const c=document.createElement('canvas');c.width=1024;c.height=640;const x=c.getContext('2d');
  x.fillStyle='#0b1b2a';x.fillRect(0,0,c.width,c.height);x.fillStyle='#12354b';x.fillRect(0,0,c.width,106);
  x.fillStyle=accent;x.fillRect(0,103,c.width,5);x.fillStyle='#eafaff';x.font='700 42px RailTelugu,Arial,sans-serif';x.fillText(title,42,68);
  x.font='600 26px RailTelugu,Arial,sans-serif';
  rows.forEach((row,i)=>{const y=164+i*91;x.fillStyle=i%2?'#112637':'#163247';x.fillRect(28,y-38,968,72);x.fillStyle=i===1?accent:'#e1f3fa';x.fillText(row,54,y+8);x.fillStyle='#59cce0';x.fillRect(760,y-8,178*(.52+(i%3)*.18),12);});
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,toneMapped:false});
}
function person(parent,x,z,shirt=vest,role='staff'){
  const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
  const skin=new THREE.MeshStandardMaterial({color:0x9a6045,roughness:.78}), hair=new THREE.MeshStandardMaterial({color:0x25231f,roughness:.92}), trouser=new THREE.MeshStandardMaterial({color:0x293a34,roughness:.8}), shoe=new THREE.MeshStandardMaterial({color:0x201f1c,roughness:.82});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.52,4,10),shirt);torso.position.y=1.12;torso.castShadow=true;g.add(torso);
  const hips=box(g,trouser,0,.75,0,.34,.28,.25);
  for(const s of [-1,1]){const leg=cyl(g,trouser,s*.105,.42,0,.065,.08,.48,10);leg.rotation.z=s*.05;box(g,shoe,s*.105,.13,.055,.13,.09,.26);
    const arm=cyl(g,shirt,s*.27,1.14,.01,.065,.08,.48,10);arm.rotation.z=s*.34;const hand=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),skin);hand.position.set(s*.37,.9,.03);g.add(hand);}
  const head=new THREE.Mesh(new THREE.SphereGeometry(.145,18,14),skin);head.position.set(0,1.58,0);head.castShadow=true;g.add(head);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.16,16,10,0,Math.PI*2,0,Math.PI*.32),role==='crew'?gold:hair);cap.position.set(0,1.66,0);g.add(cap);
  const hairline=box(g,hair,0,1.65,-.015,.24,.055,.25);hairline.scale.z=.72;
  const eyeWhite=new THREE.MeshStandardMaterial({color:0xf1e8d6,roughness:.55}),eyeDark=new THREE.MeshStandardMaterial({color:0x201a16,roughness:.62});
  for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.027,10,8),eyeWhite);eye.position.set(s*.052,1.592,.126);g.add(eye);const pupil=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),eyeDark);pupil.position.set(s*.052,1.59,.149);g.add(pupil);const ear=new THREE.Mesh(new THREE.SphereGeometry(.03,8,8),skin);ear.position.set(s*.14,1.57,0);g.add(ear);}
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.03,.085,5),skin);nose.rotation.x=Math.PI/2;nose.position.set(0,1.56,.144);g.add(nose);
  if(role==='crew'){const stripe=new THREE.MeshStandardMaterial({color:0xf1d24f,emissive:0x685b14,emissiveIntensity:.3,roughness:.4});box(g,stripe,0,1.19,.19,.34,.085,.025);}
  return g;
}
const world=new THREE.Group();scene.add(world);

// A fully modeled, editable rail and locomotive vocabulary; no image plates.
const track=new THREE.Group();world.add(track);
box(track,ballast,0,-.12,0,4.8,.18,46);
for(const x of [-.78,.78]){box(track,dark,x,-.005,0,.19,.18,44);box(track,steel,x,.075,0,.115,.08,44);}
for(let z=-21;z<=21;z+=.58){box(track,wood,0,-.035,z,2.35,.075,.14);box(track,gold,0,.006,z,2.12,.015,.035);}
const loco=new THREE.Group();world.add(loco);
const noseShape=new THREE.Shape();noseShape.moveTo(-.73,.4);noseShape.lineTo(-.73,1.15);noseShape.lineTo(-.58,1.34);noseShape.lineTo(.58,1.34);noseShape.lineTo(.73,1.15);noseShape.lineTo(.73,.4);noseShape.closePath();
const noseGeo=new THREE.ExtrudeGeometry(noseShape,{depth:3.18,steps:1,bevelEnabled:true,bevelSegments:3,bevelSize:.045,bevelThickness:.045});noseGeo.translate(0,0,-1.59);
const nose=new THREE.Mesh(noseGeo,trainBody);nose.castShadow=true;nose.receiveShadow=true;loco.add(nose);
box(loco,dark,0,.43,0,1.42,.22,2.96);
box(loco,vandeBlue,0,.4,1.61,1.18,.14,.14);
box(loco,vandeBlue,0,.67,1.63,.08,.2,.06);
box(loco,dark,0,1.37,.57,1.25,.12,1.28);
box(loco,glass,0,1.1,1.64,1.18,.42,.035);
box(loco,trainBody,0,1.08,1.68,.075,.36,.05);
for(const side of [-1,1]){
  box(loco,glass,side*.747,1.08,.74,.035,.29,.46);
  box(loco,glass,side*.747,1.08,.18,.035,.29,.46);
  box(loco,cream,side*.762,.62,0,.025,.075,2.8);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),cream);lamp.position.set(side*.42,.88,1.72);lamp.material=cream;loco.add(lamp);
  for(const z of [-.82,-.5,.7]){const handle=cyl(loco,gold,side*.77,.78,z,.025,.025,.24,8);handle.rotation.z=Math.PI/2;}
}
const headlightMat=new THREE.MeshStandardMaterial({color:0xffd58f,emissive:0xffa83e,emissiveIntensity:1.15,roughness:.28});
for(const side of [-1,1]){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),headlightMat);bulb.position.set(side*.44,.88,1.745);loco.add(bulb);}
const grilleMat=new THREE.MeshStandardMaterial({color:0x242a25,metalness:.24,roughness:.5});
for(let i=0;i<7;i++)box(loco,grilleMat,-.3+i*.1,.63,1.714,.028,.19,.018);
for(const x of [-.48,.48]){cyl(loco,dark,x,.29,1.71,.11,.11,.23,16);cyl(loco,steel,x,.29,1.84,.075,.075,.08,16);}
box(loco,dark,0,.25,1.88,.62,.18,.26);
for(const z of [-1,.9])for(const x of [-.72,.72]){const w=cyl(loco,dark,x,.29,z,.3,.3,.16,24);w.rotation.z=Math.PI/2;ring(loco,steel,x,.29,z,.21,.018);}
for(let i=0;i<4;i++){const car=new THREE.Group();box(car,coachBody,0,.77,0,1.43,.72,2.48);box(car,dark,0,1.15,.04,1.35,.12,2.36);box(car,vandeBlue,0,.52,0,1.45,.09,2.42);box(car,gold,0,.575,0,1.47,.025,2.42);for(const side of [-1,1])for(let k=0;k<6;k++){box(car,dark,side*.724,.93,-.91+k*.36,.035,.29,.25);box(car,glass,side*.746,.94,-.91+k*.36,.025,.23,.2);}for(let z of [-.76,.76])for(let x of [-.68,.68]){let w=cyl(car,dark,x,.29,z,.25,.25,.15,20);w.rotation.z=Math.PI/2;ring(car,steel,x,.29,z,.18,.014);}const badge=new THREE.Mesh(new THREE.PlaneGeometry(1.32,.22),screenMaterial('వందే భారత్',['స్వదేశీ · సెమీ హైస్పీడ్'],'#54d6ec'));badge.position.set(.751,.68,-.02);car.add(badge);car.position.set(0,0,-3.18-i*2.9);loco.add(car);}

const signals=[];
for(let i=0;i<4;i++){const g=new THREE.Group();world.add(g);box(g,dark,0,1.28,0,.17,2.55,.18);box(g,steel,0,.06,0,.48,.12,.44);box(g,dark,0,2.02,.13,.45,.84,.27);for(let q=0;q<3;q++){const lens=new THREE.Mesh(new THREE.SphereGeometry(.105,16,12),q===0?red:q===1?gold:green);lens.position.set(0,2.27-q*.25,.285);g.add(lens);const hood=cyl(g,dark,0,2.27-q*.25,.31,.15,.15,.08,18);hood.rotation.x=Math.PI/2;}const lamp=new THREE.Mesh(new THREE.SphereGeometry(.115,16,12),i===1?green:red);lamp.position.set(0,2.27,.29);g.add(lamp);signals.push(g);g.position.set(i%2?1.85:-1.85,0,-6+i*4.4);}
const trackSensors=new THREE.Group();world.add(trackSensors);
for(let i=0;i<4;i++){const z=-6+i*4.5;box(trackSensors,blue,0,.19,z,.38,.22,.54);box(trackSensors,gold,0,.31,z,.28,.035,.38);for(const side of [-1,1]){box(trackSensors,dark,side*.58,.17,z,.12,.16,.42);box(trackSensors,steel,side*.58,.27,z,.16,.035,.3);}}

// A clean route-map panel sits in the station architecture instead of floating arcs.
const routes=new THREE.Group();world.add(routes);
box(routes,dark,0,4.15,-7.48,5.95,2.82,.22);box(routes,gold,0,5.57,-7.48,5.98,.075,.24);
const mapTitle=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.22),screenMaterial('వందే భారత్',['స్వదేశీ రైలు సెట్','వేగం · భద్రత','ఆధునిక ప్రయాణం'],'#52d5eb'));
mapTitle.position.set(-1.6,4.14,-7.35);routes.add(mapTitle);
const mapPlate=new THREE.Mesh(new THREE.ShapeGeometry((()=>{const s=new THREE.Shape();s.moveTo(0,.88);s.lineTo(-.42,.78);s.lineTo(-.62,.45);s.lineTo(-.56,.16);s.lineTo(-.38,-.12);s.lineTo(-.32,-.44);s.lineTo(-.16,-.7);s.lineTo(-.05,-1.08);s.lineTo(.16,-.68);s.lineTo(.4,-.43);s.lineTo(.62,-.13);s.lineTo(.72,.18);s.lineTo(.55,.43);s.lineTo(.62,.7);s.lineTo(.31,.85);s.closePath();return s;})()),new THREE.MeshStandardMaterial({color:0x576c52,roughness:.8,metalness:.05,side:THREE.DoubleSide}));
mapPlate.scale.set(1.05,1.05,1);mapPlate.position.set(1.55,4.15,-7.33);mapPlate.castShadow=true;routes.add(mapPlate);
const routeNodes=new THREE.Group();routes.add(routeNodes);const nodeMat=new THREE.MeshStandardMaterial({color:0xffd17a,emissive:0x9b5520,emissiveIntensity:.8,metalness:.1,roughness:.38});
const nodePos=[[1.06,4.74,-7.22],[1.55,4.56,-7.22],[1.92,4.25,-7.22],[1.78,3.82,-7.22],[1.57,3.42,-7.22],[1.37,3.84,-7.22],[1.03,4.18,-7.22],[2.05,4.65,-7.22]];
const routeLinks=[[0,1],[1,2],[2,3],[3,4],[1,6],[6,5],[5,3],[2,7]];
for(const [a,b] of routeLinks)line(routes,[nodePos[a],nodePos[b]],routeGlow,.025);
for(const p of nodePos){const n=new THREE.Mesh(new THREE.SphereGeometry(.065,14,12),nodeMat);n.position.set(...p);n.castShadow=true;routeNodes.add(n);}

// Dispatch wall, layered status boards, occupancy ribbons and console desk.
const dispatch=new THREE.Group();world.add(dispatch);
box(dispatch,dark,0,3.75,-5.3,5.55,4.9,.48);
for(const x of [-2.75,2.75])box(dispatch,gold,x,3.75,-5.02,.08,4.94,.09);
const dispatchRows=['రైలు స్థితి  ·  సమయానికి','క్యాబ్ సంకేతం  ·  స్పష్టం','పట్టా స్థితి  ·  సురక్షితం','సమాచారం  ·  ప్రత్యక్షం'];
for(let i=0;i<3;i++){
  const x=-1.55+i*1.55;const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.46),screenMaterial(i===1?'కవచ్ పర్యవేక్షణ':'రైలు నియంత్రణ',dispatchRows,'#52d5eb'));panel.position.set(x,4.08,-5.035);dispatch.add(panel);
  box(dispatch,gold,x,4.85,-5.07,1.55,.045,.06);box(dispatch,gold,x,3.31,-5.07,1.55,.045,.06);
}
box(dispatch,gold,0,1.1,-2.2,8,.16,1.5);
for(let i=0;i<6;i++){box(dispatch,dark,-3.1+i*1.23,1.57,-2.6,.78,.12,.76);box(dispatch,blue,-3.1+i*1.23,1.66,-2.6,.55,.035,.48);const chair=new THREE.Group();dispatch.add(chair);box(chair,dark,-3.1+i*1.23,.56,-1.22,.52,.65,.17);cyl(chair,dark,-3.1+i*1.23,.23,-1.22,.055,.055,.48,10);if(i%2===0){const operator=person(dispatch,-3.1+i*1.23,.1,vest,'staff');operator.rotation.y=Math.PI;}}

const timeBoard=new THREE.Group();world.add(timeBoard);
box(timeBoard,dark,0,4.03,-7.48,5.45,3.2,.22);
box(timeBoard,gold,0,5.62,-7.48,5.48,.07,.24);
const trackingLabel=new THREE.Mesh(new THREE.PlaneGeometry(5.12,.54),screenMaterial('క్యాబ్‌లో కవచ్ సమాచారం',['సిగ్నల్ · అనుమతించిన వేగం · లక్ష్య దూరం'],'#52d5eb'));trackingLabel.position.set(0,5.18,-7.34);timeBoard.add(trackingLabel);
for(let lane=0;lane<4;lane++){const y=3.25+lane*.48;line(timeBoard,[[-2.32,y,-7.34],[2.32,y,-7.34]],new THREE.MeshStandardMaterial({color:0x477d70,emissive:0x153a32,emissiveIntensity:.35}),.026);}
const trainDots=[];
for(let i=0;i<12;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.075,14,12),i%4===0?gold:blue);dot.castShadow=true;timeBoard.add(dot);trainDots.push(dot);}
const scheduleStage=new THREE.Group();world.add(scheduleStage);
box(scheduleStage,dark,0,3.6,-6.2,5.75,4.35,.46);
box(scheduleStage,gold,0,5.8,-6.2,5.8,.1,.5);
const scheduleScreen=new THREE.Mesh(new THREE.PlaneGeometry(5.42,3.91),screenMaterial('కోచ్‌లో ప్రయాణ సౌకర్యాలు',['స్వయంచాలక తలుపులు  ·  మూసిన గ్యాంగ్‌వే','జీపీఎస్  ·  ప్రయాణికుల సమాచారం','సీసీటీవీ  ·  అత్యవసర టాక్‌బ్యాక్','శక్తిని ఆదా చేసే రీజెనరేటివ్ బ్రేకింగ్','సౌకర్యవంతమైన సీట్లు  ·  నిశ్శబ్ద ప్రయాణం'],'#52d5eb'));
scheduleScreen.position.set(0,3.63,-5.956);scheduleStage.add(scheduleScreen);
for(const x of [-2.82,2.82]){box(scheduleStage,gold,x,3.6,-6.2,.1,4.46,.52);box(scheduleStage,dark,x,1.2,-6.2,.24,2.35,.42);}
const scheduleBase=new THREE.Mesh(new THREE.BoxGeometry(6.5,.22,1.9),dark);scheduleBase.position.set(0,-.05,-5.7);scheduleBase.castShadow=true;scheduleStage.add(scheduleBase);

// Kavach sensor halos, radio marker and transparent protective boundary.
const safety=new THREE.Group();world.add(safety);
const shieldMat=new THREE.MeshBasicMaterial({color:0x35bfff,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false});
const shield=new THREE.Mesh(new THREE.SphereGeometry(2.25,40,28),shieldMat);shield.scale.set(1,1.18,1.55);safety.add(shield);
for(let i=0;i<3;i++)ring(safety,blue,0,.7,0,1.65+i*.32,.027);
const radio=cyl(safety,blue,0,2.1,-.4,.035,.035,.7,10);radio.position.z=-.5;
for(let i=0;i<3;i++){const arc=new THREE.Mesh(new THREE.TorusGeometry(.55+i*.35,.023,6,48,Math.PI),blue);arc.position.set(0,2.4,-.5);arc.rotation.x=Math.PI/2;safety.add(arc);}
const roofAntenna=new THREE.Group();loco.add(roofAntenna);cyl(roofAntenna,steel,0,1.48,-.1,.14,.12,.09,14);cyl(roofAntenna,gold,0,1.68,-.1,.025,.025,.34,10);for(let i=0;i<2;i++){const wave=new THREE.Mesh(new THREE.TorusGeometry(.22+i*.16,.016,6,36,Math.PI),gold);wave.position.set(0,1.67,-.1);wave.rotation.x=Math.PI/2;roofAntenna.add(wave);}

// Night maintenance vignette: inspectable track gauge and low work lights.
const crew=new THREE.Group();world.add(crew);
const crewShirts=[vest,new THREE.MeshStandardMaterial({color:0x566c4a,roughness:.8}),new THREE.MeshStandardMaterial({color:0xd08038,roughness:.75})];
for(let i=0;i<3;i++){const worker=person(crew,-1.8+i*1.8,.95,crewShirts[i],'crew');worker.rotation.y=(i-1)*.24;}
const cart=new THREE.Group();crew.add(cart);box(cart,gold,1.3,.58,2.2,.95,.22,.64);for(let x of [.95,1.65]){let w=cyl(cart,dark,x,.31,2.2,.16,.16,.1);w.rotation.z=Math.PI/2;}
for(let x of [-2.8,2.8]){const lamp=new THREE.PointLight(0xffc568,30,7);lamp.position.set(x,1.7,2);crew.add(lamp);cyl(crew,gold,x,1.15,2,.06,.06,.3,8);}
for(let i=0;i<5;i++){box(crew,steel,-1.3+i*.64,.19,1.85,.045,.045,.72);}

// Horizon architecture: station portal and distant city blocks.
const station=new THREE.Group();world.add(station);
for(let i=0;i<5;i++){let x=-4+i*2;box(station,steel,x,2.15,-8,.18,4.3,.22);box(station,gold,x,4.32,-8,.2,.12,3.7);box(station,cream,x,4.72,-8,.11,.16,3.62);}
box(station,dark,0,4.85,-8,9.4,.28,4.8);box(station,gold,0,4.68,-8,9.5,.09,4.9);
for(let i=0;i<4;i++){const light=new THREE.Mesh(new THREE.BoxGeometry(.75,.045,.3),cream);light.position.set(-3+i*2,4.62,-7.1);station.add(light);}
const stationSign=new THREE.Mesh(new THREE.PlaneGeometry(4.1,.82),screenMaterial('వందే భారత్ ఎక్స్‌ప్రెస్',['ప్లాట్‌ఫారమ్  ౨  ·  రాక  ·  ౦౮:౨౦'],'#52d5eb'));stationSign.position.set(0,3.46,-7.86);station.add(stationSign);
box(station,dark,0,3.46,-7.95,4.2,.9,.16);
const platformDisplay=new THREE.Mesh(new THREE.PlaneGeometry(2.75,1.05),screenMaterial('ప్రత్యక్ష రైలు సమాచారం',['వందే భారత్  ·  ప్లాట్‌ఫారమ్  ౨','రాక  ·  ౦౮:౨౦  ·  సమయానికి'],'#52d5eb'));platformDisplay.position.set(3.35,4.05,-7.74);platformDisplay.rotation.y=-.12;station.add(platformDisplay);
for(const x of [-3.7,3.7]){const cam=new THREE.Group();station.add(cam);box(cam,steel,x,4.25,-7.15,.24,.14,.26);box(cam,dark,x,4.25,-6.98,.22,.11,.12);const lens=new THREE.Mesh(new THREE.SphereGeometry(.045,12,10),gold);lens.position.set(x,4.25,-6.9);cam.add(lens);cam.rotation.z=x<0?.1:-.1;}
for(let i=0;i<12;i++){let h=.5+(i*37%17)/10;box(station,dark,-5+(i%6)*1.9,h/2-.2,-13-Math.floor(i/6)*1.5,1.05,h,.7);}
for(let i=0;i<4;i++){const passenger=person(station,-2.4+i*1.6,-3.7,i===1?vest:coachBody,'staff');passenger.scale.setScalar(.72);}

// A warm station environment, ballast shoulders and low-poly trees for scale.
const environment=new THREE.Group();world.add(environment);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(54,56),new THREE.MeshStandardMaterial({color:0x59604b,roughness:.98}));ground.receiveShadow=true;
ground.rotation.x=-Math.PI/2;ground.position.set(0,-.235,-1);environment.add(ground);
for(const side of [-1,1]){
  const platform=new THREE.Group();environment.add(platform);
  box(platform,cream,side*2.65,-.09,0,1.45,.2,42);
  box(platform,gold,side*2.08,.025,0,.08,.045,40);
  box(platform,cream,side*1.92,.024,0,.12,.038,40);
  for(let z=-20;z<20;z+=.48)box(platform,steel,side*2.08,.056,z,.045,.025,.19);
  for(let z=-15;z<=12;z+=9){
    box(platform,dark,side*3.18,1.7,z,.12,3.4,.12);
    box(platform,steel,side*3.18,3.42,z,.16,.12,.16);
    box(platform,gold,side*3.18,3.5,z,.44,.06,.44);
  }
  for(let j=0;j<6;j++){
    const z=-12+j*4.7,x=side*(5.1+(j%2)*.45),h=2.1+(j%3)*.22;
    cyl(environment,wood,x,h*.44,z,.13,.18,h*.88,8);
    const foliage=new THREE.MeshStandardMaterial({color:[0x536745,0x66784a,0x4d6342][j%3],roughness:.96});
    for(let k=0;k<5;k++){
      const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.82-(k%2)*.12,1),foliage);crown.castShadow=true;crown.receiveShadow=true;
      crown.position.set(x+(k%2?-.34:.34),h*.76+(k>1?.42:0),z+(k%3-1)*.24);environment.add(crown);
    }
  }
}

const catenary=new THREE.Group();world.add(catenary);
for(let z=-28;z<=-8;z+=7){
  for(const x of [-2.35,2.35]){box(catenary,steel,x,5.1,z,.1,4.1,.12);box(catenary,gold,x,7.15,z,.28,.08,.25);}
  line(catenary,[[-2.35,6.95,z],[0,7.18,z],[2.35,6.95,z]],steel,.035);
  line(catenary,[[-2.35,6.55,z],[2.35,6.55,z]],gold,.022);
}

const floorGrid=new THREE.GridHelper(48,38,0x8b744d,0x66583e);floorGrid.position.y=-.21;floorGrid.material.transparent=true;floorGrid.material.opacity=.16;world.add(floorGrid);
const stars=new THREE.Group();world.add(stars);
for(let i=0;i<22;i++){const x=((i*73)%101)/12-4.2,y=((i*29)%89)/16+1.5,z=-8-((i*47)%33);const dot=new THREE.Mesh(new THREE.SphereGeometry(.018+(i%3)*.006,6,5),gold);dot.position.set(x,y,z);stars.add(dot);}

const chapters=[
  {start:0,end:8,chapter:'వందే భారత్',mode:'map',cam:[0,3.6,10.8],look:[0,1.6,-1.4]},
  {start:8,end:20,chapter:'సెమీ హైస్పీడ్ రైలు',mode:'control',cam:[0,4.55,8.7],look:[0,3.35,-4.25]},
  {start:20,end:31,chapter:'కోచ్‌లో ఆధునిక సౌకర్యాలు',mode:'schedule',cam:[0,4.55,7.6],look:[0,3.72,-6]},
  {start:31,end:45,chapter:'సిగ్నళ్లు, ట్రాక్ పరికరాలు',mode:'signals',cam:[0,3.9,11.2],look:[0,1.35,-1.5]},
  {start:45,end:57,chapter:'క్యాబ్‌లో కవచ్',mode:'tracking',cam:[0,4.6,6.9],look:[0,3.35,-6]},
  {start:57,end:70,chapter:'భద్రత, శక్తి ఆదా',mode:'kavach',cam:[0,4.25,10.5],look:[0,1.3,-.6]},
  {start:70,end:82,chapter:'ఆధునిక ప్లాట్‌ఫారమ్',mode:'maintenance',cam:[0,3.35,10.8],look:[0,1,1]},
  {start:82,end:90,chapter:'వందే భారత్',mode:'final',cam:[0,3.7,10.9],look:[0,2,-2]}
];
const shotCuts=[0,4.5,8,13,17,20,25,31,38,42,45,51,57,62,67,70,76,82,86];
const viewOffsets=[[0,0,0],[-1.05,.24,.35],[.92,.34,-.3],[.1,.62,-.65],[-.72,.06,.15],[.68,.24,-.35]];
const captionLines=[
  [0,4,'ఇది వందే భారత్ — భారతదేశంలో రూపొందిన','వందే'],
  [4,8,'స్వయంచాలక సెమీ హైస్పీడ్ రైలు.','సెమీ'],
  [8,14,'కోచ్‌లలోనే మోటార్లు ఉండటంతో రైలు వేగంగా పుంజుకుంటుంది.','మోటార్లు'],
  [14,20,'మార్గం అనుమతిస్తే, నిర్వహణ వేగం గంటకు 160 కి.మీ.','160'],
  [20,25,'ఆటోమేటిక్ తలుపులు, మూసిన గ్యాంగ్‌వేలు—సులభమైన రాకపోక.','సులభమైన'],
  [25,31,'జీపీఎస్ సమాచారం, సౌకర్యవంతమైన సీట్లు ప్రయాణాన్ని మెరుగుపరుస్తాయి.','జీపీఎస్'],
  [31,37,'ట్రాక్ సర్క్యూట్లు, యాక్సిల్ కౌంటర్లు రైలును గుర్తిస్తాయి.','గుర్తిస్తాయి'],
  [37,41,'ఇంటర్‌లాకింగ్ సురక్షిత మార్గాన్ని ఎంచుకుంటుంది.','సురక్షిత'],
  [41,45,'కవచ్ అమలైన చోట ఆర్‌ఎఫ్‌ఐడి ట్యాగ్‌లు, రేడియో సంకేతాలు క్యాబ్‌కు చేరతాయి.','ఆర్‌ఎఫ్‌ఐడి'],
  [45,51,'క్యాబ్ డిస్‌ప్లే సిగ్నల్, లక్ష్య వేగం, దూరం చూపిస్తుంది.','డిస్‌ప్లే'],
  [51,57,'ప్రమాదంలో కవచ్ స్వయంచాలక బ్రేకుకు తోడ్పడుతుంది.','బ్రేకుకు'],
  [57,63,'బ్రేకింగ్ సమయంలో మోటార్లు విద్యుత్తును తిరిగి ఉత్పత్తి చేస్తాయి.','విద్యుత్తును'],
  [63,70,'వందే భారత్ స్లీపర్ సేవలు ఇప్పుడు సుదూర రాత్రి ప్రయాణాలకు అందుబాటులో ఉన్నాయి.','స్లీపర్'],
  [70,76,'ప్లాట్‌ఫారమ్ డిజిటల్ బోర్డులు రైలు, రాక సమయాన్ని చూపిస్తాయి.','డిజిటల్'],
  [76,82,'సీసీటీవీ, అగ్ని గుర్తింపు, టాక్‌బ్యాక్ ప్రయాణికుల భద్రతకు తోడ్పడతాయి.','భద్రతకు'],
  [82,86,'వేగం. సౌకర్యం. స్వదేశీ సాంకేతికత.','సాంకేతికత'],
  [86,90,'ఇదే ఆధునిక వందే భారత్ ప్రయాణం.','వందే']
];
let activeCaption=-2, captionWords=[];
function mix(a,b,t){return a+(b-a)*t;}
function selectChapter(t){return chapters.find(c=>t>=c.start&&t<c.end)||chapters.at(-1);}
function renderAt(raw){
  const t=Math.max(0,Math.min(89.999,Number(raw)||0)), c=selectChapter(t), p=(t-c.start)/(c.end-c.start);
  dispatch.visible=c.mode==='control'; timeBoard.visible=c.mode==='tracking';scheduleStage.visible=c.mode==='schedule';
  routes.visible=c.mode==='map'||c.mode==='final'; safety.visible=c.mode==='kavach'; crew.visible=c.mode==='maintenance';
  station.visible=['map','signals','maintenance','final'].includes(c.mode);
  stationSign.visible=c.mode==='map'||c.mode==='final';
  environment.visible=['map','signals','tracking','kavach','maintenance','final'].includes(c.mode);
  catenary.visible=['map','signals','kavach','maintenance','final'].includes(c.mode);
  track.visible=['signals','tracking','kavach','maintenance'].includes(c.mode);
  loco.visible=['map','signals','tracking','kavach','maintenance','final'].includes(c.mode);
  signals.forEach((s,i)=>{s.visible=c.mode==='signals'||(c.mode==='tracking'&&i<2);});
  trackSensors.visible=c.mode==='signals'||c.mode==='kavach';
  floorGrid.visible=false; stars.visible=false;
  let shot=0; for(let i=1;i<shotCuts.length;i++){if(t>=shotCuts[i])shot=i;else break;}
  const shotStart=shotCuts[shot],shotEnd=shotCuts[shot+1]??90,shotP=Math.max(0,Math.min(1,(t-shotStart)/(shotEnd-shotStart)));
  const composedUi=['schedule','control','tracking'].includes(c.mode);const current=composedUi?[0,0,0]:viewOffsets[shot%viewOffsets.length],previous=composedUi?[0,0,0]:viewOffsets[(shot-1+viewOffsets.length)%viewOffsets.length];
  const transition=Math.max(0,Math.min(1,(t-shotStart)/.34));const eased=transition*transition*(3-2*transition);
  const view=current.map((v,i)=>mix(previous[i],v,eased));const drift=Math.sin(shotP*Math.PI);
  camera.position.set(c.cam[0]+view[0]+drift*.2,c.cam[1]+view[1]+drift*.12,c.cam[2]+view[2]-drift*.56);
  camera.lookAt(c.look[0]+view[0]*.18+drift*.12,c.look[1]+view[1]*.1,c.look[2]+view[2]*.22-drift*.22);
  const trainZ=c.mode==='map'?mix(5,-1,p):c.mode==='final'?mix(3,-3,p):Math.sin(p*Math.PI*1.35)*2.2;
  loco.position.set(c.mode==='maintenance'?mix(-1.8,1.8,p):0,.06,trainZ);
  loco.rotation.y=c.mode==='map'||c.mode==='final'?-.035:0;
  signals.forEach((s,i)=>{s.position.z=-7+i*4.1;const lamp=s.children.find(o=>o.isMesh&&o.geometry.type==='SphereGeometry');if(lamp)lamp.material=(c.mode==='signals'&&i===Math.floor((t*1.2)%4))?green:(i===2?green:red);});
  trainDots.forEach((d,i)=>{const lane=i%4,group=Math.floor(i/4);const x=-2.18+((t*0.3+i*.63)%4.36);d.position.set(x,3.25+lane*.48,-7.29);d.scale.setScalar(group===0?1:.72);});
  safety.position.set(0,0,trainZ);shieldMat.opacity=.08+.055*(.5+.5*Math.sin(t*3));
  crew.rotation.y=Math.sin(p*Math.PI)*.08;
  routeNodes.rotation.y=Math.sin(p*Math.PI)*.025;
  scene.fog.density=c.mode==='maintenance'?.021:.015;
  renderer.render(scene,camera);
  const capIndex=captionLines.findIndex(s=>t>=s[0]&&t<s[1]), sub=document.getElementById('sub');
  if(!sub)return;
  const cap=captionLines[capIndex];
  sub.classList.toggle('on-bright',c.mode==='kavach'||c.mode==='maintenance'||c.mode==='final'||(c.mode==='map'&&t<4.2));
  sub.classList.toggle('on-final',c.mode==='final');
  const fade=cap?Math.min(1,(t-cap[0])/.12,(cap[1]-t)/.16):0;sub.style.opacity=Math.max(0,fade).toFixed(3);
  if(capIndex!==activeCaption){
    sub.replaceChildren(); captionWords=[]; activeCaption=capIndex;
    if(cap){const words=cap[2].split(/\s+/u);for(const word of words){
      const span=document.createElement('span');span.className='caption-word';
      const clean=word.replace(/[.,!?;:…]+$/u,'');if(clean===cap[3])span.classList.add('emphasis');
      span.textContent=word+' ';sub.appendChild(span);captionWords.push(span);
    }}
  }
  if(cap){const elapsed=t-cap[0];captionWords.forEach((span,i)=>{
    const progress=Math.max(0,Math.min(1,(elapsed-i*.08)/.14));
    span.style.opacity=progress.toFixed(3);
    span.style.filter=`blur(${((1-progress)*5).toFixed(2)}px)`;
  });}
}
window.addEventListener('hf-seek',e=>renderAt(e.detail.time));
window.__hf=window.__hf||{};window.__hf.buildReady=window.__hf.buildReady||{};window.__hf.buildReady['railway-world']=Promise.resolve();
renderAt(0);

