import re
TOK=re.compile(r'[MLHVQCZmlhvqcz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?')
def parse(d):
    """absolute M L H V Q C Z only -> list of contours, each list of (cmd, pts) with pts absolute"""
    t=TOK.findall(d); i=0; cs=[]; cur=None; x=y=0; cmd=None
    def num():
        nonlocal i
        v=float(t[i]); i+=1; return v
    while i<len(t):
        if re.match(r'[A-Za-z]',t[i]): cmd=t[i]; i+=1
        if cmd=='M':
            x,y=num(),num(); cur=[('M',[(x,y)])]; cs.append(cur); cmd='L'
        elif cmd=='L': x,y=num(),num(); cur.append(('L',[(x,y)]))
        elif cmd=='H': x=num(); cur.append(('L',[(x,y)]))
        elif cmd=='V': y=num(); cur.append(('L',[(x,y)]))
        elif cmd=='Q':
            a=(num(),num()); x,y=num(),num(); cur.append(('Q',[a,(x,y)]))
        elif cmd=='C':
            a=(num(),num()); b=(num(),num()); x,y=num(),num(); cur.append(('C',[a,b,(x,y)]))
        elif cmd in 'Zz': cur.append(('Z',[]))
        else: raise ValueError(cmd)
    return cs
def bbox(c):
    xs=[p[0] for _,ps in c for p in ps]; ys=[p[1] for _,ps in c for p in ps]
    return min(xs),max(xs),min(ys),max(ys)
def fmt(v,dp=1):
    s=f'{v:.{dp}f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0','') else s
def emit(c,dx=0,dy=0,dp=1):
    o=''
    for k,ps in c:
        if k=='Z': o+='Z'; continue
        o+=k+' '.join(f'{fmt(px+dx,dp)} {fmt(py+dy,dp)}' for px,py in ps)
    return o
