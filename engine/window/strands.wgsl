struct Note { span: vec4f, curve: vec4f, color: vec4f, motion: vec4f }
struct Fibre { offset:f32, r:f32, width:f32, rank:f32, seed:f32 }
struct Bundle { note:Note, fibres:array<Fibre,76>, seed:vec4f }
struct Score { size:vec4f, clock:vec4f, flow:vec4f, notes:array<Bundle> }
@group(0) @binding(0) var<storage,read> score: Score;
struct Mote { note:f32, u:f32, offset:f32, radius:f32, speed:f32, phase:f32, alpha:f32 }
@group(0) @binding(3) var<storage,read> dust:array<Mote>;
struct Pixel {
 @builtin(position) pos: vec4f,
 @location(0) uv: vec2f,
 @location(1) rgb: vec3f,
 @location(2) params: vec3f,
 @location(3) boost:f32,
}
fn hash(i: u32) -> f32 {
 var x = (i ^ (i >> 16u)) * 0x7feb352du;
 x = (x ^ (x >> 15u)) * 0x846ca68bu;
 return f32(x ^ (x >> 16u)) / 4294967296.;
}
fn weights(u:f32) -> vec4f {
 let v=1.-u;
 return vec4f(v*v*v,3.*u*v*v,3.*u*u*v,u*u*u);
}
// Both ends stay on the note. Only the spine and the light share a clock.
fn current(u:f32,n:Note,rand:vec2f,shape:vec2f,dotOnly:bool)->f32 {
 let pin=4.*u*(1.-u)*score.size.y;
 let time=score.clock.z*n.motion.z;
 let amount=n.motion.w*min(1.,sqrt(n.span.y/score.clock.w*.75));
 if(dotOnly){return pin*amount*.0045*sin(.26*(.49+1.39*rand.x)*time+rand.y*6.283185);}
 let phase=n.motion.y;
 let drift=n.motion.w*.00086*(sin(.67*time+phase)+.32*sin(1.13*time-phase*2.));
 if(rand.x<0.){return pin*drift;}
 let rank=rand.x-.218*sin(4.*rand.x);
 let seed=rand.y;
 let lag=.45*sin(.49*time+phase*2.3);
 let a=sin(1.61*time+phase+rank-4.9*u+lag);
 let b=sin(2.19*time+phase*3.37-2.*rank-3.8*u-lag);
 let c=sin(time*(.71+1.63*seed)+seed*47.3-u*(2.5+2.9*seed));
 let travel=score.flow.x*amount*(.72*a+.37*b+.19*c);
 let spread=.042*n.motion.x*mix(shape.x,shape.y,u);
 return pin*(drift+travel+spread);
}
@vertex fn vertex(@builtin(vertex_index) j:u32,@builtin(instance_index) id:u32) -> Pixel {
 let size=score.size.xy;
 let q=vec2f(f32((j>>1u)&1u),f32(j&1u))*2.-1.;
 var o:Pixel;
 o.pos=vec4f(q,0.,1.);
 if(id==0u){return o;}
 let lines=u32(score.size.z)*77u;
 let line=id<=lines;
 let sprites=id-1u-lines;
 let count=arrayLength(&dust);
 let firstDust=u32(score.size.z)*2u;
 var i=(id-1u)/77u;
 if(!line){
   if(sprites<firstDust){i=sprites/2u;}
   else{i=u32(dust[(sprites-firstDust)%count].note);}
 }
 let n=score.notes[i].note;
 let l=n.span.y;
 let x=n.span.x;
 let thick=n.span.z;
 let strength=n.span.w;
 let seed=u32(score.notes[i].seed.x);
 let density=min(1.,pow(size.y/725.,.72))*min(1.,pow(score.clock.w/121.,.22));
 let focus=score.notes[i].seed.z;
 o.rgb=select(n.color.xyz,n.color.xyz*.58,focus<0.);
 if(focus>0.){o.rgb=mix(n.color.xyz,vec3f(1.,.89,.49),.64)*1.9;}
 o.boost=1.+.16*n.motion.x;
 var p:vec2f;
 if(line){
   let k=(id-1u)%77u;
   let s=seed+k*7u;
   if(score.size.w == -1.){
     let u=min(1.,f32(j/2u)/48.);
     let index=f32(i);
     let y=.5+(index-3.5)*(.062+.041*sin(6.283185*(u-.36)))+.084*sin(6.283185*u+index*.17);
     let r=hash(s)-.5;
     let lift=select(r*r*r*.64,0.,k==0u);
     let v=y+sin((u-x/size.x)*9.)*lift;
     o.pos=vec4f(2.*u-1.,1.-2.*(v+q.y*1.6/size.y),0.,1.);
     o.uv.y=q.y*1.6;
     o.params=vec3f(1.,select(.68,1.3,k==0u),select(.03+hash(s+1u)*.028,1.,k==0u));
     return o;
   }
   let lineData=score.notes[i].fibres[max(1u,k)-1u];
   let r=lineData.r;
   let a=lineData.offset*thick;
   let curve=n.curve+select(vec4f(0.,a*1.3,a*2.+thick*(r-.5),a*.14),vec4f(0.),k==0u);
   let u=min(1.,f32(j/2u)/48.);
   let fibre=select(vec2f(lineData.rank,lineData.seed),vec2f(-1.),k==0u);
   let shape=(curve.yz-n.curve.yz)/size.y;
   let bend=current(u,n,fibre,shape,false);
   o.boost*=density;
   let slope=(current(u+.002,n,fibre,shape,false)-bend)*500./l+3.*dot(curve.yzw-curve.xyz,vec3f((1.-u)*(1.-u),2.*u*(1.-u),u*u))/l;
   let width=select(lineData.width,.8,k==0u);
   // Release into dust while the spine keeps the actual note boundary.
   let near=smoothstep(.78,1.,u);
   let loose=select(1.,.18,k==0u);
   let len=min(l*.31,score.clock.w*.79);
   let luck=hash(s+31u);
   let sway=sin(n.motion.y+score.clock.z*.93+lineData.rank)*n.motion.w;
   let fan=(lineData.offset*.67+(r-.5)*.64+sway*.08)*loose;
   let dy=select(near*fan*len*.19,0.,k==0u);
   let fade=select(1.-smoothstep(.74+.18*luck,1.,u),1.-.55*near,k==0u);
   o.boost*=fade;
   let edge=width*.5+1.;
   p=vec2f(x+l*u,dot(weights(u),curve)+bend+dy)+normalize(vec2f(-slope,1.))*q.y*edge;
   o.uv.y=q.y*edge;
   o.params=vec3f(1.,width,select((.01+.15*r*r)*strength,.33,k==0u));
 }else{
   var extent=0.;
   if(sprites>=firstDust){
     let m=dust[(sprites-firstDust)%count];
     let u=m.u;
     p=vec2f(x+l*u,dot(weights(u),n.curve)+current(u,n,vec2f(m.speed,m.phase),vec2f(0.),true)+m.offset*thick);
     let extra=sprites>=firstDust+count;

     extent=ceil(2.*m.radius+1.)*.5;
     o.params=vec3f(2.,m.radius,m.alpha*density*min(1.,score.clock.w/120.)*(1.+.16*n.motion.x));
     if(extra){
       let v=m.u;
       let len=min(l*.31,score.clock.w*.79);
       let dx=(v-.36)*len;
       let turn=clamp(3.*(n.curve.w-n.curve.z)/l,-.74,.74);
       let flutter=sin(m.phase*6.283+score.clock.z*(.7+m.speed))*n.motion.w;
       p=vec2f(x+l+dx,n.curve.w+dx*turn+len*(.067+.38*v)*(m.speed-.5+.13*flutter)+m.offset*thick*.18);
       o.params.z*=.44*smoothstep(0.,.30,v)*(1.-smoothstep(.32,1.,v));
     }
   }else if(sprites%2u==0u){
     p=vec2f(x,n.curve.x);
     let radius=52.*sqrt(density);
     extent=ceil(2.*radius)*.5;
     o.params=vec3f(3.,strength,radius);
     o.uv=q;
     p+=q*extent;
     extent=0.;
   }else{
     if(score.size.w<0.){o.pos=vec4f(-2.,-2.,0.,1.);return o;}
     let at=(size.x*.5-x)/l;
     let light=score.notes[i].seed.y;
     if(at<0. || at>=1. || light<=0.){o.pos=vec4f(-2.,-2.,0.,1.);return o;}
     p=vec2f(size.x*.5,dot(weights(at),n.curve)+current(at,n,vec2f(-1.),vec2f(0.),false));
     extent=134.*score.clock.x;
     o.params=vec3f(4.,pow(strength,1./1.7)*65./70.,light);
   }
   if(extent>0.){o.uv=q*extent;p+=o.uv;}
 }
 o.pos=vec4f((p/size*2.-1.)*vec2f(1.,-1.),0.,1.);
 return o;
}
fn flare(d:f32)->f32 {
 if(d<.2){return mix(1.,.522,d*5.);}
 if(d<.55){return mix(.522,.145,(d-.2)/.35);}
 return max(0.,(.145/.45)*(1.-d));
}
struct Layers { @location(0) field:vec4f, @location(1) halo:vec4f }
@fragment fn shade(o:Pixel)->Layers {
 let m=o.params;
 let r=length(o.uv);
 var out:Layers;
 var alpha=0.;
 if(m.x==1.){alpha=m.z*clamp(m.y*.5+.5-abs(o.uv.y),0.,min(m.y,1.));}
 if(m.x==2.){alpha=m.z*clamp(m.y+.5-r,0.,min(1.,m.y*1.85));}
 out.field=vec4f(o.rgb,1.)*alpha*select(1.,o.boost,m.x==1. && score.size.w!= -1.);
 if(m.x==3.){
   let a=.29*m.y*flare(r)+.75*flare(r*4.);
   let core=clamp(((2.5*m.y+.75)/52.-r)*m.z+.5,0.,1.);
   out.field=(vec4f(o.rgb,1.)*a+vec4f(3.3,3.21,2.96,1.)*(.87*core))*o.boost;
 }
 if(m.x==4.){
   let v=r/score.clock.x;
   let glow=flare(v/134.)*(.16*m.y+.074*score.clock.y)+flare(v/38.)*.49*m.y+flare(v/16.)*.84;
   let core=clamp((3.3+score.clock.y*2.5)*m.y*sqrt(score.clock.x)+.5-r,0.,1.);
   out.halo=(vec4f(o.rgb,1.)*glow+vec4f(1.,.988,.918,1.)*core)*m.z;
 }
 return out;
}
@group(0) @binding(1) var field:texture_2d<f32>;
@group(0) @binding(2) var halo:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) j:u32)->@builtin(position) vec4f {
 return vec4f(vec2f(f32(j>>1u),f32(j&1u))*2.-1.,0.,1.);
}
// The encoder suppresses single-pixel noise in still, dark regions.
// Use two incommensurate scales so flat areas retain sub-step variation.
fn grain(cell:vec2u)->f32 {
 var n=cell.x*1597334677u+cell.y*3812015801u;
 n=(n^(n>>16u))*2246822519u;
 return f32(n>>16u)/65535.-.5;
}
@fragment fn resolve(@builtin(position) pos:vec4f)->@location(0) vec4f {
 let uv=pos.xy/vec2f(textureDimensions(field));
 let light=textureLoad(field,vec2i(pos.xy),0);
 let a=light.rgb;
 let peak=max(a.r,max(a.g,a.b));
 let low=min(a.r,min(a.g,a.b));
 let over=smoothstep(.58,1.42,low);
 let mapped=mix(min(a,vec3f(1.)),a/max(1.,peak),over*.76);
 var fade=mix(.0,.02,min(1.,uv.x/score.size.w));
 fade=mix(fade,1.,clamp((uv.x-score.size.w)/(.326-score.size.w),0.,1.))*(1.-.55*clamp((uv.x-.91)/.09,0.,1.));
 let d=length((uv-vec2f(.52,.49))*1.414);
 var bg=mix(mix(vec3f(34.,33.,39.),vec3f(23.,23.,27.),min(1.,d/.6)),vec3f(28.,28.,31.),max(0.,(d-.6)/.4));
 if(score.size.w == -1.){fade=smoothstep(.29,.62,uv.x);}
 if(score.size.w == -2.){fade=smoothstep(0.,.075,uv.x)*smoothstep(0.,.075,1.-uv.x);bg=vec3f(28.,28.,31.);}
 let base=mapped+bg/255.*(1.-min(light.a,1.));
 let top=textureLoad(halo,vec2i(pos.xy),0);
 let lit=min(top.rgb,vec3f(1.))+base*(1.-min(top.a,1.));
 var colour=mix(vec3f(27.,27.,30.)/255.,lit,fade);
 if(score.flow.y>0.){
   // Stationary, neutral dither before the display texture rounds to 8 bits.
   let p=vec2u(pos.xy);
   let noise=grain(p)+1.5*grain(p/5u)+1.65*grain((p+vec2u(7u,3u))/13u);
   return vec4f(lit+vec3f(noise*(1.-smoothstep(.16,.36,peak))/255.),1.);
 }
 if(score.size.w>0. && floor(pos.x)==floor(score.size.x*.5)){
   let alpha=mix(18.,133.,min(uv.y/.18,1.))+105.*max(0.,(uv.y-.84)/.16);
   colour=mix(colour,vec3f(1.),alpha/255.);
 }
 if(score.size.w == -2.){
   // Compress overlapping flares before clipping. Keep a white centre for the attack.
   let lightness=1.28*peak;
   let knee=max(0.,lightness-.58);
   let intensity=min(.58,lightness)+.34*knee/(.34+knee);
   let glow=a/max(peak,.0001)*intensity;
   let highlight=mix(glow,vec3f(.92,.915,.89),smoothstep(1.55,2.85,low));
   colour=vec3f(21.,21.,28.)/255.+highlight*smoothstep(0.,.37,uv.x)*smoothstep(0.,.14,uv.y)*smoothstep(0.,.18,1.-uv.y);
 }
 return vec4f(colour,1.);
}
