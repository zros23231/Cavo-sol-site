# Every mesh in the Rhino file, with its layer, material and block placement -> a pickle for build.py.
import rhino3dm as r, collections, numpy as np, pickle, sys
m=r.File3dm.Read(sys.argv[1]);L=list(m.Layers);out=[];miss=collections.Counter()
D={str(d.Id):d for d in m.InstanceDefinitions}
idx={str(o.Attributes.ObjectId):o for o in m.Objects}
def tri(M):
    if M is None: return None
    v=np.array([(p.X,p.Y,p.Z) for p in M.Vertices],float);f=[]
    for i in range(len(M.Faces)):
        a,b,c,d=M.Faces[i];f.append((a,b,c))
        if c!=d: f.append((a,c,d))
    return (v,np.array(f,int)) if len(v) and f else None
def prof(c):
    try:
        ok=c.TryGetPolyline()
        P=[(p.X,p.Y,p.Z) for p in ok] if ok is not None else []
        if len(P)>2: return np.array(P)
    except Exception as e: pass
    d=c.Domain;return np.array([(lambda p:(p.X,p.Y,p.Z))(c.PointAt(d.T0+(d.T1-d.T0)*i/64)) for i in range(65)])
def exm(g):
    import mapbox_earcut as me
    a,b=g.PathStart,g.PathEnd;D=np.array([b.X-a.X,b.Y-a.Y,b.Z-a.Z])
    ax=int(np.argmax(abs(D)));k=[i for i in range(3) if i!=ax]
    R=[]
    for i in range(g.ProfileCount):
        P=prof(g.Profile3d(i,0.0))
        if np.allclose(P[0],P[-1]): P=P[:-1]
        R.append(P)
    V=[];F=[];n=0
    for P in R:
        m_=len(P);V+=[P,P+D]
        for i in range(m_):
            j=(i+1)%m_;F+=[(n+i,n+j,n+m_+j),(n+i,n+m_+j,n+m_+i)]
        n+=2*m_
    A=np.vstack(R);e=np.cumsum([len(P) for P in R])
    T=me.triangulate_float64(A[:,k].astype(float),e.astype(np.uint32)).reshape(-1,3)
    V+=[A,A+D];F+=[tuple(t+n) for t in T]+[tuple(t[::-1]+n+len(A)) for t in T]
    return np.vstack(V),np.array(F,int)
def meshes(g):
    t=type(g).__name__
    if t=='Mesh': return [tri(g)]
    if t=='Extrusion':
        q=tri(g.GetMesh(r.MeshType.Any))
        return [q] if q else [exm(g)]
    if t=='Brep': return [tri(g.Faces[i].GetMesh(r.MeshType.Any)) for i in range(len(g.Faces))]
    return []
def mat(a):
    s=str(a.MaterialSource).split('.')[-1];k=a.MaterialIndex if 'Object' in s else L[a.LayerIndex].RenderMaterialIndex
    if k<0 or k>=len(m.Materials): return None
    q=m.Materials[k];return (q.Name,q.DiffuseColor[:3])
def add(o,X,parent=None,depth=0):
    g=o.Geometry;a=o.Attributes;t=type(g).__name__
    if t.startswith('InstanceReference'):
        d=D.get(str(g.ParentIdefId))
        x=np.array([[getattr(g.Xform,f'M{i}{j}') for j in range(4)] for i in range(4)])
        for i in (d.GetObjectIds() if d else []):
            c=idx.get(str(i))
            if c is not None and depth<5: add(c,X@x,parent or L[a.LayerIndex].FullPath,depth+1)
        return
    if t not in('Mesh','Extrusion','Brep'): return
    ms=[q for q in meshes(g) if q];ln=L[a.LayerIndex].FullPath
    if not ms: miss[(ln,t)]+=1;return
    n=0;V=[];F=[]
    for v,f in ms: V.append(v);F.append(f+n);n+=len(v)
    V=np.vstack(V);V=(np.c_[V,np.ones(len(V))]@X.T)[:,:3]
    out.append(dict(layer=ln,parent=parent,name=a.Name,mat=mat(a),col=tuple(a.ObjectColor[:3]),type=t,v=V,f=np.vstack(F),vis=L[a.LayerIndex].IsVisible and a.Visible))
for o in m.Objects:
    if o.Attributes.IsInstanceDefinitionObject: continue
    add(o,np.eye(4))
pickle.dump(out,open(sys.argv[2],'wb'))
print(len(out),'missing mesh',dict(miss));tot=0
G=collections.defaultdict(list)
for q in out: G[(q['layer'],q['parent'],q['mat'],'',q['type'])].append(q)
for k,v in sorted(G.items(),key=lambda x:str(x[0])):
    lo=np.min([q['v'].min(0) for q in v],0);hi=np.max([q['v'].max(0) for q in v],0);print(k,len(v),'tri',sum(len(q['f']) for q in v),lo.round(1),hi.round(1))
