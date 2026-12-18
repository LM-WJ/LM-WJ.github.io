#version 300 es
precision highp float;
uniform sampler2D albedo, lights, clouds, grain;
uniform vec2 resolution;
uniform float seconds, level;
uniform vec3 globe, sun;
out vec4 frag;
const float PI=3.14159265;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float hash(vec2 p){
  vec3 p3=fract(p.xyx*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return textureLod(grain,(i+f+.5)/256.,0.).r;
}
float cloud(vec2 p){
  float v=0.,a=.53;
  for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.62,-1.22,1.22,1.62)*p+3.6;a*=.5;}
  return v;
}
vec3 stars(vec2 p,float grid,float offset){
  vec2 q=p*grid+offset,cell=floor(q);
  float id=hash(cell);
  vec2 d=fract(q)-.17-.66*vec2(hash(cell+33.),hash(cell-11.));
  float r=length(d)*resolution.y/grid;
  float brightness=pow(id,8.);
  float shine=.91+.09*sin(seconds*(.4+id)+id*420.);
  float size=.35+.001*resolution.y;
  float glow=exp(-r*r/(size*size)*2.)+.092*exp(-r/2.7);
  return mix(vec3(.61,.77,1.),vec3(1.,.89,.69),hash(cell+2.))*brightness*shine*glow;
}
// Reconstruct the visible hemisphere, rotate around the tilted polar axis,
// then sample longitude/latitude panoramas in their native orientation.
vec3 earth(vec3 sky,vec2 q,float radius){
  float r=length(q),aa=1.25/(resolution.y*radius);
  vec3 air=vec3(.16,.56,1.);
  sky+=air*(.35*exp(-abs(r-1.)*46.)+.09*exp(-abs(r-1.)*8.))*(.68-.35*q.x);
  if(r>1.+aa)return sky;
  vec3 normal=vec3(q,sqrt(max(0.,1.-dot(q,q))));
  vec3 axis=normal;axis.xy=turn(.235)*axis.xy;axis.yz=turn(-.26)*axis.yz;
  vec2 uv=vec2(.5+atan(axis.x,axis.z)/(2.*PI)+.229+seconds*.007,
               .5-asin(clamp(axis.y,-1.,1.))/PI);
  vec3 surface=texture(albedo,uv).rgb;
  vec3 lamps=texture(lights,uv).rgb;
  float mist=texture(clouds,uv+vec2(.035+seconds*.00083,0.)).r;
  vec3 light=normalize(vec3(-.96,.38,.15));
  float cosine=dot(normal,light);
  float day=smoothstep(-.095,.13,cosine);
  float lambert=sqrt(max(0.,cosine));
  float sea=smoothstep(.02,.115,surface.b-surface.r);
  vec3 blue=mix(surface*1.13,surface*vec3(.74,1.15,1.47)+vec3(.005,.07,.14),sea);
  float sparkle=pow(max(0.,dot(normal,normalize(light+vec3(0.,0.,1.)))),48.);
  vec3 lit=mix(blue,vec3(1.,.986,.966),clamp(mist*1.35,0.,1.))*(.24+.85*lambert);
  lit+=sparkle*sea*vec3(.72,.72,.62)*(1.-mist);
  vec3 dark=vec3(.003,.012,.041)+lamps*vec3(.42,.44,.4)+vec3(.024,.054,.09)*mist;
  dark+=vec3(1.,.71,.34)*smoothstep(.10,.57,lamps.r)*1.36;
  vec3 body=mix(dark,lit,day);
  body+=vec3(.56,.16,.038)*exp(-abs(cosine)*27.)*day;
  float rim=1.-normal.z;
  body+=mix(air,vec3(.64,.88,1.),pow(rim,8.))*(.18+.84*day)*pow(rim,2.5);
  return mix(sky,body,1.-smoothstep(1.-aa,1.+aa,r));
}
vec3 solar(vec3 sky,vec2 q,float radius){
  float r=length(q),t=seconds*.055;
  vec2 dir=q/max(.001,r);
  float d=max(0.,r-1.);
  float v=cloud(dir*11.+vec2(d*1.2-t,.2*t));
  float plume=noise(dir*63.+v*4.-t);
  float halo=exp(-d*3.9)*(.26+v*.84)+exp(-d*1.22)*.17;
  float rays=pow(max(0.,v+.25*plume),3.)*exp(-d*5.4);
  vec3 corona=vec3(1.,.34,.047)*(halo+.73*rays)+vec3(1.,.74,.38)*exp(-d*25.)*.72;
  // Arched, flickering prominences around the limb.
  for(int i=0;i<6;i++){
    float b=float(i)*1.047+.33*sin(float(i)*14.)+.05*t;
    vec2 p=turn(b)*q-vec2(.965,0.);
    float arc=length(p*vec2(.88,1.14))-.15-.04*sin(t*1.7+b*5.)+.035*(plume-.5);
    corona+=vec3(1.,.24,.028)*exp(-abs(arc)*83.)*.87;
  }
  sky+=corona;
  if(r>1.02)return sky;
  float z=sqrt(max(0.,1.-r*r));
  vec2 p=vec2(atan(q.x,z),asin(clamp(q.y,-1.,1.)))*4.+vec2(t,0.);
  float warp=cloud(p+vec2(-t,t));
  float turbulence=cloud(p*3.1+warp*3.+t*.39);
  float granules=noise(p*36.+warp*9.-t*2.);
  float furnace=clamp(.14+1.17*turbulence+.27*granules-.25*warp,0.,1.);
  vec3 star=mix(vec3(.90,.19,.024),vec3(1.24,1.01,.62),furnace*furnace);
  star+=vec3(.05,.16,.115)*z+vec3(.04,.16,.1)*pow(1.-z,5.);
  return mix(sky,star,1.-smoothstep(.994,1.01,r));
}
// Inclined disk. The radius-dependent phase winds the arms continuously;
// colder dust lanes sit just inside the bright star-forming ridges.
vec3 galaxy(vec2 point,float progress){
  vec2 q=turn(-.32)*point;
  q.y/=.46+.16*(1.-progress);
  q=turn(seconds*.016)*q;
  float r=length(q),a=atan(q.y,q.x);
  if(r>1.32)return vec3(0.);
  float irregular=cloud(q*9.);
  float fine=cloud(q*48.+irregular*3.);
  float theta=2.*a-5.8*log(r+.115)+(irregular-.5)*3.9;
  float arms=pow(.5+.5*cos(theta),2.5);
  float filaments=pow(.5+.5*cos(2.*theta+fine*4.),3.);
  float dust=smoothstep(.43,.7,fine+.23*cos(theta+.96))*smoothstep(.02,.3,r);
  float falloff=1.-smoothstep(.54,1.18,r+.19*(irregular-.5));
  float starsInArm=(.1+.8*arms+.22*filaments)*falloff;
  vec3 old=vec3(1.,.66,.38)*(.72*exp(-6.2*r)+.17*exp(-2.*r));
  vec3 young=mix(vec3(.20,.46,1.),vec3(.85,.86,1.),fine);
  vec3 disk=old+young*starsInArm*(.26+1.3*fine*fine);
  disk+=vec3(1.,.25,.38)*smoothstep(.69,.85,cloud(q*72.))*arms*.79;
  disk*=1.-.82*dust;
  float speck=textureLod(grain,q*2.9,0.).g;
  disk+=young*pow(speck,12.)*(starsInArm+.12)*1.74;
  disk+=vec3(1.,.89,.68)*1.25*exp(-19.*r);
  return disk*falloff;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y;
  float g=smoothstep(2.08,2.93,level);
  vec2 bg=turn(level*.051)*p;
  float haze=cloud(p*2.85+vec2(level*.14,2.));
  vec3 col=vec3(.009,.018,.052)+vec3(.018,.063,.11)*haze*haze;
  col+=vec3(.05,.055,.145)*smoothstep(.46,.74,haze)*.55;
  col+=stars(bg*(1.+level*.047),55.,13.)*.69+stars(bg*(1.+level*.17),24.,61.)*1.04;
  if(g>0.){
    float size=mix(2.6,min(.735,.49*resolution.x/resolution.y),pow(g,.59));
    vec2 center=vec2(-.42,.025)*(1.-g);
    col=col*(1.-.38*g)+galaxy((p-center)/size,g)*g;
    col+=vec3(1.,.65,.34)*exp(-length(p-center)*17.)*.74*g;
  }
  if(sun.z>.001){
    vec2 q=(p-sun.xy)/sun.z;
    if(length(q)<8.)col=solar(col,q,sun.z);
    col+=vec3(1.,.49,.14)*.075*exp(-abs(p.y-sun.y)*140.-abs(p.x-sun.x)*2.4)*smoothstep(.01,.16,sun.z);
  }
  if(globe.z>.001){
    vec2 q=(p-globe.xy)/globe.z;
    if(length(q)<1.92)col=earth(col,q,globe.z);
  }
  col*=1.-.12*smoothstep(.42,1.14,length(p));
  frag=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}
