#include <bits/stdc++.h>
using namespace std;
extern "C" size_t WebPEncodeRGB(const uint8_t*, int, int, int, float,uint8_t**);
struct V{
 float x,y,z;
 V operator+(V s) const{return {x+s.x,y+s.y,z+s.z};}
 V operator-(V s) const{return {x-s.x,y-s.y,z-s.z};}
 V operator*(float a) const{return {x*a,y*a,z*a};}
 V operator*(V a) const{return {x*a.x,y*a.y,z*a.z};}
};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V norm(V a){return a*(1.f/sqrtf(1e-14f+dot(a,a)));}
float sat(float t){return clamp(t,0.f,1.f);}
V mix(V a,V b,float t){return a+(b-a)*t;}
struct Tri{V a,b,c,col;float type;};
struct Face{V n,col;int mat;};
struct Camera{
 V eye,f,r,u;
 float w,h,zoom;
 bool sun;
 Camera(V e,V a,int width,int height,float zz,bool shadow=false):eye(e),w(width*.5f),h(height*.5f),zoom(zz),sun(shadow){f=norm(a-e);r=norm(cross(f,{0,1,0}));u=norm(cross(f,r));}
 V project(V p)const{
  p=p-eye;float z=dot(p,f),scale=sun?zoom:zoom/z;
  return {w+dot(p,r)*scale,h+dot(p,u)*scale,sun?-z:1.f/z};
 }
 V world(int x,int y,float z){return eye+(f+r*((x-w)/zoom)+u*((y-h)/zoom))*z;}
};
const int W=1680,H=1008,S=2670;
struct Pix{float iz=-1e5;int id=-1;};
vector<Pix> pix(W*H),gl(W*H),sm(S*S);
vector<Face> faces;
void draw(const Camera& cam,const Tri& t,int id,Pix* buf){
 int w=2*cam.w,h=2*cam.h;
 V a=cam.project(t.a),b=cam.project(t.b),c=cam.project(t.c);
 if(!cam.sun&&min({a.z,b.z,c.z})<0)return;
 int x0=max(0,int(ceilf(min({a.x,b.x,c.x})))),x1=min(w-1,int(floorf(max({a.x,b.x,c.x}))));
 int y0=max(0,int(ceilf(min({a.y,b.y,c.y})))),y1=min(h-1,int(floorf(max({a.y,b.y,c.y}))));
 if(x0>x1||y0>y1)return;
 V p=b-a,q=c-a;
 float det=p.x*q.y-p.y*q.x;if(abs(det)<1e-7f)return;
 float du=q.y/det,dv=-p.y/det;
 for(int y=y0;y<=y1;y++){
  float v0=(y-a.y)*p.x/det,u0=-(y-a.y)*q.x/det;
  for(int x=x0;x<=x1;x++){
   float u=u0+(x-a.x)*du,v=v0+(x-a.x)*dv;
   if(u>=-.000002&&v>=-.000002&&u+v<=1.000002){
    float iz=a.z+p.z*u+q.z*v; Pix& k=buf[y*w+x];if(iz>k.iz)k={iz,id};
   }
  }
 }
}
unsigned hash32(unsigned a){a^=a>>16;a*=0x7feb352d;a^=a>>15;a*=0x846ca68b;a^=a>>16;return a;}
float rand1(int i){return hash32(i)*(1.f/4294967296.f);}
int main(int argc,char**argv){
 string mode=argv[2];
 V eye={67,35,-111}, center={22,10.5,-25};
 float span=81;
 if(mode=="high"){eye={57,78,-81};center={22,11,-21};span=71;}
 if(mode=="cut"){eye={29,77,-95};center={21,11.5,-22};span=99;}
 if(argc>=8){
  float lo=atof(argv[3]),z=atof(argv[4]),hi=atof(argv[5]),side=atof(argv[7]);
  float mid=20+((hi+lo)*.5f-20)*.65f;
  center={mid,12.f,(z-16)*.5f};
  eye=center+V{side*76,47,-152};
  span=max(91.f,(hi-lo)*1.12f+14.f+(-z-40)*.43f);
  if(mode=="cut"){
   center={.5f*(lo+hi),11.5f,.5f*(z+4)};
   eye=center+V{9,160,-106};
   span=max(78.f,max((hi-lo)*1.38f,(12-z)*1.75f+10.f));
  }
 }
 if(mode=="front"){center={10,12.7,13};eye=center+V{-55,31,180};span=126;}
 bool wild=argc>=19&&atoi(argv[7])==4;
 bool pond=argc>=12&&atoi(argv[7])>=3;
 bool dusk=pond&&mode=="rear";
 float east=pond?atof(argv[8]):0, joint=pond?atof(argv[9]):0;
 float dining=pond?atof(argv[10]):0, lounge=pond?atof(argv[11]):0;
 if(argc>=8&&atoi(argv[7])>=2){
  float lo=atof(argv[3]),z=atof(argv[4]),hi=atof(argv[5]),mid=(lo+hi)*.5f;
  if(mode=="front"){
   center={-18.0f,11.5f,15};eye=center+V{-21,28,225};span=149;
  }else if(mode=="cut"){
   center={mid,11.5f,.5f*(z+6)};
   eye=center+V{9,202,-115};
   span=max(92.f,max((hi-lo)*1.28f,(12-z)*1.75f+11.f));
  }else if(dusk){
   center={18+.52f*(hi-46)+.40f*(lo+8),11.55f,-19};
   eye=center+V{33,-6.55f,-69};
   span=78+1.06f*(hi-46)+.99f*(-lo-8)+1.3f*max(0.f,-z-41);
  }else if(pond){
   center={17+.53f*(mid-18),11,-16+.31f*(z+41)};
   eye=center+V{95,81,-132};
   span=max(112.f,105.f+max(0.f,hi-46)*.75f+max(0.f,-z-40)*.45f+max(0.f,-8-lo)*.48f);
  }else{
   center={24+.6f*(mid-26),11.4f,-19+.33f*(z+41)};
   eye=center+V{119,53,-144};
   span=max(93.f,85.f+max(0.f,hi-50)*.65f+max(0.f,-z-40)*.54f+max(0.f,2-lo)*.45f);
  }
 }
 if(wild){
  eye={strtof(argv[12],nullptr),strtof(argv[13],nullptr),strtof(argv[14],nullptr)};
  center={strtof(argv[15],nullptr),strtof(argv[16],nullptr),strtof(argv[17],nullptr)};
  span=2.f*(float(W)/H)*tanf(strtof(argv[18],nullptr)*M_PI/360.f)*sqrtf(dot(eye-center,eye-center));
 }
 const float distance=sqrtf(dot(eye-center,eye-center));
 Camera cam(eye,center,W,H,W*distance/span);
 V light=norm({.78f,.99f,mode=="front"?.65f:-.65f}); Camera sun(center+light*170,center,S,S,S/(wild?max(164.f,span*1.24f):argc>=8&&atoi(argv[7])>=2?175.f:99.f),true);
 // The low rear camera intersects the large triangles of the lawn.
 // Seed its visible plane analytically, so near clipping leaves no gaps.
 if(dusk){
  faces.push_back({{0,1,0},{.17,.32,.14},0});
  for(int y=0;y<H;y++){
   float iz=-(cam.f.y+cam.u.y*((y-cam.h)/cam.zoom))/(eye.y+.55f);
   if(iz>1.f/(wild?distance+61.f:129.f))fill_n(&pix[y*W],W,Pix{iz,0});
  }
 }
 Tri t;
 while(fread(&t,sizeof(Tri),1,stdin)==1){
  int id=faces.size();V n=norm(cross(t.b-t.a,t.c-t.a));if(dot(n,eye-t.a)<0)n=n*-1;
  faces.push_back({n,t.col,int(t.type)});
  draw(cam,t,id,t.type==1?gl.data():pix.data());
  if(t.type!=1)draw(sun,t,id,sm.data());
 }
 vector<unsigned char> rgb(W*H*3/4);
 // A soft blue hour sky and distant trees. Break up the crowns at three
 // scales so the illustrated skyline stays legible at card size.
 vector<float> tree(W);
 if(dusk)for(int x=0;x<W;x++){
  float t=0;
  for(int size:{170,49,13,4}){
   int k=x/size;float f=x/float(size)-k;
   float l=rand1(117*size+k),r=rand1(117*size+k+1);
   t+=(l+(r-l)*f*f*(3-2*f)-.5f)*sqrtf(size)*5;
  }
  tree[x]=.535f*H+t;
 }
 auto shade=[&](int x,int y)->V{
  int i=x+W*y;Pix px=pix[i];
  V color=mix({.83,.89,.90},{.995,.978,.933},sat(float(y)/H*3));
  if(dusk){
   float v=float(y)/H;
   color=mix({.43,.57,.75},{.85,.889,.95},sat(v*1.6f));
   if(y>tree[x])color=mix({.24,.316,.293},{.105,.16,.15},sat((y-tree[x])/100.f))*(1+.18f*(rand1(i)-.5f));
  }
  bool behind=gl[i].id>=0&&gl[i].iz>px.iz;
  float z=10000;
  if(px.id>=0){
   z=1.f/px.iz; Face face=faces[px.id];V n=face.n,P=cam.world(x,y,z),c=face.col;
   float diff=max(0.f,dot(light,n)),lightlevel=0;
   if(diff>.001f){
    V proj=sun.project(P+n*.067f);int sx=round(proj.x),sy=round(proj.y);
    if(sx>1&&sx<S-2&&sy>1&&sy<S-2){
     for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++)lightlevel+=sm[(sy+dy)*S+sx+dx].iz<=proj.z+.046f;
     lightlevel/=9.f;
    }else lightlevel=1;
   }
   float edge=0,ao=0;
   if(x>=32&&y>=32&&x<W-32&&y<H-32){
    for(int offset:{1,-1,W,-W}){
     auto adj=pix[i+offset];if(adj.id<0)edge=max(edge,.86f);
     else if(px.id!=adj.id){
      float delta=abs(z-1/adj.iz);edge=max(edge,delta>.35f?.73f:dot(n,faces[adj.id].n)<.8f?.42f:0.f);
     }
    }
    for(int offset:{4,-4,4*W,-4*W,11+9*W,11-9*W,-11+9*W,-11-9*W,31,-31,31*W,-31*W}){
     auto adj=pix[i+offset];if(adj.id<0)continue;
     float delta=z-1/adj.iz;
     if(delta>.04f&&delta<4.f){
      V Q=cam.world((i+offset)%W,(i+offset)/W,1/adj.iz);V dir=Q-P;
      ao+=max(0.f,dot(n,norm(dir))-.07f)/(1.f+.35f*dot(dir,dir));
     }
    }
   }
   if(face.mat==4){
    float grain=abs(n.y)>.7f?P.z:(abs(n.x)>.6f?P.z:P.x);
    c=c*(.96f+.11f*rand1(floor(grain*3))+rand1(floor(grain*20))*.06f);
   }
   float amb=.36f+.24f*n.y;
   V linear=c*(V{.95,1.01,1.08}*amb+V{1.05,1,.87}*(1.18f*lightlevel*diff));
   if(dusk){
    // One broad source inside each wing plus warm pools below the overhang.
    auto glow=[&](V pos,float radius){
     V d=P-pos;return radius*radius/(radius*radius+dot(d,d));
    };
    float west=glow({30,18,lounge+5},7.8f)+glow({14,18,lounge+5},7);
    float eastGlow=glow({(east+joint)/2,18,dining+6},8);
    float court=glow({0,6,-25},5)+glow({12,6,-23},4)+glow({29,7,-23},5);
    bool upper=P.y>11.45f;
    float lamp=upper?(west+eastGlow)*.58f:court*.72f;
    if(behind)lamp+=upper?.75f:.63f;
    if(!behind&&upper&&n.y>-.45f)lamp*=.16f;
    V ambient=V{.42,.58,.85}*(.44f+.25f*n.y+.23f*diff*lightlevel);
    linear=c*(ambient+V{1,.53,.135}*lamp)+V{.018,.023,.03};
    if(P.y<-.52f){
     float grass=rand1(i)*.37f+rand1(y/3)*.067f+cosf(P.x*1.3f+P.z*.48f)*.019f;
     linear=V{.085,.18,.089}*(.31f+grass+.36f*lightlevel+.39f*sat((111-z)/74));
    }
   }
   if(face.mat==3)linear={1,.88,.6};
   linear=linear*max(.28f,1.f-.139f*ao);
   color={sqrtf(linear.x),sqrtf(linear.y),sqrtf(linear.z)};
   float gray=dot(color,{.30,.55,.15});
   color=mix(color,{gray,gray,gray},.205f);
   if(dusk){
    color=mix(color,{.46,.56,.69},.16f*sat((z-(wild?distance+19.f:100.f))/55));
    if(P.y<-.52f)edge*=.04f;
   }else{
    float haze=wild?.047f+.145f*sat(.5f+(z-distance)/151.f):.052f+.36f*sat((z-92)/55);
    color=mix(color,{.95,.95,.91},haze);
    if(P.y<-.5f){edge*=.13f;color=mix(color,{.94,.935,.87},.42f);}
   }
   color=mix(color,{.105,.137,.153},edge*.74f);
  }
  if(behind){
   V P=cam.world(x,y,1/gl[i].iz),n=faces[gl[i].id].n;
   float fade=.24f+.28f*sat((P.y-12)/13.f)+.27f*(1-abs(dot(cam.f,n)));
   if(dusk){
    float glass=abs(dot(n,cam.f)),sky=sat((P.y-16)/7);
    V reflection=mix({.19,.31,.37},{.56,.70,.875},sky);
    color=mix(color,reflection,.20f+.33f*(1-glass)+.13f*sky);
    float lit=sat((P.y-11)/3)*sat((24-P.y)/5);
    color=color+V{.108,.058,.004}*(.45f+.55f*lit);
   }else color=mix(color,mix({.42,.575,.625},{.78,.87,.905},sat(P.y/25.f)),fade);
  }
  float grain=(rand1(i)-.5f)*.039f;
  return color+V{grain,grain,grain};
 };
 for(int y=0;y<H;y+=2)for(int x=0;x<W;x+=2){
  V c=(shade(x,y)+shade(x+1,y)+shade(x,y+1)+shade(x+1,y+1))*.25f;
  int i=((y/2)*(W/2)+x/2)*3;
  rgb[i]=255*sat(c.x);rgb[i+1]=255*sat(c.y);rgb[i+2]=255*sat(c.z);
 }
 uint8_t* out;size_t size=WebPEncodeRGB(rgb.data(),W/2,H/2,W/2*3,82,&out);
 FILE* f=fopen(argv[1],"wb");fwrite(out,1,size,f);fclose(f);
}
