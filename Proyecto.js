
const $=id=>document.getElementById(id),g=9.8,XM=[.2,.4,.6,.8,1];
const f=(n,d)=>isFinite(n)?n.toFixed(d).replace(".",",").replace("-","−"):"—";
let m,L,h,td,vi,mu,muH,sn,th,a1,ve,a2,E,Tend,tau=0,run=false,last=0,sp=.5,autoMarkTimes=XM.map(()=>null);
const host=$("scene");

function parseEx(){const e=$("ex").value.trim().split(/[\s;]+/).map(s=>Number(s.replace(",",".")));return e.length===5&&e.every(x=>Number.isFinite(x)&&x>0)?e:null;}
function tMark(x){if(Math.abs(a2)<1e-9)return ve>0?x/ve:null;const d=ve*ve+2*a2*x;if(d<0)return null;const q=(-ve+Math.sqrt(d))/a2;return q>0?q:null;}
function calc(){
  m=Number($("m").value)/1000;L=Number($("L").value)/100;h=Number($("h").value)/100;vi=Number($("vi").value)/100;mu=Number($("mu").value);muH=Number($("mu_h").value);
  if(!(Number.isFinite(m)&&m>0&&Number.isFinite(L)&&L>0&&Number.isFinite(h)&&h>0&&h<L&&Number.isFinite(vi)&&vi>=0&&Number.isFinite(mu)&&mu>=0&&Number.isFinite(muH)&&muH>=0)){
    $("msg").textContent="Revisen los datos: masa, longitud y altura deben ser positivos (altura menor que la longitud); la velocidad inicial y los coeficientes de fricción no pueden ser negativos.";
    return false;
  }
  sn=h/L;th=Math.asin(sn);a1=g*sn-mu*g*Math.cos(th);
  if(a1<=0){$("msg").textContent="La aceleración en la rampa debe ser positiva. Revisen la altura y el coeficiente de fricción μ.";return false;}
  td=(-vi+Math.sqrt(vi*vi+2*a1*L))/a1;ve=vi+a1*td;
  E=parseEx();a2=-muH*g;
  const stopTime=a2<0&&ve>0?ve/-a2:Infinity,t1=tMark(1),modelSpan=t1!==null?t1:Math.min(stopTime,6),dataSpan=E?Math.max(...E):0;
  Tend=td+Math.max(modelSpan,dataSpan)+.4;
  $("msg").textContent=E?"":"Escriban exactamente 5 tiempos experimentales positivos para mostrarlos en la gráfica; el modelo continuará sin esos puntos.";
  return true;
}
function state(t){
  if(t<=td)return{ph:0,p:vi*t+.5*a1*t*t,v:vi+a1*t,x:0,a:a1};
  let q=t-td;const ts=a2<0?ve/-a2:1e9,st=q>=ts;if(st)q=ts;
  const x=ve*q+.5*a2*q*q;return{ph:1,p:L+x,v:st?0:ve+a2*q,x,a:st?0:a2};
}
function res(){
  const ae=g*sn,tesp=(-vi+Math.sqrt(vi*vi+2*ae*L))/ae,dif=(a1-ae)/ae*100,Feq=m*(g*sn-a1);
  const c=(t,v)=>"<tr><td>"+t+"</td><td>"+v+"</td></tr>";
  $("trm").innerHTML="<tr><th>Cálculo</th><th>Valor</th></tr>"+
    c("sen θ = h/L",f(sn,4)+" (θ = "+f(th*180/Math.PI,1)+"°)")+
    c("Aceleración del modelo en rampa",f(a1,3)+" m/s²")+
    c("Aceleración esperada sin resistencia (g·senθ)",f(ae,3)+" m/s²")+
    c("Diferencia con el modelo sin resistencia",f(dif,1)+" %")+
    c("Tiempo de descenso sin resistencia",f(tesp,2)+" s")+
    c("Tiempo de descenso del modelo",f(td,2)+" s")+
    c("Velocidad al pie de la rampa",f(ve,3)+" m/s")+
    c("Coeficiente de fricción en la rampa μ",f(mu,3))+
    c("Fuerza a lo largo de la rampa m·g·senθ",f(m*g*sn,4)+" N")+
    c("Fuerza de fricción en rampa m·μ·g·cosθ",f(Feq,4)+" N");
  $("thz").innerHTML="<tr><th>Cálculo</th><th>Valor</th></tr>"+
    c("Aceleración horizontal del modelo (−μ_h·g)",f(a2,3)+" m/s²")+
    c("Fuerza de fricción horizontal m·μ_h·g",f(m*Math.abs(a2),4)+" N")+
    c("Coeficiente de fricción horizontal μ_h",f(muH,3))+
    c("Velocidad inicial horizontal del modelo",f(ve,3)+" m/s")+
    c("Tiempo hasta detenerse",a2<0&&ve>0?f(ve/-a2,1)+" s":"—")+
    c("Distancia hasta detenerse",a2<0&&ve>0?f(ve*ve/(2*-a2),2)+" m":"—");
  const fila=(n,arr)=>"<tr><td>"+n+"</td>"+arr.map(v=>"<td>"+(v===null?"—":f(v,2))+"</td>").join("")+"</tr>";
  const mod=XM.map(tMark);
  $("tb").innerHTML="<tr><th>Marca (s desde el pie)</th>"+XM.map(x=>"<th>"+x*100+" cm</th>").join("")+"</tr>"+fila("Modelo",mod);
  $("nota").textContent="El modelo usa fricción constante: μ en la rampa y μ_h en la superficie horizontal. Los tiempos experimentales solo se muestran como puntos de comparación en la gráfica y no intervienen en el cálculo de las aceleraciones. La masa cambia las fuerzas, pero se cancela al calcular la aceleración con estos coeficientes.";
}
function live(){
  const S=state(tau),r=S.ph===0,N=m*g*(r?Math.cos(th):1);
  const Fr=r?m*(g*sn-a1):(S.v>0?m*Math.abs(a2):0);
  const c=(t,v)=>"<div>"+t+": <b>"+v+"</b></div>";
  $("live").innerHTML=c("Tramo",r?"rampa":"horizontal")+c("Tiempo en la rampa",f(Math.min(tau,td),2)+" s")+c("Tiempo en el tramo horizontal",f(Math.max(tau-td,0),2)+" s")+c("Posición en el tramo",f((r?S.p:S.x)*100,1)+" cm")+
    c("Velocidad",f(S.v,3)+" m/s")+c("Aceleración",f(S.a,3)+" m/s²")+c("Peso P = m·g",f(m*g,3)+" N")+c("Normal N",f(N,3)+" N")+
    (r?c("Fuerza m·g·senθ",f(m*g*sn,4)+" N"):"")+c("Fuerza resistiva Fr",f(Fr,4)+" N")+
    (contactTime!==null&&tau>=contactTime?'<div class="arrival">La pelota llegó al final de la pista</div>':"");
}
function renderAutoTimes(){
  $("autoTimes").innerHTML=XM.map((distance,i)=>{
    const crossing=tMark(distance),missed=tau>=visualEndTime&&(crossing===null||td+crossing>visualEndTime);
    const value=autoMarkTimes[i]!==null?f(autoMarkTimes[i],2)+" s":missed?"No alcanzada":"En espera";
    const cls=autoMarkTimes[i]!==null?"done":missed?"missed":"";
    return '<li class="'+cls+'"><span>'+Math.round(distance*100)+' cm</span><b>'+value+'</b></li>';
  }).join("");
}
function recordCrossings(previousTime,currentTime){
  let changed=false;
  XM.forEach((distance,i)=>{
    if(autoMarkTimes[i]!==null)return;
    const crossing=tMark(distance),crossingTime=crossing===null?Infinity:td+crossing;
    if(previousTime<crossingTime&&currentTime>=crossingTime){autoMarkTimes[i]=crossing;changed=true;}
  });
  if(changed)renderAutoTimes();
}
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.05,100);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xf4f8ff,0x7d8794,1.05));
const sun=new THREE.DirectionalLight(0xfff5e8,1.8);sun.position.set(-4,8,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-10;sun.shadow.camera.right=10;sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;sun.shadow.camera.near=.1;sun.shadow.camera.far=40;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight(0xb9dcff,.45);fill.position.set(5,4,-5);scene.add(fill);
const controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.target.set(0,.4,0);
let floorGrid=new THREE.GridHelper(16,64,0xaabbd0,0xd7e2ee);floorGrid.position.y=-.012;scene.add(floorGrid);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0xeaf1f8,roughness:.92,metalness:0}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;floor.receiveShadow=true;scene.add(floor);
const BALL_RADIUS=.065;
const ballGeo=new THREE.SphereGeometry(BALL_RADIUS,40,32),ballMat=new THREE.MeshPhysicalMaterial({color:0xd92532,roughness:.16,metalness:.16,clearcoat:.9,clearcoatRoughness:.1});
const envCanvas=document.createElement("canvas");envCanvas.width=512;envCanvas.height=256;
const envCtx=envCanvas.getContext("2d"),envGradient=envCtx.createLinearGradient(0,0,0,256);
envGradient.addColorStop(0,"#ffffff");envGradient.addColorStop(.42,"#c9e2ff");envGradient.addColorStop(1,"#425d80");envCtx.fillStyle=envGradient;envCtx.fillRect(0,0,512,256);
const envTexture=new THREE.CanvasTexture(envCanvas);envTexture.mapping=THREE.EquirectangularReflectionMapping;envTexture.encoding=THREE.sRGBEncoding;
const pmrem=new THREE.PMREMGenerator(renderer);pmrem.compileEquirectangularShader();
const envMap=pmrem.fromEquirectangular(envTexture).texture;ballMat.envMap=envMap;ballMat.needsUpdate=true;envTexture.dispose();pmrem.dispose();
const ball=new THREE.Mesh(ballGeo,ballMat);ball.castShadow=true;scene.add(ball);
const rampMat=new THREE.MeshStandardMaterial({color:0x986331,roughness:.72,metalness:.02}),trackMat=new THREE.MeshPhysicalMaterial({color:0x416b8a,roughness:.48,metalness:.04,clearcoat:.12}),wallMat=new THREE.MeshStandardMaterial({color:0x354c63,roughness:.54,metalness:.12}),railMat=new THREE.MeshStandardMaterial({color:0x77583e,roughness:.62}),markMat=new THREE.MeshStandardMaterial({color:0x26384c,roughness:.55});
const shadowCanvas=document.createElement("canvas");shadowCanvas.width=128;shadowCanvas.height=128;
const shctx=shadowCanvas.getContext("2d"),shGrad=shctx.createRadialGradient(64,64,5,64,64,62);
shGrad.addColorStop(0,"rgba(20,35,55,.34)");shGrad.addColorStop(1,"rgba(20,35,55,0)");shctx.fillStyle=shGrad;shctx.fillRect(0,0,128,128);
const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,opacity:.8}));contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=.122;scene.add(contactShadow);
let rampMesh=null,trackMesh=null,stopWall=null,jointMesh=null,railMeshes=[],trackMarks=[],timeMarkers=[],forceArrows={},componentArrows=[],auxArrows=[],trail=[],ghosts=[],trailLine=null,ballTravel=0,prevPoint=null,strobeAt=0,targetCamera=null,trackLength=1.2,trackContactX=1.13,contactTime=null,visualEndTime=0;
function makeLabel(text){
 const c=document.createElement("canvas");c.width=512;c.height=192;const x=c.getContext("2d");x.fillStyle="rgba(255,255,255,.88)";x.beginPath();x.moveTo(28,8);x.lineTo(484,8);x.quadraticCurveTo(504,8,504,28);x.lineTo(504,164);x.quadraticCurveTo(504,184,484,184);x.lineTo(28,184);x.quadraticCurveTo(8,184,8,164);x.lineTo(8,28);x.quadraticCurveTo(8,8,28,8);x.fill();x.fillStyle="#172b4d";x.font="700 76px system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(text,256,98);
 const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}),s=new THREE.Sprite(mat);s.scale.set(.3,.112,1);return s;
}
function roundedBoxGeometry(w,h,d,r){
 const rad=Math.min(r,w/4,h/4),s=new THREE.Shape();s.moveTo(-w/2+rad,-h/2);s.lineTo(w/2-rad,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+rad);s.lineTo(w/2,h/2-rad);s.quadraticCurveTo(w/2,h/2,w/2-rad,h/2);s.lineTo(-w/2+rad,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-rad);s.lineTo(-w/2,-h/2+rad);s.quadraticCurveTo(-w/2,-h/2,-w/2+rad,-h/2);
 const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.008,bevelThickness:.008,curveSegments:5});geo.translate(0,0,-d/2);return geo;
}
function disposeObject(o){if(!o)return;scene.remove(o);if(o.geometry&&o.geometry!==ballGeo)o.geometry.dispose();if(o.material){const dispose=m=>{if(m.map)m.map.dispose();m.dispose();};if(Array.isArray(o.material))o.material.forEach(dispose);else dispose(o.material);}}
function clearDynamic(){
 if(rampMesh)disposeObject(rampMesh);if(trackMesh)disposeObject(trackMesh);if(stopWall)disposeObject(stopWall);if(jointMesh)disposeObject(jointMesh);
 railMeshes.forEach(disposeObject);railMeshes=[];
 trackMarks.forEach(disposeObject);timeMarkers.forEach(disposeObject);trackMarks=[];timeMarkers=[];
 Object.keys(forceArrows).forEach(k=>disposeArrow(forceArrows[k]));forceArrows={};
 componentArrows.forEach(disposeArrow);componentArrows=[];auxArrows.forEach(disposeArrow);auxArrows=[];
 ghosts.forEach(disposeObject);ghosts=[];trail=[];if(trailLine){disposeObject(trailLine);trailLine=null;}ballTravel=0;prevPoint=null;strobeAt=0;
}
function disposeArrow(o){scene.remove(o);o.children.forEach(c=>{if(c.geometry)c.geometry.dispose();if(c.material){if(c.material.map)c.material.map.dispose();c.material.dispose();}});}
function makeArrow(name,color,dashed){
 const obj=new THREE.Group(),lineMat=dashed?new THREE.LineDashedMaterial({color,dashSize:.08,gapSize:.05,linewidth:1.5}):new THREE.LineBasicMaterial({color});
 const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.BufferAttribute(new Float32Array(6),3));const shaft=new THREE.Line(geom,lineMat);obj.add(shaft);
 const head=new THREE.Mesh(new THREE.ConeGeometry(.025,.07,10),new THREE.MeshStandardMaterial({color,roughness:.5}));obj.add(head);const label=makeLabel(name);obj.add(label);obj.userData={shaft,head,label,color,dashed,name};scene.add(obj);return obj;
}
function setArrow(obj,origin,dir,length){
 const d=dir.clone().normalize(),len=Math.max(.07,length),end=origin.clone().addScaledVector(d,len),data=obj.userData;
 const pos=data.shaft.geometry.attributes.position;pos.setXYZ(0,origin.x,origin.y,origin.z);pos.setXYZ(1,end.x,end.y,end.z);pos.needsUpdate=true;data.shaft.geometry.computeBoundingSphere();data.shaft.computeLineDistances();
 data.head.position.copy(end);data.head.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);data.head.visible=!data.dashed||len>.12;
 data.label.position.copy(end).addScaledVector(d,.13);data.shaft.visible=true;data.label.visible=true;
}
function buildScene(){
 clearDynamic();
 const angle=Math.asin(h/L),len=L,horizontal=len*Math.cos(angle),drop=len*Math.sin(angle),radius=BALL_RADIUS;
 const stopDistance=a2<0&&ve>0?ve*ve/(2*-a2):0;
 trackLength=Math.min(5,Math.max(1.2,stopDistance+.25));trackContactX=trackLength-.07;
 const top=new THREE.Vector3(-horizontal,.12+drop,0),foot=new THREE.Vector3(0,.12,0),normal=new THREE.Vector3(Math.sin(angle),Math.cos(angle),0);
 const center=top.clone().add(foot).multiplyScalar(.5).addScaledVector(normal,-.04);
 rampMesh=new THREE.Mesh(roundedBoxGeometry(len,.08,.48,.025),rampMat);rampMesh.position.copy(center);rampMesh.rotation.z=-angle;rampMesh.castShadow=true;rampMesh.receiveShadow=true;scene.add(rampMesh);
 trackMesh=new THREE.Mesh(roundedBoxGeometry(trackLength,.08,.48,.025),trackMat);trackMesh.position.set(trackLength/2,.08,0);trackMesh.castShadow=true;trackMesh.receiveShadow=true;scene.add(trackMesh);
 const railHeight=.07,railOffset=.205;
 [-1,1].forEach(side=>{
  const rampRail=new THREE.Mesh(roundedBoxGeometry(len,railHeight,.025,.006),railMat);
  rampRail.position.copy(center).addScaledVector(normal,.04+railHeight/2);rampRail.position.z=side*railOffset;rampRail.rotation.z=-angle;rampRail.castShadow=true;scene.add(rampRail);railMeshes.push(rampRail);
  const trackRail=new THREE.Mesh(roundedBoxGeometry(trackLength,railHeight,.025,.006),railMat);
  trackRail.position.set(trackLength/2,.12+railHeight/2,side*railOffset);trackRail.castShadow=true;scene.add(trackRail);railMeshes.push(trackRail);
 });
 jointMesh=new THREE.Mesh(new THREE.BoxGeometry(.025,.008,.46),new THREE.MeshStandardMaterial({color:0x71879a,metalness:.35,roughness:.35}));jointMesh.position.set(0,.124,0);jointMesh.castShadow=true;scene.add(jointMesh);
 stopWall=new THREE.Mesh(roundedBoxGeometry(.07,.22,.52,.025),wallMat);stopWall.position.set(trackLength-.015,.23,0);stopWall.castShadow=true;stopWall.receiveShadow=true;scene.add(stopWall);
 const gridSpan=Math.min(40,Math.max(12,trackLength+horizontal+3));if(floorGrid){scene.remove(floorGrid);floorGrid.geometry.dispose();if(Array.isArray(floorGrid.material))floorGrid.material.forEach(x=>x.dispose());else floorGrid.material.dispose();}
 floorGrid=new THREE.GridHelper(gridSpan,Math.max(24,Math.round(gridSpan*4)),0xaabbd0,0xd7e2ee);floorGrid.position.y=-.012;scene.add(floorGrid);
 const tickGeo=new THREE.BoxGeometry(.012,.006,.46);
 XM.forEach((x,i)=>{const tick=new THREE.Mesh(tickGeo,markMat);tick.position.set(x,.123,0);scene.add(tick);trackMarks.push(tick);const label=makeLabel((x*100)+" cm");label.position.set(x,.29,.12);scene.add(label);trackMarks.push(label);
   const marker=new THREE.Mesh(new THREE.SphereGeometry(.018,16,12),new THREE.MeshStandardMaterial({color:0xfb8c00,emissive:0x512000,emissiveIntensity:.3,roughness:.35}));marker.position.set(x,.14,-.16);marker.castShadow=true;scene.add(marker);timeMarkers.push(marker);});
 const rock=new THREE.Mesh(new THREE.SphereGeometry(.025,12,10),new THREE.MeshStandardMaterial({color:0x546e7a,roughness:.6}));rock.position.set(-horizontal,.12+drop+.05,0);scene.add(rock);trackMarks.push(rock);
 ["P","N","parallel","Fr"].forEach((key)=>{forceArrows[key]=makeArrow(key==="parallel"?"F∥":key, key==="P"?0xab47bc:key==="N"?0x43a047:key==="parallel"?0xfb8c00:0x37474f,false);});
 if($("componentsOn").checked){componentArrows=[makeArrow("mg senθ",0x00897b,true),makeArrow("mg cosθ",0x5c6bc0,true)];}
 if($("velocityOn").checked)auxArrows.push(makeArrow("v",0x1e88e5,true));
 if($("accelerationOn").checked)auxArrows.push(makeArrow("a",0x8e24aa,true));
 ghosts=[];
 const span=Math.max(1.4,len+trackLength+1);camera.far=Math.max(100,span*4);camera.updateProjectionMatrix();camera.position.set(-span*.3,span*.38,span*.65);controls.target.set((trackLength-horizontal)*.34,.4,0);camera.lookAt(controls.target);targetCamera=null;controls.update();
 const stopTime=a2<0&&ve>0?td+ve/-a2:Infinity;
 contactTime=null;
 if(trackContactX>0){
  let q=null;
  if(Math.abs(a2)<1e-9){if(ve>0)q=trackContactX/ve;}
  else{const disc=ve*ve+2*a2*trackContactX;if(disc>=0){const candidate=(-ve+Math.sqrt(disc))/a2;if(candidate>0)q=candidate;}}
  if(q!==null&&isFinite(q))contactTime=td+q;
 }
 visualEndTime=Math.min(stopTime,contactTime===null?Infinity:contactTime);
 if(!isFinite(visualEndTime))visualEndTime=Tend;
 visualEndTime=Math.max(0,visualEndTime);
 ball.position.copy(pointAt(0));prevPoint=ball.position.clone();renderTheme();
}
function pointAt(t){
 const S=state(t),ang=th,radius=BALL_RADIUS;
 if(S.ph===0){const along=Math.max(0,Math.min(L,S.p));return new THREE.Vector3(-L*Math.cos(ang)+along*Math.cos(ang)+radius*Math.sin(ang),.12+L*Math.sin(ang)-along*Math.sin(ang)+radius*Math.cos(ang),0);}
 const x=Math.max(0,Math.min(trackContactX,S.x)),blend=Math.min(1,x/.07);
 return new THREE.Vector3(x+radius*Math.sin(ang)*(1-blend),.12+radius*(Math.cos(ang)*(1-blend)+blend),0);
}
function renderTheme(){
 const dark=getComputedStyle(document.documentElement).colorScheme==="dark";
 scene.background=null;host.style.background=dark?"linear-gradient(180deg,#26374d,#172334)":"linear-gradient(180deg,#dceeff,#f6faff)";floor.material.color.set(dark?0x252f3d:0xeaf1f8);floorGrid.material.color.set(dark?0x72849b:0xc9d9e9);
}
function updateForces(S){
 const ramp=S.ph===0,dir=ramp?new THREE.Vector3(Math.cos(th),-Math.sin(th),0):new THREE.Vector3(1,0,0),normal=new THREE.Vector3(-dir.y,dir.x,0),origin=ball.position.clone().add(new THREE.Vector3(0,0,.13)),flag=key=>{const el=document.querySelector('[data-force="'+key+'"]');return !el||el.checked;};
 const specs={P:[new THREE.Vector3(0,-1,0),m*g],N:[normal,ramp?m*g*Math.cos(th):m*g],parallel:[dir,ramp?m*g*sn:0],Fr:[dir.clone().negate(),ramp?Math.abs(m*(g*sn-a1)):(S.v>0&&a2<0?m*Math.abs(a2):0)]};
 Object.keys(forceArrows).forEach(key=>{const [d,F]=specs[key],obj=forceArrows[key];obj.visible=flag(key)&&(key!=="parallel"||ramp)&&(key!=="Fr"||F>0);if(obj.visible)setArrow(obj,origin,d,Math.max(.07,F*(.28/(m*g))));});
 if(componentArrows.length){componentArrows[0].visible=ramp;componentArrows[1].visible=ramp;if(ramp){setArrow(componentArrows[0],origin,dir,Math.max(.07,m*g*sn*(.28/(m*g))));setArrow(componentArrows[1],origin,normal,m*g*Math.cos(th)*(.28/(m*g)));}}
 const v=auxArrows.find(o=>o.userData.name==="v");if(v){v.visible=S.v>0;if(v.visible)setArrow(v,origin,dir,Math.max(.08,S.v*.22));}
 const a=auxArrows.find(o=>o.userData.name==="a");if(a){a.visible=Math.abs(S.a)>.001;if(a.visible)setArrow(a,origin,S.a<0?dir.clone().negate():dir,Math.max(.08,Math.abs(S.a)*.08));}
}
function updateScene(){
 const p=pointAt(tau),S=state(tau),d=p.clone().sub(ball.position);
 if(prevPoint&&d.length()>0){ballTravel+=d.length();ball.rotateOnWorldAxis(new THREE.Vector3(0,0,1),-d.length()/BALL_RADIUS);if($("trailOn").checked){trail.push(p.clone());if(trail.length>100)trail.shift();}}
 ball.position.copy(p);contactShadow.position.copy(p).add(new THREE.Vector3(-Math.sin(S.ph===0?th:0)*BALL_RADIUS,Math.cos(S.ph===0?th:0)*-BALL_RADIUS,0));contactShadow.position.y+=.002;contactShadow.rotation.z=S.ph===0?-th:0;prevPoint=p.clone();updateForces(S);
 timeMarkers.forEach((marker,i)=>{const t=E&&E[i]!=null?E[i]:tMark(XM[i]);const passed=t!==null&&tau>=td+t;marker.material.emissiveIntensity=passed?1.8:.3;marker.scale.setScalar(passed?1.35:1);});
 if($("trailOn").checked&&trail.length>1){if(!trailLine){const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.BufferAttribute(new Float32Array(300),3));trailLine=new THREE.Points(geom,new THREE.PointsMaterial({color:0x42a5f5,size:.035,transparent:true,opacity:.65,vertexColors:true}));trailLine.geometry.setAttribute("color",new THREE.BufferAttribute(new Float32Array(300),3));scene.add(trailLine);}const pos=trailLine.geometry.attributes.position,col=trailLine.geometry.attributes.color;trail.forEach((v,i)=>{pos.setXYZ(i,v.x,v.y,v.z);const fade=(i+1)/trail.length;col.setXYZ(i,.15*fade,.55*fade,1*fade);});trailLine.geometry.setDrawRange(0,trail.length);pos.needsUpdate=true;col.needsUpdate=true;trailLine.geometry.computeBoundingSphere();}else if(trailLine){disposeObject(trailLine);trailLine=null;}
 if($("strobeOn").checked){if(tau>=strobeAt){const ghost=new THREE.Mesh(ballGeo,new THREE.MeshStandardMaterial({color:0x42a5f5,transparent:true,opacity:.28,roughness:.35}));ghost.position.copy(p);scene.add(ghost);ghosts.push(ghost);strobeAt=tau+.25;}ghosts.forEach((o,i)=>{o.material.opacity=Math.max(.03,.28-(ghosts.length-1-i)*.018);});while(ghosts.length>14)disposeObject(ghosts.shift());}
 else if(ghosts.length){ghosts.forEach(disposeObject);ghosts=[];}
 if($("follow").checked)controls.target.lerp(p,.12);
 if(targetCamera){camera.position.lerp(targetCamera.position,.09);controls.target.lerp(targetCamera.target,.09);if(camera.position.distanceTo(targetCamera.position)<.01)targetCamera=null;}
}
function setView(which){
 const span=Math.max(1.4,L+trackLength+1),d=which==="top"?new THREE.Vector3(0,span*1.1,.01):which==="side"?new THREE.Vector3(0,span*.38,span*1.05):new THREE.Vector3(-span*.5,span*.5,span*.95);
 const target=new THREE.Vector3((trackLength-L*Math.cos(th))*.34,.4,0),pos=target.clone().add(d);targetCamera={position:pos,target};$("follow").checked=false;
 camera.far=Math.max(100,span*4);camera.updateProjectionMatrix();
}
function resizeScene(){const w=host.clientWidth,hgt=host.clientHeight;if(!w||!hgt)return;renderer.setSize(w,hgt,false);camera.aspect=w/hgt;camera.updateProjectionMatrix();}
let renderActive=true,rafId=0;
function setup(c){const dpr=devicePixelRatio||1,w=c.clientWidth,hh=c.clientHeight;
  if(c.width!==Math.round(w*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(hh*dpr);}
  const x=c.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,hh);return[x,w,hh];}
function plot(id,fn,T,pts,ymax,tc){
  const[k2,w,hh]=setup($(id)),l=44,r=10,tp=10,b=26,X=t=>l+t/T*(w-l-r),Y=y=>hh-b-Math.min(Math.max(y,0)/ymax,1.05)*(hh-b-tp);
  k2.font="12px system-ui,sans-serif";k2.lineWidth=1;
  for(let i=0;i<=4;i++){const y=ymax*i/4;k2.strokeStyle=css("--bd");k2.beginPath();k2.moveTo(l,Y(y));k2.lineTo(w-r,Y(y));k2.stroke();
    k2.fillStyle=css("--mut");k2.textAlign="right";k2.fillText(f(y,ymax>10?0:2),l-6,Y(y)+4);
    k2.textAlign="center";k2.fillText(f(T*i/4,1),X(T*i/4),hh-10);}
  k2.strokeStyle=css("--b");k2.lineWidth=2.5;k2.beginPath();
  for(let i=0;i<=200;i++){const t=T*i/200;i?k2.lineTo(X(t),Y(fn(t))):k2.moveTo(X(t),Y(fn(t)));}k2.stroke();
  k2.fillStyle="#fb8c00";pts.forEach(p=>{k2.beginPath();k2.arc(X(p[0]),Y(p[1]),4,0,7);k2.fill();});
  const t=Math.min(tc,T);k2.strokeStyle=css("--a");k2.lineWidth=1.5;k2.beginPath();k2.moveTo(X(t),tp);k2.lineTo(X(t),hh-b);k2.stroke();
  k2.fillStyle=css("--a");k2.beginPath();k2.arc(X(t),Y(fn(t)),5,0,7);k2.fill();
}
function graf(){
  const Th=Tend-td,t1=Math.min(tau,td),t2=Math.max(tau-td,0);
  plot("gv1",t=>state(t).v,td,[[0,vi],[td,ve]],Math.max(ve,vi,.05)*1.15,t1);
  plot("gv2",t=>state(td+t).v,Th,[[0,ve]],Math.max(ve,.05)*1.15,t2);
  plot("gp2",t=>state(td+t).x*100,Th,E?E.map((t,i)=>[t,XM[i]*100]):[],100,t2);
  
}
function all(){graf();live();}
function loop(ts){
  rafId=0;
  if(document.hidden){renderActive=false;return;}
  renderActive=true;
  if(run){
    const previousTime=tau,nextTime=tau+Math.min((ts-last)/1000,.05)*sp;
    tau=Math.min(nextTime,visualEndTime);last=ts;recordCrossings(previousTime,tau);
    if(nextTime>=visualEndTime){run=false;$("go").textContent="Iniciar";}
    all();
  }
  updateScene();controls.update();renderer.render(scene,camera);rafId=requestAnimationFrame(loop);
}
function reset(){tau=0;run=false;autoMarkTimes=XM.map(()=>null);$("go").textContent="Iniciar";all();renderAutoTimes();}
function actualizar(){
  if(!calc()){run=false;$("go").textContent="Iniciar";return;}
  res();buildScene();resizeScene();reset();
}
$("go").onclick=()=>{
  if(run){run=false;$("go").textContent="Continuar";return;}
  if(tau>=visualEndTime){tau=0;autoMarkTimes=XM.map(()=>null);all();renderAutoTimes();}
  run=true;$("go").textContent="Pausar";last=performance.now();
};
$("rs").onclick=reset;$("up").onclick=actualizar;
["m","L","h","vi","mu","mu_h"].forEach(id=>$(id).addEventListener("change",actualizar));
$("sp").oninput=()=>{sp=+$("sp").value;$("os").textContent=f(sp,1);};
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));
$("componentsOn").onchange=$("velocityOn").onchange=$("accelerationOn").onchange=()=>{buildScene();resizeScene();};
addEventListener("resize",()=>{resizeScene();graf();});
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(rafId)cancelAnimationFrame(rafId);rafId=0;renderActive=false;}else if(!rafId){last=performance.now();renderActive=true;rafId=requestAnimationFrame(loop);}});
const darkQuery=matchMedia("(prefers-color-scheme: dark)");if(darkQuery.addEventListener)darkQuery.addEventListener("change",()=>{renderTheme();all();});else darkQuery.addListener(()=>{renderTheme();all();});
actualizar();
resizeScene();rafId=requestAnimationFrame(loop);
