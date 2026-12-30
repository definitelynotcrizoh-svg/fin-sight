// The closing scene. Gold dust forms the Finsight mark, then a new shape for each link.
const dustShapes={
  mark(g){
    g.roundRect(82,78,36,104,18);g.fill();
    g.beginPath();g.moveTo(100,8);g.bezierCurveTo(103,30,110,38,132,42);g.bezierCurveTo(110,46,103,54,100,76);
    g.bezierCurveTo(97,54,90,46,68,42);g.bezierCurveTo(90,38,97,30,100,8);g.fill();
  },
  candles(g){
    [[26,96,44,14],[62,70,52,16],[98,84,38,12],[134,46,58,18],[170,28,46,14]].forEach(([x,y,h,w])=>{g.fillRect(x-11,y,22,h);g.fillRect(x-2,y-w,4,h+w*2);});
  },
  towers(g){[[24,34],[48,42],[72,51],[96,61],[120,72]].forEach(([x,h])=>{g.beginPath();g.roundRect(x-9,176-h,18,h,7);g.fill();});g.beginPath();g.roundRect(150,20,24,156,10);g.fill();},
  code(g){
    g.lineWidth=17;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(58,56);g.lineTo(18,100);g.lineTo(58,144);g.moveTo(142,56);g.lineTo(182,100);g.lineTo(142,144);g.moveTo(114,42);g.lineTo(86,158);g.stroke();
  },
  up(g){g.lineWidth=20;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(100,170);g.lineTo(100,34);g.moveTo(48,86);g.lineTo(100,32);g.lineTo(152,86);g.stroke();}
};
function dustPoints(name,count,random){
  const c=document.createElement('canvas');c.width=c.height=200;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle=g.strokeStyle='#fff';g.beginPath();dustShapes[name](g);
  const pixels=g.getImageData(0,0,200,200).data, filled=[];
  for(let i=0;i<40000;i++)if(pixels[i*4+3]>120)filled.push(i);
  const out=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const p=filled[Math.floor(random()*filled.length)], stray=random()<.07?22:0;
    out[i*3]=(p%200+random()-100+(random()-.5)*stray)/100;
    out[i*3+1]=(100-Math.floor(p/200)-random()+(random()-.5)*stray)/100;
    out[i*3+2]=(random()-.5)*(.26+stray*.02);
  }
  return out;
}

function buildDust(T,canvas,count){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'high-performance'});
  renderer.setClearColor(0,0);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.1,30), random=seeded(47);
  camera.position.z=4.6;
  const from=dustPoints('mark',count,random), to=from.slice(), shape=new T.BufferGeometry();
  for(let i=0;i<from.length;i++)from[i]+=(random()-.5)*5;
  const grains=Float32Array.from({length:count},()=>random());
  shape.setAttribute('position',new T.BufferAttribute(from,3));
  shape.setAttribute('to',new T.BufferAttribute(to,3));
  shape.setAttribute('grain',new T.BufferAttribute(grains,1));
  const look=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{t:{value:0},time:{value:0},dot:{value:3},poke:{value:new T.Vector3(9,9,0)}},
    vertexShader:`attribute vec3 to;attribute float grain;uniform float t,time,dot;uniform vec3 poke;varying float heat,fade;
      vec3 swirl(vec3 p){return vec3(sin(p.y*3.1+time*.7)+cos(p.z*4.+time*.3),sin(p.z*3.7+time*.5)+cos(p.x*2.9-time*.6),sin(p.x*3.3-time*.4)+cos(p.y*3.6+time*.8));}
      void main(){float u=clamp(t*1.5-grain*.5,0.,1.);u=u*u*(3.-2.*u);float fly=4.*u*(1.-u);
        vec3 p=mix(position,to,u);p+=swirl(p*1.3+grain*2.)*(.006+.2*fly);
        vec2 off=p.xy-poke.xy;float near=exp(-dot2(off)*14.)*poke.z;p.xy+=normalize(off+1e-4)*near*.3;p.z+=near*.35;
        heat=clamp(fly+near*1.4,0.,1.);fade=.4+.6*fract(grain*17.);
        vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=dot*(.55+fract(grain*31.)*.95)*4.6/-q.z;}`.replace('dot2(off)','(off.x*off.x+off.y*off.y)'),
    fragmentShader:`varying float heat,fade;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
      gl_FragColor=vec4(mix(vec3(1.,.72,.12),vec3(1.,.96,.84),heat),(1.-smoothstep(.12,.5,d))*fade*.85);}`
  });
  const cloud=new T.Points(shape,look);cloud.frustumCulled=false;scene.add(cloud);
  let t=0;
  const ray=new T.Vector3();
  return {
    // Start from wherever the grains are now, so a quick change never jumps.
    become(name,now){
      const next=dustPoints(name,count,random);
      for(let i=0;i<count;i++){
        let u=Math.min(1,Math.max(0,t*1.5-grains[i]*.5));u=u*u*(3-2*u);
        for(let k=i*3;k<i*3+3;k++){from[k]+=(to[k]-from[k])*u;to[k]=next[k];}
      }
      shape.attributes.position.needsUpdate=shape.attributes.to.needsUpdate=true;
      t=now?1:0;
    },
    resize(){
      const w=canvas.clientWidth||1,h=canvas.clientHeight||1,dpr=Math.min(devicePixelRatio||1,1.75);
      renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.aspect=w/h;
      camera.position.z=camera.aspect<1?4.6/Math.max(.62,camera.aspect):4.6;
      camera.updateProjectionMatrix();look.uniforms.dot.value=Math.max(1.5,h*.0042)*dpr;
    },
    draw(gap,time,pointer,still){
      t=still?1:Math.min(1,t+gap/1500);
      const {poke}=look.uniforms;
      if(pointer){ray.set(pointer.x,pointer.y,.5).unproject(camera).sub(camera.position);ray.multiplyScalar(-camera.position.z/ray.z).add(camera.position);poke.value.x=ray.x;poke.value.y=ray.y;}
      poke.value.z+=((pointer?1:0)-poke.value.z)*.08;
      look.uniforms.t.value=t;look.uniforms.time.value=time;
      cloud.rotation.y=still?0:Math.sin(time*.35)*.32;
      renderer.render(scene,camera);
    },
    dispose(){shape.dispose();look.dispose();renderer.dispose();}
  };
}

function dustStage(section,on,{still}){
  const canvas=section.querySelector('.dust canvas'), links=[...section.querySelectorAll('[data-dust]')];
  let cloud,raf=0,last=0,time=0,ended=false,visible=false,loading=false,shown='mark',pointer=null;
  function tick(now){
    raf=0;if(!cloud||ended)return;
    const gap=last?Math.min(50,now-last):16;last=now;
    if(!still())time+=gap/1000;
    cloud.draw(gap,time,pointer,still());
    if(!still())request();
  }
  function request(){if(!raf&&cloud&&visible&&!document.hidden&&!ended)raf=requestAnimationFrame(tick);}
  function show(name){if(name===shown||!cloud)return;shown=name;cloud.become(name,still());request();}
  for(const link of links){
    for(const e of ['pointerenter','focus'])on(link,e,()=>show(link.dataset.dust));
    for(const e of ['pointerleave','blur'])on(link,e,()=>show('mark'));
  }
  on(section,'pointermove',e=>{
    if(e.pointerType!=='mouse'||still())return;
    const b=canvas.getBoundingClientRect();pointer={x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height};
  });
  on(section,'pointerleave',()=>{pointer=null;});
  on(document,'visibilitychange',()=>{last=0;request();});
  // Built only when the visitor gets close to the end of the page.
  const watcher=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;last=0;
    if(visible&&!cloud&&!loading){
      loading=true;
      loadThree().then(T=>{if(ended)return;cloud=buildDust(T,canvas,innerWidth<768?5200:11000);cloud.resize();section.classList.add('dusted');request();}).catch(()=>{});
    }
    request();
  },{rootMargin:'25% 0px'});
  watcher.observe(section);
  return {resize(){cloud?.resize();last=0;request();},stop(){ended=true;cancelAnimationFrame(raf);watcher.disconnect();cloud?.dispose();}};
}
