import {say} from './language.js';
// The opening scene. The logo's pill stands in the mist as a shell of stone blocks with
// gold light behind the seams. Scrolling breaks the shell, and the same blocks land as
// the DCF towers. One full block stands for VND 2,000 billion, so towers can be counted.
// three.js is loaded only when the scene is needed.
const TOWER_X=[-9,-5.5,-2,1.5,5];
const TERMINAL_X=10;
const BLOCK_COUNT=176;
export const blockValue=2000;
// The first blocks belong to the five years. The rest are kept for the terminal value.
const YEAR_BLOCKS=8;
const TERMINAL_BLOCKS=BLOCK_COUNT-YEAR_BLOCKS*5;

export function towerHeights(model,frame){
  return {
    years:model.forecast.map(r=>(r.fcff+(r.pv-r.fcff)*frame.discount)/blockValue),
    ghosts:model.forecast.map(r=>r.fcff/blockValue),
    terminal:model.terminalPV/blockValue*frame.value
  };
}
// How much of block k is filled in a tower of this height.
export function blockFill(height,k){return Math.min(1,Math.max(0,height-k));}
export const towerCapacity={year:YEAR_BLOCKS,terminal:TERMINAL_BLOCKS};

let threeLoading;
function loadThree(){
  if(window.THREE)return Promise.resolve(window.THREE);
  threeLoading??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='./vendor/three.custom.min.js?v=2';
    script.onload=()=>resolve(window.THREE);
    script.onerror=()=>{threeLoading=null;reject(new Error('three.js could not be loaded'));};
    document.head.append(script);
  });
  return threeLoading;
}

// Repeatable pseudo-random numbers keep the scene identical on every visit.
function seeded(seed){
  return ()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
}
const between=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u);};

const NOISE=`
  float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float rock(vec3 p){return n3(p)*.5+n3(p*2.1+7.)*.27+n3(p*4.7+3.)*.15+n3(p*10.3)*.08;}
  vec3 roughen(vec3 view,vec3 normal,float height,float amount){
    vec3 dx=dFdx(view),dy=dFdy(view),a=cross(dy,normal),b=cross(normal,dx);
    float d=dot(dx,a);
    vec3 g=sign(d)*(dFdx(height)*a+dFdy(height)*b);
    return normalize(abs(d)*normal-g*amount);
  }`;

function buildBlocks(T,canvas,hud){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;
  const scene=new T.Scene();
  const mist=new T.Color('#454440');
  scene.fog=new T.FogExp2(mist,.01);
  const camera=new T.PerspectiveCamera(32,1,1,1200);

  // A small studio of light panels gives the gold something to reflect.
  const studio=new T.Scene();
  studio.background=new T.Color('#191712');
  const panel=(w,h,x,y,z,color,power)=>{
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide}));
    m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m);
  };
  panel(9,16,-15,7,9,'#fff6e2',6.5);
  panel(3,20,15,4,5,'#ffe7b4',8);
  panel(30,10,0,17,-3,'#f4ecdc',3.6);
  panel(40,6,0,-9,14,'#6b4a10',1.1);
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(studio,.03).texture;
  scene.environmentIntensity=1;
  const sun=new T.DirectionalLight('#fff8ea',2.5);
  sun.castShadow=true;
  sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
  scene.add(sun,sun.target);

  const glow={hearth:{value:1},towers:{value:0},time:{value:0}};

  // Stone turns to gold, one block at a time, as each lands in a tower.
  const skin=new T.MeshStandardMaterial({color:'#ffffff',metalness:0,roughness:1});
  skin.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,glow);
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      attribute float gilt,seed;varying float vGilt,vSeed;varying vec3 vSpot,vWorld,vOut,vUnit;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vGilt=gilt;vSeed=seed;vUnit=position;vSpot=position*size+seed*31.;
        vWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        vOut=normalize(mat3(instanceMatrix)*(normal/max(size*size,vec3(1e-6))));`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float vGilt,vSeed;varying vec3 vSpot,vWorld,vOut,vUnit;uniform float hearth;${NOISE}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        float grit=rock(vSpot*1.35);
        vec3 a=abs(vUnit)*2.;
        float rim=smoothstep(.8,1.,max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z))));
        float snow=smoothstep(.25,.9,vOut.y+grit*.7-.2);
        vec3 stone=mix(vec3(.082,.081,.078),vec3(.25,.247,.237),grit)*(.82+.36*fract(vSeed*7.3));
        stone=mix(stone,vec3(.6,.595,.575),max(snow*.72,rim*.3*grit));
        diffuseColor.rgb=mix(stone,vec3(1.,.63,.08)*(.9+.2*grit),vGilt);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.94,.3+.2*grit,vGilt);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vGilt;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=roughen(-vViewPosition,normal,grit,mix(1.05,.16,vGilt));`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        vec3 inward=normalize(vec3(-vWorld.x,min(0.,11.6-vWorld.y),-vWorld.z));
        float reach=length(vec3(vWorld.x,max(0.,vWorld.y-11.6),vWorld.z));
        float lit=pow(max(0.,dot(normalize(vOut),inward)*.62+.34),1.7)*exp(-max(0.,reach-2.6)*.62);
        totalEmissiveRadiance+=vec3(1.,.62,.13)*lit*hearth*(1.-vGilt)*7.+vec3(1.,.6,.08)*vGilt*(.07+.1*max(0.,vOut.y));`);
  };
  const brick=new T.RoundedBoxGeometry(1,1,1,3,.075);
  const rand=seeded(29);
  const gilt=new T.InstancedBufferAttribute(new Float32Array(BLOCK_COUNT),1).setUsage(T.DynamicDrawUsage);
  const seeds=new T.InstancedBufferAttribute(Float32Array.from({length:BLOCK_COUNT},()=>rand()),1);
  brick.setAttribute('gilt',gilt);brick.setAttribute('seed',seeds);
  const wall=new T.InstancedMesh(brick,skin,BLOCK_COUNT);
  wall.instanceMatrix.setUsage(T.DynamicDrawUsage);
  wall.frustumCulled=false;wall.castShadow=wall.receiveShadow=true;
  scene.add(wall);

  // Where every block sits in the shell: courses around a pill, then rings over its top.
  const RADIUS=3.3, COURSE=1.3, ROWS=9, AROUND=11, shell=[];
  const basis=new T.Matrix4();
  function seat(angle,lift,ring,y,w,h,loose){
    const out=new T.Vector3(Math.cos(lift)*Math.sin(angle),Math.sin(lift),Math.cos(lift)*Math.cos(angle));
    const side=new T.Vector3(Math.cos(angle),0,-Math.sin(angle)), up=new T.Vector3().crossVectors(out,side);
    basis.makeBasis(side,up,out);
    shell.push({pos:new T.Vector3(Math.sin(angle)*ring,y,Math.cos(angle)*ring),turn:new T.Quaternion().setFromRotationMatrix(basis),
      size:new T.Vector3(w,h,1.02),out,loose});
  }
  for(let r=0;r<ROWS;r++)for(let i=0;i<AROUND;i++)
    seat((i+(r%2)*.5+(rand()-.5)*.05)/AROUND*Math.PI*2,0,RADIUS,(r+.5)*COURSE,2*Math.PI*RADIUS/AROUND-.12+(rand()-.5)*.06,COURSE-.12,Math.max(0,r-4)/ROWS*.55);
  [[10,.26],[7,.76],[3,1.2]].forEach(([n,lift],ring)=>{
    for(let i=0;i<n;i++)seat((i+ring*.5)/n*Math.PI*2,lift,RADIUS*Math.cos(lift),ROWS*COURSE+RADIUS*Math.sin(lift),2*Math.PI*RADIUS*Math.cos(lift)/n-.2,RADIUS*.5-.12,.62+ring*.2);
  });
  // Spare blocks lie around the base or hang in the mist.
  const inShell=shell.length;
  for(let i=inShell;i<BLOCK_COUNT;i++){
    const angle=rand()*Math.PI*2, away=7+Math.pow(rand(),1.6)*22, small=.35+rand()*.75, air=rand()<.3;
    const out=new T.Vector3(Math.sin(angle),.2,Math.cos(angle)).normalize();
    shell.push({pos:new T.Vector3(Math.sin(angle)*away,air?6+rand()*13:small*.3,Math.cos(angle)*away*.8-3),
      turn:new T.Quaternion(rand()-.5,rand()-.5,rand()-.5,1).normalize(),size:new T.Vector3(1.6*small,1.05*small,1.1*small),out,loose:air?1:0,spare:true});
  }
  // The years take blocks from the whole shell, so it breaks evenly.
  const order=Array.from({length:BLOCK_COUNT},(_,i)=>i).sort((a,b)=>(a*83%inShell)-(b*83%inShell));
  const actors=order.map((home,i)=>{
    const year=i<YEAR_BLOCKS*5?Math.floor(i/YEAR_BLOCKS):-1;
    return {...shell[home],year,k:year<0?i-YEAR_BLOCKS*5:i%YEAR_BLOCKS,delay:rand(),phase:rand()*40,push:0,yaw:(rand()-.5)*.07,
      spin:new T.Quaternion(rand()-.5,rand()-.5,rand()-.5,.35).normalize(),visible:true};
  });

  const light=new T.ShaderMaterial({
    uniforms:{power:{value:1},time:glow.time},fog:false,
    vertexShader:'varying vec3 n,v,p;void main(){vec4 q=modelViewMatrix*vec4(position,1.);p=(modelMatrix*vec4(position,1.)).xyz;n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader:`uniform float power,time;varying vec3 n,v,p;${NOISE}
      void main(){float f=max(0.,dot(normalize(n),normalize(v)));float s=n3(vec3(p.x*2.,p.y*.55-time*.5,p.z*2.));
        gl_FragColor=vec4(mix(vec3(1.,.42,.03),vec3(1.,.83,.4),f*.75+s*.3)*(1.1+1.9*f*(.6+s*.7))*power,1.);}`
  });
  // The gold pill inside the shell, and a thin lit core inside each tower.
  const core=new T.Group(), CORE=2.35;
  const coreBody=new T.Mesh(new T.CylinderGeometry(CORE,CORE,1,48,1,true).translate(0,.5,0),light);
  const coreCap=new T.Mesh(new T.SphereGeometry(CORE,48,20,0,Math.PI*2,0,Math.PI/2),light);
  coreBody.scale.y=ROWS*COURSE;coreCap.position.y=ROWS*COURSE;
  core.add(coreBody,coreCap);scene.add(core);
  const seam=new T.MeshBasicMaterial({color:new T.Color('#ffb52e').multiplyScalar(2.6)});
  const spine=new T.BoxGeometry(1,1,1).translate(0,.5,0);
  const spines=[...TOWER_X,TERMINAL_X].map(x=>{const m=new T.Mesh(spine,seam);m.position.x=x;scene.add(m);return m;});
  // Thin outlines keep the undiscounted height in view.
  const wire=new T.LineBasicMaterial({color:'#fff1c4',transparent:true,opacity:0,fog:false});
  const frameBox=new T.EdgesGeometry(new T.BoxGeometry(1,1,1).translate(0,.5,0));
  const ghosts=TOWER_X.map(x=>{const m=new T.LineSegments(frameBox,wire);m.position.x=x;scene.add(m);return m;});

  // The four-point star from the Finsight logo.
  const spark=new T.Shape();
  spark.moveTo(0,1);
  spark.bezierCurveTo(.05,.29,.23,.05,1,0);
  spark.bezierCurveTo(.23,-.05,.05,-.29,0,-1);
  spark.bezierCurveTo(-.05,-.29,-.23,-.05,-1,0);
  spark.bezierCurveTo(-.23,.05,-.05,.29,0,1);
  const starShape=new T.ExtrudeGeometry(spark,{depth:.09,bevelEnabled:true,bevelThickness:.05,bevelSize:.03,bevelSegments:4,curveSegments:22}).translate(0,0,-.045);
  const star=new T.Mesh(starShape,new T.MeshStandardMaterial({color:'#ffc928',metalness:.7,roughness:.25,emissive:'#ffb31a',emissiveIntensity:1.7,fog:false}));
  scene.add(star);

  // Bare ground around the blocks, rising to ridges in the distance.
  const ground=new T.PlaneGeometry(900,760,230,200).rotateX(-Math.PI/2).translate(0,0,-150);
  {
    const p=ground.attributes.position, wave=(x,z)=>Math.sin(x*1.7+Math.sin(z*1.3)*1.4)*Math.cos(z*1.9+Math.sin(x*.9)*1.7);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), z=p.getZ(i), far=Math.hypot(x*.8,z);
      const open=between(z,34,-70)*.86+.14*between(Math.abs(x),30,170);
      let ridge=0,size=1,step=.011;
      for(let o=0;o<5;o++){ridge+=size*(1-Math.abs(wave(x*step+o*3.1,z*step-o*1.7)));size*=.48;step*=2.13;}
      const bumps=wave(x*.21,z*.21)*.5+wave(x*.53+2,z*.53)*.22;
      p.setY(i,-.16+bumps*between(far,13,34)*1.1+Math.pow(ridge/1.93,2.6)*74*between(far,38,240)*open);
    }
    ground.computeVertexNormals();
  }
  const earth=new T.MeshStandardMaterial({color:'#ffffff',roughness:1,metalness:0});
  earth.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,glow);
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWorld,vUp;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvWorld=position;vUp=normal;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vWorld,vUp;uniform float hearth,towers;${NOISE}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        float coarse=rock(vWorld*vec3(.16,.3,.16)),fine=rock(vWorld*vec3(.9,1.6,.9));
        float grit=coarse*2.2+fine*.42;
        float snow=smoothstep(.62,.98,vUp.y+(coarse-.5)*.55);
        diffuseColor.rgb=mix(vec3(.058,.057,.054),vec3(.27,.267,.255),snow*(.5+.5*fine));`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=roughen(-vViewPosition,normal,grit,1.5);`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float base=exp(-max(0.,length(vWorld.xz)-3.4)*.3)*hearth;
        float strip=exp(-abs(vWorld.z)*.3)*exp(-max(0.,abs(vWorld.x)-9.)*.34)*towers;
        totalEmissiveRadiance+=vec3(1.,.58,.12)*(base*.85+strip*.22)*(.35+fine);`);
  };
  const land=new T.Mesh(ground,earth);land.receiveShadow=true;scene.add(land);

  const dome=new T.Mesh(new T.SphereGeometry(1000,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,uniforms:{tint:{value:mist},time:glow.time},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 tint;uniform float time;varying vec3 d;${NOISE}
      void main(){vec3 v=normalize(d);float up=max(0.,v.y);float cloud=rock(vec3(v.x*3.2+time*.012,v.y*7.,v.z*3.2));
        gl_FragColor=vec4(mix(tint*(1.02+cloud*.22),vec3(.026,.026,.025),smoothstep(-.02,.52,up+(cloud-.5)*.22)),1.);}`
  }));
  scene.add(dome);

  function softDisc(inner,outer){
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'), fill=g.createRadialGradient(64,64,0,64,64,64);
    fill.addColorStop(0,inner);fill.addColorStop(.4,outer);fill.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=fill;g.fillRect(0,0,128,128);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
  }
  const haze=softDisc('rgba(146,143,134,.34)','rgba(128,125,117,.15)');
  const banks=Array.from({length:7},(_,i)=>{
    const s=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false,fog:false,opacity:.75}));
    s.userData={x:(i-3)*.42+(rand()-.5)*.3,z:-.5-rand()*.9,w:1.1+rand()*.9,v:.4+rand()*.6};
    s.renderOrder=2;scene.add(s);return s;
  });

  // Fine snow with a few gold flecks. Each speck wraps around the camera's target.
  const FLAKES=520, flakes=new Float32Array(FLAKES*4);
  for(let i=0;i<FLAKES*4;i++)flakes[i]=rand();
  const flakeShape=new T.BufferGeometry();
  flakeShape.setAttribute('position',new T.BufferAttribute(new Float32Array(FLAKES*3),3));
  flakeShape.setAttribute('seat',new T.BufferAttribute(flakes,4));
  const snowfall=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:glow.time,centre:{value:new T.Vector3()},span:{value:40},dot:{value:2}},
    vertexShader:`attribute vec4 seat;uniform float time,span,dot;uniform vec3 centre;varying float a,g;
      void main(){vec3 q=fract(seat.xyz+vec3(time*.012*(seat.w+.3),-time*.02*(seat.w*.7+.3),time*.004))-.5;
        q.x+=sin(time*.4+seat.w*40.)*.006;a=(1.-smoothstep(.36,.5,max(abs(q.x),abs(q.y))))*(.25+seat.w*.75);g=step(.8,seat.w);
        vec4 p=modelViewMatrix*vec4(centre+q*vec3(span*1.7,span,span),1.);gl_Position=projectionMatrix*p;
        gl_PointSize=dot*(.6+seat.w*1.3)*span/max(1.,-p.z);}`,
    fragmentShader:'varying float a,g;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.85,.82,.74),vec3(2.2,1.35,.3),g),a*(1.-smoothstep(.1,.5,d)));}'
  });
  const snow=new T.Points(flakeShape,snowfall);snow.frustumCulled=false;snow.renderOrder=3;scene.add(snow);

  // Finishing passes: glow, colour fringing, and the frost that hides each change of scene.
  const flat=new T.OrthographicCamera(-1,1,1,-1,0,1), sheet=new T.PlaneGeometry(2,2), pass=new T.Scene();
  const cover=new T.Mesh(sheet);cover.frustumCulled=false;pass.add(cover);
  const canvasUv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const target=(samples,depth)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples,depthBuffer:depth,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const view=target(4,true), soft=[target(0,false),target(0,false)];
  const blur=new T.ShaderMaterial({depthTest:false,uniforms:{map:{value:null},step:{value:new T.Vector2()},cut:{value:0}},vertexShader:canvasUv,
    fragmentShader:`uniform sampler2D map;uniform vec2 step;uniform float cut;varying vec2 u;
      vec3 t(vec2 o){vec3 c=min(texture2D(map,u+o*step).rgb,vec3(9.));return c*mix(1.,smoothstep(.85,1.7,max(c.r,max(c.g,c.b))),cut);}
      void main(){gl_FragColor=vec4(t(vec2(0))*.2+(t(vec2(1.4))+t(vec2(-1.4)))*.17+(t(vec2(3.3))+t(vec2(-3.3)))*.12+(t(vec2(5.6))+t(vec2(-5.6)))*.07+(t(vec2(8.4))+t(vec2(-8.4)))*.04,1.);}`});
  const finish=new T.ShaderMaterial({depthTest:false,
    uniforms:{map:{value:view.texture},halo:{value:soft[0].texture},time:glow.time,frost:{value:0},ratio:{value:1}},vertexShader:canvasUv,
    fragmentShader:`uniform sampler2D map,halo;uniform float time,frost,ratio;varying vec2 u;${NOISE}
      void main(){
        vec2 s=vec2(u.x*ratio,u.y),c=u-.5;
        float grain=h1(vec3(gl_FragCoord.xy*.73,fract(time)*91.));
        vec2 move=vec2(0);float veil=0.;
        if(frost>.002){
          float front=rock(vec3(s*3.4,time*.25));
          float bite=smoothstep(front-.12,front+.3,frost*1.15);
          vec2 cell=floor(s*vec2(15.,34.));float pick=h1(vec3(cell,floor(time*9.)));
          vec2 chip=floor(s*vec2(90.,64.)+n3(vec3(s*24.,5.))*3.);
          vec2 ice=vec2(h1(vec3(chip,2.)),h1(vec3(chip,9.)))-.5;
          move=ice*.034*bite+vec2(pick-.5,0.)*.13*step(.62,pick)*bite*(1.-bite*.5);
          veil=bite*(.42+.46*front);
        }
        vec2 q=u+move;float fringe=.0009+dot(c,c)*.0026+length(move)*.2;
        vec3 col=vec3(texture2D(map,q+c*fringe*2.).r,texture2D(map,q).g,texture2D(map,q-c*fringe*2.).b);
        col+=texture2D(halo,q).rgb*.62;
        col=mix(col,vec3(.31,.305,.285)*(.8+grain*.3),veil);
        col*=1.-dot(c,c)*.7;
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(grain-.5)*.026;
      }`});
  function quad(material,to){cover.material=material;renderer.setRenderTarget(to);renderer.render(pass,flat);}

  // Each shot names what has to fit in the free part of the screen.
  const shot=(x,y,turn,rise,w,h)=>({x,y,turn,rise,w,h});
  const shots=()=>({
    opening:shot(0,9.3,-22,2.6,15,23.4),
    forecast:shot(-2,2.9,-13,6,18.5,11.4),
    discount:shot(-2,2.8,11,7,18.5,11.4),
    value:wide?shot(1,peak*.53,-7,3.2,26,peak*1.4):shot(1,peak*.72,-7,3.2,26,peak*1.72)
  });
  let width=1,height=1,wide=true,ratio=1,peak=55;
  const free=()=>wide?{w:.54,h:.8,dx:.2,dy:.02}:{w:.95,h:.44,dx:0,dy:.215};
  function pose(s){
    const room=free(), lens=2*Math.tan(camera.fov*Math.PI/360);
    return {...s,distance:Math.max(s.h/(lens*room.h),s.w/(lens*camera.aspect*room.w))};
  }
  const blend=(a,b,t)=>Object.fromEntries(['x','y','turn','rise'].map(k=>[k,a[k]+(b[k]-a[k])*t])
    .concat([['distance',Math.exp(Math.log(a.distance)*(1-t)+Math.log(b.distance)*t)]]));
  const eye=new T.Vector3(), aim=new T.Vector3(), tip=new T.Vector3();
  let sway=0,nod=0;
  function frameCamera(frame,time){
    const s=shots();
    let c=blend(pose(s.opening),pose(s.forecast),frame.forecast);
    if(frame.discount)c=blend(c,pose(s.discount),frame.discount);
    if(frame.value)c=blend(c,pose(s.value),frame.value);
    const drift=Math.sin(time*.16)*1.6*(1-frame.forecast);
    const turn=(c.turn+sway*5+drift)*Math.PI/180, rise=(c.rise+nod*1.8)*Math.PI/180;
    aim.set(c.x,c.y,0);
    eye.set(c.x+Math.sin(turn)*Math.cos(rise)*c.distance,Math.max(1.2,c.y+Math.sin(rise)*c.distance),Math.cos(turn)*Math.cos(rise)*c.distance);
    camera.position.copy(eye);camera.lookAt(aim);
    camera.updateMatrixWorld();
    scene.fog.density=.4/c.distance;
    const reach=c.distance*.62;
    sun.target.position.copy(aim);
    sun.position.set(aim.x-reach*1.05,aim.y+reach*1.35,-reach*.35);
    Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:reach*4});
    sun.shadow.camera.updateProjectionMatrix();
    snowfall.uniforms.centre.value.copy(aim);snowfall.uniforms.span.value=c.distance*.72;
    for(const b of banks){
      const {x,z,w,v}=b.userData, d=c.distance;
      b.position.set(c.x+(x+Math.sin(time*.05*v+x*9)*.12)*d,d*.02,z*d-6);b.scale.set(w*d*.8,d*.17,1);
    }
    return c.distance;
  }

  function place(node,x,y,opacity,anchor='translate(-50%,-100%)'){
    node.style.opacity=opacity.toFixed(3);
    if(opacity<.01)return;
    tip.set(x,y,0).project(camera);
    node.style.transform=`translate3d(${((tip.x+1)*width/2).toFixed(1)}px,${((1-tip.y)*height/2).toFixed(1)}px,0) ${anchor}`;
  }

  const seatAt=new T.Vector3(), slotAt=new T.Vector3(), sizeAt=new T.Vector3(), spinAt=new T.Quaternion(), upright=new T.Quaternion(), matrix=new T.Matrix4(), axisY=new T.Vector3(0,1,0);
  const FACE=2.35;
  function moveBlocks(h,frame,time,arrival,pointer){
    const closed=1-between(frame.forecast,0,.35);
    actors.forEach((a,i)=>{
      // In the shell: breathing, and leaning away from the pointer.
      const breath=Math.max(0,Math.sin(time*.55+a.phase))**3*(.12+a.loose*.8)+a.loose*a.loose*(a.spare?0:1.15);
      let want=0;
      if(pointer&&closed>.5&&!a.spare){
        tip.copy(a.pos).project(camera);
        const dx=(tip.x-pointer.x)*camera.aspect, dy=tip.y-pointer.y;
        want=a.out.dot(eye)>0?Math.exp(-(dx*dx+dy*dy)/.05)*1.25:0;
      }
      a.push+=(want-a.push)*.09;
      const landed=1-Math.pow(1-Math.min(1,Math.max(0,arrival*1.7-a.delay*.7)),3);
      const out=breath+a.push+(1-landed)*(5+a.delay*9);
      seatAt.copy(a.pos).addScaledVector(a.out,out);
      seatAt.y+=(1-landed)*4*a.delay+(a.spare&&a.loose?Math.sin(time*.4+a.phase)*.4:0);
      spinAt.copy(a.turn);
      if(out>.02)spinAt.slerp(a.spin,Math.min(.5,(1-landed)*.5+(breath+a.push)*.06));
      sizeAt.copy(a.size);
      let turned=0;
      const top=a.year<0?h.terminal:h.years[a.year], fill=blockFill(top,a.k);
      if(a.year>=0){
        const u=between(frame.forecast,.04+a.delay*.34,.5+a.delay*.5), arc=Math.sin(Math.PI*u);
        if(u>0){
          slotAt.set(TOWER_X[a.year],a.k+fill/2,0);
          seatAt.lerp(slotAt,u).addScaledVector(a.out,arc*7);seatAt.y+=arc*3;
          upright.setFromAxisAngle(axisY,a.yaw);
          spinAt.slerp(a.spin,arc*.7).slerp(upright,u*u);
          slotAt.set(FACE,Math.max(.001,fill-.09),FACE);sizeAt.lerp(slotAt,u);
          turned=between(u,.55,.98);
        }
      }else{
        // Terminal blocks blow away into the mist, then drop into place from above.
        const gone=between(frame.forecast,a.delay*.35,.45+a.delay*.5);
        const land=between(frame.value,.0+a.k/TERMINAL_BLOCKS*.35,.25+a.k/TERMINAL_BLOCKS*.5);
        if(land>0||gone>=1){
          seatAt.set(TERMINAL_X,a.k+fill/2+(1-land)*(6+a.delay*10),0);
          spinAt.copy(a.spin).slerp(upright.setFromAxisAngle(axisY,a.yaw),land);
          sizeAt.set(FACE,Math.max(.001,fill-.09),FACE).multiplyScalar(land);turned=1;
        }else if(gone>0){
          seatAt.addScaledVector(a.out,gone*(12+a.delay*22));seatAt.y+=gone*gone*8;
          spinAt.slerp(a.spin,gone);sizeAt.multiplyScalar(1-gone);
        }
      }
      if(fill<=.001&&(a.year>=0?frame.forecast>.99:frame.forecast>.99))sizeAt.setScalar(0);
      wall.setMatrixAt(i,matrix.compose(seatAt,spinAt,sizeAt));
      gilt.array[i]=turned;
      a.at??=new T.Vector3();a.at.copy(seatAt);
    });
    wall.instanceMatrix.needsUpdate=true;gilt.needsUpdate=true;
  }

  // Measuring lines join three or four blocks that face the viewer.
  let picks=[], round=-1;
  function drawHud(time,strength){
    hud.root.style.opacity=strength.toFixed(3);
    if(strength<.01)return;
    const span=4.6, now=Math.floor(time/span), t=(time%span)/span;
    if(now!==round){
      round=now;
      const facing=actors.filter(a=>!a.spare&&a.out.y<.6&&a.out.clone().normalize().dot(tip.copy(eye).setY(0).normalize())>.55&&a.pos.y>2.4);
      // One block from each level, taken from alternate sides, so the labels stay apart.
      const across=tip.clone().set(eye.z,0,-eye.x).normalize(), levels=hud.nodes.length;
      picks=hud.nodes.map((_,i)=>{
        const side=(i+now)%2?1:-1, near=facing.filter(a=>Math.floor((a.pos.y-2.4)/(12.4/levels))===levels-1-i)
          .sort((a,b)=>side*(b.out.dot(across)-a.out.dot(across)));
        return near[now%2]??near[0];
      });
      hud.change(now);
    }
    const fade=between(t,.02,.12)*(1-between(t,.9,1));
    const points=picks.map((a,i)=>{
      if(!a)return '0,0';
      tip.copy(a.at).addScaledVector(a.out,.75).project(camera);
      const x=(tip.x+1)*width/2, y=(1-tip.y)*height/2;
      hud.nodes[i].style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      return x.toFixed(1)+','+y.toFixed(1);
    });
    hud.line.setAttribute('points',points.join(' '));
    hud.line.style.strokeDashoffset=1-between(t,.03,.26);
    hud.root.style.setProperty('--fade',fade.toFixed(3));
  }

  return {
    resize(){
      width=canvas.clientWidth||1;height=canvas.clientHeight||1;
      wide=width/height>1.02;
      const dpr=Math.min(devicePixelRatio||1,wide?1.5:1.75)*ratio;
      renderer.setPixelRatio(dpr);
      renderer.setSize(width,height,false);
      const w=Math.max(1,Math.round(width*dpr)), h=Math.max(1,Math.round(height*dpr));
      view.setSize(w,h);soft.forEach(t=>t.setSize(Math.ceil(w/4),Math.ceil(h/4)));
      const shade=wide?2048:1024;
      if(sun.shadow.mapSize.x!==shade){sun.shadow.mapSize.set(shade,shade);sun.shadow.map?.dispose();sun.shadow.map=null;}
      snowfall.uniforms.dot.value=2.1*dpr;
      finish.uniforms.ratio.value=width/height;
      camera.aspect=width/height;
      const {dx,dy}=free();
      camera.setViewOffset(width,height,-dx*width,-dy*height,width,height);
      hud.line.ownerSVGElement.setAttribute('viewBox',`0 0 ${width} ${height}`);
    },
    soften(){ratio=.7;this.resize();},
    lean(x,y){sway=x;nod=y;},
    draw(model,frame,time,arrival,pointer){
      peak=55*Math.pow(model.terminalPV/55000,.85);
      const h=towerHeights(model,frame);
      glow.time.value=time;
      const distance=frameCamera(frame,time);
      moveBlocks(h,frame,time,arrival,pointer);
      const shell=1-between(frame.forecast,.1,.75);
      glow.hearth.value=shell*between(arrival,.1,.9)*(.92+.08*Math.sin(time*1.7));
      core.visible=shell>.01;
      core.scale.set(shell,1,shell);light.uniforms.power.value=between(arrival,.05,.8)*(1+(1-shell)*2);
      const standing=between(frame.forecast,.72,1);
      glow.towers.value=standing;
      spines.forEach((m,i)=>{
        const top=(i<5?h.years[i]:h.terminal)*(i<5?standing:between(frame.value,.4,1));
        m.visible=top>.15;m.scale.set(FACE-.2,Math.max(.01,top-.12),FACE-.2);
      });
      wire.opacity=frame.discount*(1-frame.value*.6)*.75;
      ghosts.forEach((m,i)=>{m.visible=wire.opacity>.01;m.position.y=h.years[i];m.scale.set(FACE,Math.max(.01,h.ghosts[i]-h.years[i]),FACE);});
      const opening=(1-between(frame.forecast,.0,.4))*between(arrival,.55,1), closing=between(frame.value,.78,1);
      const shown=Math.max(opening,closing), size=distance*(wide?.036:.023)*shown, bob=Math.sin(time*1.3)*size*.05;
      star.visible=size>.01;
      star.scale.setScalar(size||.001);
      star.position.set(closing>0?TERMINAL_X:0,(closing>0?h.terminal:ROWS*COURSE+RADIUS+1.7)+size*1.16+bob,0);
      star.rotation.y=Math.sin(time*.7)*.6;
      const mark=frame.forecast*(1-frame.value);
      hud.years.forEach((node,i)=>place(node,TOWER_X[i],h.ghosts[i]+.4,Math.max(0,(mark-.82)/.18)));
      const settled=Math.max(0,(frame.value-.8)/.2);
      place(hud.terminal,TERMINAL_X-FACE*.5,h.terminal*.8,settled,'translate(-100%,-100%)');
      place(hud.early,TOWER_X[2],Math.max(...h.ghosts)+1.4,settled);
      drawHud(time,between(arrival,.9,1)*(1-between(frame.forecast,.0,.14)));
      const change=Math.sin(Math.PI*Math.min(1,frame.forecast));
      finish.uniforms.frost.value=Math.max(change**1.6*.92,Math.sin(Math.PI*Math.min(1,frame.value))**2*.34,1-between(arrival,.0,.6));

      renderer.setRenderTarget(view);renderer.render(scene,camera);
      renderer.shadowMap.autoUpdate=false;
      const {step,cut,map}=blur.uniforms, tw=soft[0].width, th=soft[0].height;
      map.value=view.texture;cut.value=1;step.value.set(1/tw,0);quad(blur,soft[1]);
      map.value=soft[1].texture;cut.value=0;step.value.set(0,1/th);quad(blur,soft[0]);
      map.value=soft[0].texture;step.value.set(2.6/tw,0);quad(blur,soft[1]);
      map.value=soft[1].texture;step.value.set(0,2.6/th);quad(blur,soft[0]);
      quad(finish,null);
      renderer.shadowMap.autoUpdate=true;
    },
    dispose(){
      scene.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose();}});
      [view,...soft].forEach(t=>t.dispose());[blur,finish,sheet].forEach(t=>t.dispose());
      sun.shadow.map?.dispose();scene.environment.dispose();pmrem.dispose();renderer.dispose();
    }
  };
}

// Owns the animation loop. The page only passes in scroll progress and the model.
function blockStage(section,on,{model,still,tags}){
  const canvas=section.querySelector('.sky canvas'), toggle=section.querySelector('.orbit-toggle');
  const root=section.querySelector('.marks'), nodes=[...root.querySelectorAll('.mark')];
  const hud={
    root,nodes,line:root.querySelector('polyline'),
    years:[...section.querySelectorAll('.tower-label[data-year]')],terminal:section.querySelector('.tower-label[data-terminal]'),early:section.querySelector('.tower-label[data-early]'),
    change(round){nodes.forEach((node,i)=>{const tag=tags[(round*nodes.length+i)%tags.length];if(tag)decode(node.firstElementChild,tag);});}
  };
  let view3d,frame=storyFrame(0),raf=0,last=0,time=0,arrival=0,paused=false,visible=true,ended=false,hovering=false;
  let hoverX=0,hoverY=0,x=0,y=0,slow=0,counted=0;
  const pointer={x:0,y:0};
  function tick(now){
    raf=0;
    if(!view3d||ended)return;
    const gap=last?now-last:16;
    last=now;
    if(!paused&&!still())time+=Math.min(50,gap)/1000;
    arrival=still()?1:Math.min(1,arrival+Math.min(50,gap)/2600);
    x+=(hoverX-x)*.05;y+=(hoverY-y)*.05;
    view3d.lean(x,y);
    view3d.draw(model(),frame,time,arrival,hovering&&!still()?pointer:null);
    // Lower the resolution once if this device cannot keep up.
    if(counted<90&&arrival===1&&gap<400){counted++;if(gap>36&&gap<96)slow++;if(counted===90&&slow>54)view3d.soften();}
    if(!still()&&(!paused||arrival<1||Math.abs(hoverX-x)>.004))request();
  }
  function request(){if(!raf&&view3d&&visible&&!document.hidden&&!ended)raf=requestAnimationFrame(tick);}
  const watcher=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;last=0;request();});
  watcher.observe(canvas);
  on(document,'visibilitychange',()=>{last=0;request();});
  on(toggle,'click',()=>{
    paused=!paused;
    toggle.setAttribute('aria-label',paused?say('Play scene animation','Phát chuyển động'):say('Pause scene animation','Tạm dừng chuyển động'));
    toggle.classList.toggle('paused',paused);
    last=0;request();
  });
  on(section,'pointermove',e=>{
    if(paused||e.pointerType!=='mouse'||still())return;
    const box=canvas.getBoundingClientRect();
    hoverX=2*(e.clientX-box.left)/box.width-1;hoverY=2*(e.clientY-box.top)/box.height-1;
    pointer.x=hoverX;pointer.y=-hoverY;hovering=true;request();
  });
  on(section,'pointerleave',()=>{hovering=false;});
  on(canvas,'webglcontextlost',()=>section.classList.remove('live'));
  loadThree().then(T=>{
    if(ended)return;
    view3d=buildBlocks(T,canvas,hud);
    view3d.resize();
    section.classList.add('live');
    request();
  }).catch(()=>section.classList.add('flat'));
  return {
    update(next){frame=next;request();},
    refresh(){request();},
    resize(){view3d?.resize();last=0;request();},
    stop(){ended=true;cancelAnimationFrame(raf);watcher.disconnect();view3d?.dispose();}
  };
}
