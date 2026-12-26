# Rhino parts (parts.pkl) -> one light GLB: merged by material, y up, ambient light baked into vertex colour.
import pickle,numpy as np,trimesh,sys,time
from trimesh.ray.ray_pyembree import RayMeshIntersector
rng=np.random.default_rng(7);t0=time.time()
P=pickle.load(open(sys.argv[1],'rb'));G={}
CX,CY=-10.45,11.0      # middle of the building in the Rhino file, metres
BARK,LEAVES,GROUND=2634,2635,1393  # the planter tree's two meshes; numbers follow the file's object order
def put(k,v,f):
    G.setdefault(k,[]).append((np.asarray(v,float),np.asarray(f,int)))
def box(k,x0,y0,z0,x1,y1,z1):
    m=trimesh.creation.box(bounds=[[x0,y0,z0],[x1,y1,z1]]);put(k,m.vertices,m.faces)
def mir(k,x0,y0,z0,x1,y1,z1):
    box(k,x0,y0,z0,x1,y1,z1);box(k,2*CX-x1,y0,z0,2*CX-x0,y1,z1)
def cyl(k,a,b,r,s=14):
    m=trimesh.creation.cylinder(radius=r,segment=[a,b],sections=s);put(k,m.vertices,m.faces)
# ---- the architect's model
FL=[3.2,6.7,10.1,13.6]
bad=[]
for i,q in enumerate(P):
    v,f=q['v'],q['f'];lo,hi=v.min(0),v.max(0);L=q['layer'];l=L.split('::')[-1]
    if l in('Seals','Hardware','F1','Defpoints') or lo[0]<-23 or hi[0]>.5 or lo[1]<-4 or hi[1]>26: continue
    if L=='blocks boundary':
        z0,z1=lo[2],hi[2];c=v[abs(v[:,2]-z0)<.004][:,:2]
        from scipy.spatial import ConvexHull
        h=c[ConvexHull(c).vertices]
        A=h
        # thickness runs across the wall; the long direction is the one closest to the wall line (nearest edge of the plot)
        cen=(A.min(0)+A.max(0))/2;n=None
        if cen[0]<-20.6 and cen[1]>2.3: n=np.array([1.,0])
        elif cen[0]>-17.6: n=np.array([0,1.])
        else:
            n=cen-np.array([-17.67,2.55]);n/=np.linalg.norm(n)
        t=np.array([-n[1],n[0]]);w=abs((A-cen)@t).max();d=.1;hh=(z1-z0)/2;zc=(z0+z1)/2;r=.071
        V=[]
        for s in(-1,1):
            for a,b in((w,hh),(r,r)):
                for su,sv in((-1,-1),(1,-1),(1,1),(-1,1)):
                    p=cen+t*su*a+n*s*d;V.append((p[0],p[1],zc+sv*b))
        F=[]
        for j in range(4):
            k=(j+1)%4
            for (a,b,c_,d_) in((j,k,4+k,4+j),(8+k,8+j,12+j,12+k),(4+j,4+k,12+k,12+j)): F+=[(a,b,c_),(a,c_,d_)]
        F+=[(3,2,10),(3,10,11)]
        put('stucco2',V,F);continue
    if q['mat'] and q['mat'][0]=='Metal' and q['type']=='Mesh':
        if i==BARK: tr=(v,f)
        if i==LEAVES: lv=(v,f)
        continue
    if l=='Frame' and 'Alumil' in L or l=='alum': k='bronze'
    elif 'Ceiling' in L or l=='Frame': k='steel'
    elif l=='Leaf': k='oak'
    elif l=='Bases': k='stucco'
    elif l=='Mulch': k='soil'
    elif L=='Alumil::Glass' : k='glass'
    elif l=='glass' or L=='Default' and q['mat'] and q['mat'][0]=='Glass': k='glass' if hi[2]-lo[2]>1.5 else 'rail'
    elif L=='Default' and q['mat'] and q['mat'][0]=='Metal': continue
    elif i==GROUND: k='paving'
    elif l=='slabs':
        tri=v[f];n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);nz=n[:,2]/(np.linalg.norm(n,axis=1)+1e-12)
        up=(abs(nz)>.95)&(tri[:,:,2].max(1)>hi[2]-.012)
        # thin sheets with no underside still need to face up
        g=f.copy();fl=up&(nz<0);g[fl]=g[fl][:,::-1]
        if up.any(): put('floor',v,g[up])
        if (~up).any(): put('stucco',v,f[~up])
        continue
    elif L=='Default':
        inside=lo[0]>-17.4 and hi[0]<-3.5 and lo[1]>5.2 and hi[1]<17.25 and lo[2]>3
        k='plaster' if inside else 'stucco'
    else: continue
    if q['type']!='Mesh':
        c=trimesh.Trimesh(v,f,process=False);c.merge_vertices(digits_vertex=5)
        if c.is_watertight and c.volume<0: f=f[:,::-1]
        elif not c.is_watertight: bad.append((i,L,k,len(f)))
    put(k,v,f)
print('open parts',len(bad),bad[:12]);print('model',time.time()-t0)
# ---- what the renders show and the model does not hold
R=17.0
# pergola with solar panels
xs=[-16.3,-12.45,-8.45,-4.6];y0,y1=9.7,14.6;zt=19.75
for x in xs:
    for y in(y0,y1): box('timberdark',x-.07,y-.07,R,x+.07,y+.07,zt-.2)
    box('timberdark',x-.07,y0-.25,zt-.2,x+.07,y1+.25,zt)
for y in(y0-.25,y1+.13): box('timberdark',xs[0]-.07,y,zt-.2,xs[-1]+.07,y+.12,zt)
for b in range(3):
    a0,a1=xs[b]+.1,xs[b+1]-.1;n=4;w=(a1-a0)/n
    for i in range(n):
        for j in range(3):
            h=(y1-y0+.3)/3;box('pv',a0+i*w+.012,y0-.15+j*h+.012,zt+.02,a0+(i+1)*w-.012,y0-.15+(j+1)*h-.012,zt+.055)
# pools, one per side, with a stucco surround and steps
for s in(0,1):
    X=lambda x:x if s==0 else 2*CX-x
    def B(k,x0,ya,za,x1,yb,zb): box(k,min(X(x0),X(x1)),ya,za,max(X(x0),X(x1)),yb,zb)
    px0,px1,py0,py1,h=-15.9,-11.9,6.5,9.1,.95
    for (a,b,c,d) in((px0,py0,px1,py0+.28),(px0,py1-.28,px1,py1),(px0,py0+.28,px0+.28,py1-.28),(px1-.28,py0+.28,px1,py1-.28)): B('stucco',a,b,R,c,d,R+h)
    B('pooltile',px0+.28,py0+.28,R,px1-.28,py1-.28,R+.25);B('water',px0+.28,py0+.28,R+.25,px1-.28,py1-.28,R+h-.1)
    for j in range(3): B('stucco',px1,py0+.3,R,px1+.9-j*.3,py1-.3,R+.24*(j+1))
    # sun loungers
    for x in(-14.35,-13.05):
        B('timberdark',x-.33,3.9,R+.18,x+.33,5.8,R+.24)
        for yy in(4.0,5.6): 
            for xx in(x-.28,x+.24): B('timberdark',xx,yy,R,xx+.05,yy+.05,R+.18)
        B('linen',x-.3,3.92,R+.24,x+.3,5.1,R+.33)
        a=np.array([(x-.3,5.1,R+.24),(x+.3,5.1,R+.24),(x+.3,5.85,R+.72),(x-.3,5.85,R+.72)]);n=np.array([0,-.05,.085])
        V=np.vstack([a,a+n]);V[:,0]=[X(p) for p in V[:,0]];put('linen',V,[(4,5,6),(4,6,7),(1,0,3),(1,3,2),(0,1,5),(0,5,4),(2,3,7),(2,7,6),(1,2,6),(1,6,5),(3,0,4),(3,4,7)] )
    # slatted screens against the stair core
    for j in range(8): B('timberdark',-16.2,16.35,R+.05+j*.14,-12.3,16.4,R+.15+j*.14)
    B('stucco2',-16.1,16.45,R,-12.4,17.1,R+1.0)
    # planter along the side wall of the roof
    B('stucco',-17.75,6.2,R,-17.3,15.6,R+.85);B('soil',-17.7,6.25,R+.8,-17.35,15.55,R+.86)
    # water tanks on the core
    for j in range(4):
        x=-15.3+j*1.28;cyl('tank',[X(x),17.95,20.62],[X(x),19.35,20.62],.27,20)
        for yy in(18.2,19.1):
            for dx in(-.2,.2): cyl('steel',[X(x+dx),yy,19.85],[X(x+dx*.7),yy,20.45],.018,5)
# planter between the two roof terraces
box('stucco',CX-.3,2.3,R,CX+.3,9.1,R+.8);box('soil',CX-.26,2.34,R+.75,CX+.26,9.06,R+.81)
# gates: dark vertical bars in the gaps of the pierced wall
def gate(a,b):
    a,b=np.array(a,float),np.array(b,float);n=int(np.linalg.norm(b-a)/.13)
    for i in range(n+1):
        p=a+(b-a)*i/n;box('steel',p[0]-.018,p[1]-.018,.06,p[0]+.018,p[1]+.018,1.45)
    lo,hi=np.minimum(a,b)-.025,np.maximum(a,b)+.025
    for z in(.08,1.4): box('steel',lo[0],lo[1],z,hi[0],hi[1],z+.05)
W=np.vstack([v for v,_ in G['stucco2'][:810]]);side=np.sort(W[(W[:,0]<-20.7)&(W[:,1]>2.4)][:,1]);j=np.where(np.diff(side)>1)[0];print('side gaps',[(side[k],side[k+1]) for k in j],'front end',W[W[:,1]<0][:,0].max())
for k in j: gate((-21.0,side[k]+.05),(-21.0,side[k+1]-.05))
gate((W[W[:,1]<0][:,0].max()+.05,-.77),(-.1,-.77));box('stucco',-.2,-.87,0,0,.0,1.06)
# sheer curtains just behind the glass
def curtain(p,q,z0,z1):
    p,q=np.array(p,float),np.array(q,float);L=np.linalg.norm(q-p);n=max(6,int(L/.045));t=(q-p)/L;m=np.array([-t[1],t[0]])
    s=np.linspace(0,1,n+1);c=p+(q-p)*s[:,None]+m*(.035*np.sin(s*L*2*np.pi/.16))[:,None]
    V=np.vstack([np.c_[c,np.full(n+1,z0)],np.c_[c,np.full(n+1,z1)]]);F=[]
    for i in range(n): F+=[(i,i+1,n+2+i),(i,n+2+i,n+1+i)]
    put('sheer',V,F)
for z in FL:
    a,b=z+.03,z+2.86
    for s in(-1,1):
        X=lambda x:CX+s*(x-CX)
        curtain((X(-15.85),4.72),(X(-14.5),4.72),a,b);curtain((X(-11.3),4.72),(X(-10.75),4.72),a,b)
        curtain((X(-16.45),14.5),(X(-16.45),15.5),a,b)
        for y in(9.15,11.35,12.95): curtain((X(-17.35),y),(X(-17.35),y+.42),a,b)
# simple furniture from the floor plan
for z in FL:
    def M_(k,x0,y0,x1,y1,h0,h1): mir(k,x0,y0,z+.02+h0,x1,y1,z+.02+h1)
    M_('linen',-14.05,5.1,-13.0,8.2,.1,.42);M_('linen',-14.05,5.1,-13.78,8.2,.42,.78);M_('linen',-14.05,7.95,-13.0,8.2,.42,.62)
    M_('oak',-12.6,6.1,-11.5,7.5,.28,.34);M_('oak',-12.4,6.3,-11.7,7.3,0,.28)
    M_('oak',-16.1,8.7,-14.7,9.6,.7,.75)
    for x in(-15.95,-14.9): M_('oak',x,8.8,x+.06,9.5,0,.7)
    for x in(-15.85,-15.25): M_('linen',x,8.2,x+.42,8.6,.05,.45);M_('linen',x,9.7,x+.42,10.1,.05,.45)
    M_('stucco2',-15.9,5.75,-14.95,8.0,0,.9);M_('oak',-15.95,5.7,-14.9,8.05,.9,.94)
    M_('stucco2',-17.15,5.4,-16.6,9.0,0,.92)
    M_('linen',-15.6,15.2,-14.0,17.05,.12,.52);M_('oak',-15.7,15.1,-13.9,17.12,.02,.14);M_('linen',-15.5,16.55,-14.1,17.0,.52,.66)
    M_('linen',-16.6,12.1,-15.2,13.95,.12,.5);M_('oak',-16.65,12.05,-15.15,14.05,.02,.14);M_('linen',-16.5,13.45,-15.3,13.9,.5,.64)
    # balcony: a small table, two chairs, a planter by the dividing wall
    M_('oak',-14.1,2.75,-13.5,3.35,.68,.72);M_('steel',-13.83,3.02,-13.77,3.08,0,.68)
    for x in(-14.85,-13.25): M_('oak',x,2.8,x+.5,3.3,.4,.45);M_('linen',x+.02,2.82,x+.48,3.28,.45,.5);M_('oak',x if x<-14 else x+.46,2.8,x+.04 if x<-14 else x+.5,3.3,.45,.85)
    M_('stucco',-11.35,2.35,-10.75,3.3,0,.55)
# ---- foliage: small leaf cards
def leaves(k,c,rad,n,size,droop=0):
    c=np.array(c,float);d=rng.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None]
    p=c+d*np.array(rad)*(rng.random(n)**.4)[:,None]
    if droop: p[:,2]-=droop*rng.random(n)**2
    a=rng.normal(size=(n,3));a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(a,rng.normal(size=(n,3)));b/=np.linalg.norm(b,axis=1)[:,None]
    s=size*(.7+.6*rng.random(n))[:,None]
    V=np.stack([p-a*s,p+b*s*.32,p+a*s,p-b*s*.32],1).reshape(-1,3);F=(np.arange(n)[:,None,None]*4+np.array([[0,1,2],[0,2,3]])).reshape(-1,3);put(k,V,F)
for s in(-1,1):
    X=lambda x:CX+s*(x-CX)
    for y in np.arange(6.4,15.5,.42):
        leaves('leaf',(X(-17.52),y,R+1.0),(.24,.3,.26),60,.085)
        if rng.random()<.62: leaves('leaf',(X(-18.2),y,R+1.05),(.12,.24,.14),70,.07,.55+rng.random()*.6)
    for z in FL:
        x=-11.05;leaves('leaf',(X(x),2.8,z+.95),(.32,.45,.42),230,.075)
    for z in FL[:2]:
        x,y=-16.7,3.1;cyl('stucco',[X(x),y,z],[X(x),y,z+.5],.27,18);cyl('bark',[X(x),y,z+.45],[X(x)+.05,y,z+1.25],.03,6);leaves('olive',(X(x),y,z+1.65),(.55,.55,.5),620,.075)
for y in np.arange(2.6,9,.4): leaves('lav',(CX,y,R+1.0),(.27,.26,.27),70,.09)
# ---- merge, soften curved edges, split long triangles, bake ambient light
def split(v,f,L):
    for _ in range(40):
        t=v[f];e=np.stack([np.linalg.norm(t[:,(i+1)%3]-t[:,i],axis=1) for i in range(3)],1);k=e.argmax(1);b=e.max(1)>L
        if not b.any(): break
        g=f[b];k=k[b];r=np.arange(len(g));a,c,d=g[r,k],g[r,(k+1)%3],g[r,(k+2)%3]
        m=(v[a]+v[c])/2;n=len(v)+np.arange(len(g));v=np.vstack([v,m]);f=np.vstack([f[~b],np.c_[a,n,d],np.c_[n,c,d]])
    return v,f
# leaf cards need the same attributes, just no splitting
CARD={'leaf','olive','lav'}
tv,tf=tr;lvv,lvf=lv;base=np.array([(tv[tv[:,2]<tv[:,2].min()+.05][:,0]).mean(),(tv[tv[:,2]<tv[:,2].min()+.05][:,1]).mean(),tv[:,2].min()])
occ=[]
for k,a in G.items():
    if k in('rail','glass','sheer','water')or k in CARD: continue
    for v,f in a: occ.append((v,f))
n=0;V=[];F=[]
for v,f in occ: V.append(v);F.append(f+n);n+=len(v)
g=trimesh.creation.box(bounds=[[-60,-60,-1],[40,60,-.26]]);V.append(g.vertices);F.append(g.faces+n)
RI=RayMeshIntersector(trimesh.Trimesh(np.vstack(V),np.vstack(F),process=False))
N=72;i=np.arange(N)+.5;ph=np.arccos(np.sqrt(1-i/N));th=np.pi*(1+5**.5)*i;H=np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)]
def ao(p,n,dist=9.):
    up=np.where(abs(n[:,2:3])<.9,[[0,0,1.]],[[1.,0,0]]);t=np.cross(up,n);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;b=np.cross(n,t);out=np.zeros(len(p))
    for h in H:
        d=t*h[0]+b*h[1]+n*h[2];o=p+n*.012+d*.004
        loc,ri,_=RI.intersects_location(o,d,multiple_hits=False)
        hit=np.zeros(len(p));dd=np.linalg.norm(loc-o[ri],axis=1);hit[ri]=np.clip(1-dd/dist,0,1)**.6;out+=1-hit
    return out/N
S=trimesh.Scene();T=lambda v:np.c_[v[:,0]-CX,v[:,2],-(v[:,1]-CY)];tot=0
def emit(k,v,f,nr,a):
    global tot
    m=trimesh.Trimesh(T(v),f,process=False,vertex_normals=T(nr+np.array([CX,CY,0])))
    if a is not None: c=np.clip(a*255,0,255).astype(np.uint8);m.visual=trimesh.visual.ColorVisuals(m,vertex_colors=np.c_[c,c,c,np.full(len(c),255,np.uint8)])
    S.add_geometry(m,node_name=k,geom_name=k);tot+=len(f);print(k,len(f),len(v),'' if a is None else round(float(a.mean()),2))
for k,a in G.items():
    n=0;V=[];F=[]
    for v,f in a: V.append(v);F.append(f+n);n+=len(v)
    v,f=np.vstack(V),np.vstack(F)
    if k in CARD:
        c=np.repeat(v.reshape(-1,4,3).mean(1),4,0);nr=np.tile([0,0,1.],(len(v),1));emit(k,v,f,nr,.45+.55*ao(c,nr,3));continue
    L={'stucco':1.1,'floor':1.1,'plaster':.9,'paving':1.2,'oak':2}.get(k,9)
    m=trimesh.Trimesh(v,f,process=False);m.merge_vertices(digits_vertex=4);m.update_faces(m.nondegenerate_faces(1e-7));
    v,f=split(np.asarray(m.vertices),np.asarray(m.faces),L)
    m=trimesh.Trimesh(v,f,process=False)
    m=trimesh.graph.smooth_shade(m,angle=np.radians(28)) if k not in('sheer','paving','floor') else m
    v,f,nr=np.asarray(m.vertices),np.asarray(m.faces),np.asarray(m.vertex_normals)
    if k in('floor','paving'): nr=np.tile([0,0,1.],(len(v),1)) if k=='floor' else nr
    a=None if k in('glass','rail','water','sheer') else ao(v,nr)
    if k in('stucco','stucco2','plaster') and a is not None:
        from scipy.spatial import cKDTree
        pr=cKDTree(np.c_[v,nr*.45]).query_pairs(.3,output_type='ndarray')
        for _ in range(3):
            w=np.ones(len(v));u=a.copy();np.add.at(u,pr[:,0],a[pr[:,1]]);np.add.at(u,pr[:,1],a[pr[:,0]]);np.add.at(w,pr[:,0],1);np.add.at(w,pr[:,1],1);a=u/w
    if k in('stucco','plaster','floor'): f=f[a[f].max(1)>.004]
    if k=='stucco': f=f[~((v[f][:,:,2].max(1)<.02))]
    used=np.unique(f);ix=np.zeros(len(v),int);ix[used]=np.arange(len(used));v,f,nr,a=v[used],ix[f],nr[used],None if a is None else a[used]
    emit(k,v,f,nr,a)
    print(' ',round(time.time()-t0,1),'s')
m=trimesh.Trimesh(tv-base,tf,process=False);m.merge_vertices(digits_vertex=4);S.add_geometry(trimesh.Trimesh(np.asarray(m.vertices)[:,[0,2,1]]*[1,1,-1],m.faces,process=False),node_name='treebark',geom_name='treebark')
S.add_geometry(trimesh.Trimesh((lvv-base)[:,[0,2,1]]*[1,1,-1],lvf,process=False),node_name='treeleaf',geom_name='treeleaf')
print('tree base',base-[CX,CY,0],'total tris',tot,time.time()-t0)
S.export(sys.argv[2])
