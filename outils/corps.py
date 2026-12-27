"""Modèle le coureur et le gorille du jeu (maillage lisse + squelette) dans jeu/*.bin.
   python3 outils/corps.py   (demande numpy et scikit-image)"""
import numpy as np, json, struct, os
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float)
def cone(p,a,b,ra,rb):
    a,b=V(*a),V(*b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def ell(p,c,r):
    r=V(*r);q=(p-V(*c));k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/r**2,axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
def su(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def union(L,k):
    d=L[0]
    for e in L[1:]:d=su(d,e,k)
    return d
def bruit(p,f,s=0):
    return (np.sin(p[...,0]*f+s)*np.sin(p[...,1]*f*1.13+s*2)+np.sin(p[...,2]*f*.9+s*3)*np.sin(p[...,0]*f*.71+p[...,1]*f*.57))*.5
def m(c,s):return (c[0]*s,)+tuple(c[1:])

def coureur():
    os_={'bassin':(None,(0,.97,0)),'dos':('bassin',(0,1.10,.01)),'torse':('dos',(0,1.27,.01)),'cou':('torse',(0,1.49,.015)),'tete':('cou',(0,1.575,0))}
    for s,n in((-1,'G'),(1,'D')):
        os_.update({'bras'+n:('torse',(s*.185,1.435,.005)),'avant'+n:('bras'+n,(s*.357,1.19,.01)),'main'+n:('avant'+n,(s*.50,.985,0)),
        'cuisse'+n:('bassin',(s*.095,.93,0)),'tibia'+n:('cuisse'+n,(s*.105,.505,-.005)),'pied'+n:('tibia'+n,(s*.105,.09,.02))})
    def parts(p):
        q=p.copy();q[...,0]=np.abs(q[...,0]);P={}
        P['bassin']=union([ell(q,(0,.965,.0),(.158,.115,.112)),ell(q,(.075,.915,.05),(.092,.10,.085))],.05)
        P['dos']=ell(q,(0,1.10,0),(.132,.15,.092))
        P['torse']=union([ell(q,(0,1.31,0),(.165,.19,.112)),ell(q,(.115,1.29,.035),(.075,.155,.068)),cone(q,(0,1.505,.03),(.15,1.455,.02),.05,.05),ell(q,(.08,1.37,-.075),(.085,.065,.045)),ell(q,(.085,1.40,.075),(.075,.075,.04))],.045)
        P['cou']=cone(q,(0,1.46,.02),(0,1.58,.005),.062,.055)
        P['tete']=union([ell(q,(0,1.675,.008),(.076,.10,.096)),ell(q,(0,1.61,-.03),(.056,.07,.066)),ell(q,(.077,1.645,.012),(.012,.03,.02))],.025)
        A=[]
        B=union([ell(q,(.205,1.425,.005),(.068,.075,.07)),cone(q,(.20,1.41,.005),(.355,1.19,.01),.05,.040),cone(q,(.25,1.36,.03),(.32,1.26,.032),.036,.028),cone(q,(.255,1.33,-.025),(.31,1.25,-.025),.034,.03)],.03)
        C=union([cone(q,(.355,1.19,.01),(.50,.985,0),.040,.026),cone(q,(.375,1.17,.005),(.43,1.09,.0),.043,.034)],.03)
        D=union([ell(q,(.525,.945,-.005),(.032,.048,.032)),cone(q,(.505,.97,-.02),(.512,.93,-.045),.014,.012)],.015)
        T=union([cone(q,(.098,.92,0),(.105,.505,-.005),.090,.055),cone(q,(.105,.80,-.035),(.108,.60,-.03),.062,.046),cone(q,(.10,.80,.035),(.105,.58,.025),.060,.040)],.035)
        S=union([cone(q,(.105,.505,-.005),(.105,.09,.02),.052,.033),cone(q,(.112,.42,.03),(.108,.27,.03),.048,.030),cone(q,(.095,.40,.03),(.098,.30,.028),.042,.028)],.03)
        F=np.maximum(union([cone(q,(.105,.06,.055),(.112,.045,-.13),.050,.042),cone(q,(.105,.10,.03),(.107,.07,-.06),.042,.040)],.03),.004-q[...,1])
        g=p[...,0]<0
        for n,s in(('G',True),('D',False)):
            far=np.where(g==s,0,1)*.5*np.minimum(1,np.abs(p[...,0])*8)
            for k,v in(('bras',B),('avant',C),('main',D),('cuisse',T),('tibia',S),('pied',F)):P[k+n]=v+far
        return P
    def forme(p):
        P=parts(p);arm=np.minimum.reduce([union([P['bras'+n],P['avant'+n],P['main'+n]],.02) for n in'GD'])
        leg=np.minimum.reduce([union([P['cuisse'+n],P['tibia'+n]],.025) for n in'GD']);sh=np.minimum(P['piedG'],P['piedD'])
        tr=union([P['bassin'],P['dos'],P['torse']],.06);tr=su(tr,P['cou'],.04);tr=tr+.010*np.exp(-(p[...,0]/.014)**2)*np.clip(p[...,2]*20,0,1)*np.clip((p[...,1]-1.0)*8,0,1)*np.clip((1.46-p[...,1])*12,0,1)
        body=su(su(tr,arm,.045),leg,.05);head=su(P['tete'],P['cou'],.03);body=np.minimum(body,head)
        x,y,z=np.abs(p[...,0]),p[...,1],p[...,2]
        # vêtements : une épaisseur au-dessus du corps, avec des plis
        jup=np.minimum(P['cuisseG'],P['cuisseD']);sh2=su(union([P['bassin'],P['dos']],.05),jup,.07)-.017-.010*np.clip((.9-y)*4,0,1)-.004*np.sin(np.arctan2(z,x-.1)*7+y*12)*np.clip((.92-y)*6,0,1)
        sh2=np.maximum(np.maximum(sh2,.655-.02*(z>0)-y),y-1.045)
        enc=np.maximum(x-(.095+.10*np.clip((1.36-y)/.10,0,1)**1.5+.012*np.clip((y-1.45)*10,0,1)),-1)  # emmanchures
        col=y-(1.50-1.6*np.clip(.075-x,0,1)*(z>0)-2.0*np.clip(.075-x,0,1)*(z<=0))
        tk=np.maximum.reduce([su(tr,arm,.045)-.0085-.0035*np.sin(y*46+x*14)*np.clip((1.28-y)*6,0,1),enc,col,1.0-y])
        hair=np.maximum(np.maximum(P['tete']-.011-.003*bruit(p,120),(1.655-y)-.9*(z)),-(z+.075)-(y-1.70)*.6)
        cha=np.maximum(np.maximum(P['tibiaG'],-9)*0+np.minimum(P['tibiaG'],P['tibiaD'])-.004,y-.17)
        return body,{'short':sh2,'debardeur':tk,'cheveux':hair,'chaussure':sh-.004,'chaussette':cha}
    COL={'peau':(196,134,100),'short':(24,24,27),'debardeur':(205,16,12),'cheveux':(34,24,19),'chaussure':(235,235,238),'chaussette':(240,240,240)}
    def tot(p):
        b,C=forme(p);return np.minimum(b,np.minimum.reduce(list(C.values())))
    def couleur(p,n):
        b,C=forme(p);k=['peau']+list(C);D=np.stack([b]+[C[i] for i in list(C)],-1);i=D.argmin(-1);w=np.exp(-(D-D.min(-1,keepdims=True))/.0022);w/=w.sum(-1,keepdims=True);c=w@np.array([COL[a] for a in k],float)
        c[(i==k.index('chaussure'))&(p[...,1]<.028)]=(205,16,12);
        c[i==0]*=(.93+.07*bruit(p[i==0],25))[:,None];c[i==k.index('cheveux')]*=(.75+.5*(bruit(p[i==k.index('cheveux')],260)*.5+.5))[:,None]
        return c,np.where(i==k.index('debardeur'),1,0)
    return os_,parts,tot,couleur,((-.62,-.01,-.24),(.62,1.82,.2)),.0135,.035

def gorille():
    os_={'bassin':(None,(0,.72,.42)),'dos':('bassin',(0,.90,.15)),'torse':('dos',(0,1.05,-.12)),'cou':('torse',(0,1.22,-.36)),'tete':('cou',(0,1.30,-.50)),'machoire':('tete',(0,1.225,-.53))}
    for s,n in((-1,'G'),(1,'D')):
        os_.update({'bras'+n:('torse',(s*.31,1.12,-.25)),'avant'+n:('bras'+n,(s*.44,.63,-.20)),'main'+n:('avant'+n,(s*.40,.15,-.32)),
        'cuisse'+n:('bassin',(s*.17,.66,.42)),'tibia'+n:('cuisse'+n,(s*.27,.37,.22)),'pied'+n:('tibia'+n,(s*.25,.09,.46))})
    def parts(p):
        q=p.copy();q[...,0]=np.abs(q[...,0]);P={}
        P['bassin']=union([ell(q,(0,.73,.40),(.235,.21,.22)),ell(q,(.12,.68,.46),(.14,.15,.15))],.08)
        P['dos']=ell(q,(0,.84,.12),(.29,.28,.34))
        P['torse']=union([ell(q,(0,1.0,-.17),(.33,.29,.29)),ell(q,(.15,1.18,-.13),(.20,.12,.22)),ell(q,(.24,.98,-.02),(.14,.20,.24))],.08)
        P['cou']=cone(q,(0,1.18,-.25),(0,1.30,-.48),.20,.15)
        # tête : crête, arcade froncée, orbites creusées, nez large, babines
        H=union([ell(q,(0,1.345,-.51),(.128,.135,.145)),ell(q,(0,1.47,-.43),(.055,.10,.13)),ell(q,(.10,1.27,-.52),(.06,.09,.09))],.04)
        H=su(H,cone(q,(.012,1.372,-.672),(.088,1.398,-.618),.027,.024),.022)
        H=su(H,cone(q,(0,1.36,-.655),(0,1.285,-.725),.026,.030),.02)
        H=su(H,ell(q,(.066,1.298,-.645),(.036,.026,.032)),.025)
        H=su(H,ell(q,(0,1.243,-.672),(.086,.042,.088)),.025)
        H=su(H,ell(q,(.030,1.280,-.735),(.031,.022,.026)),.012)
        H=-su(-H,ell(q,(.046,1.345,-.682),(.026,.017,.026)),.010)
        H=-su(-H,ell(q,(.027,1.274,-.763),(.0125,.0095,.022)),.007)
        H=H+.0022*np.sin(q[...,1]*330+q[...,0]*90)*np.clip(1-np.abs(q[...,1]-1.31)*22,0,1)*(q[...,2]<-.66)
        J=union([ell(q,(0,1.168,-.645),(.074,.034,.082)),cone(q,(.075,1.19,-.56),(.05,1.165,-.66),.035,.028)],.03)
        P['tete']=H;P['machoire']=J;P['bouche']=ell(q,(0,1.203,-.672),(.071,.019,.092))
        P['tete']=np.minimum(P['tete'],ell(q,(.135,1.35,-.50),(.02,.04,.03)))
        B=union([ell(q,(.345,1.08,-.25),(.16,.19,.17)),cone(q,(.35,1.05,-.25),(.44,.63,-.20),.135,.10),cone(q,(.40,.92,-.17),(.44,.74,-.15),.09,.08)],.06)
        C=union([cone(q,(.44,.63,-.20),(.40,.15,-.32),.105,.07),cone(q,(.455,.55,-.21),(.44,.36,-.25),.115,.095)],.05)
        D=np.maximum(union([ell(q,(.40,.09,-.34),(.085,.075,.085))]+[cone(q,(.345+.037*i,.07,-.38),(.345+.037*i,.03,-.42),.030,.024) for i in range(4)],.015),.004-q[...,1])
        T=union([cone(q,(.17,.64,.42),(.27,.37,.22),.165,.105),cone(q,(.24,.60,.40),(.28,.42,.28),.12,.09)],.06)
        S=union([cone(q,(.27,.37,.22),(.25,.10,.46),.10,.058),cone(q,(.27,.32,.30),(.26,.2,.40),.075,.06)],.04)
        F=np.maximum(union([cone(q,(.25,.065,.50),(.275,.045,.24),.062,.052),cone(q,(.25,.05,.34),(.17,.04,.26),.036,.028)],.02),.004-q[...,1])
        g=p[...,0]<0
        for n,s in(('G',True),('D',False)):
            far=np.where(g==s,0,1)*.6*np.minimum(1,np.abs(p[...,0])*5)
            for k,v in(('bras',B),('avant',C),('main',D),('cuisse',T),('tibia',S),('pied',F)):P[k+n]=v+far
        return P
    def tot(p):
        P=parts(p);t=union([P['bassin'],P['dos'],P['torse']],.12);t=su(su(t,P['cou'],.10),su(P['tete'],P['machoire'],.018),.05)
        for n in'GD':t=su(t,union([P['bras'+n],P['avant'+n],P['main'+n]],.035),.08);t=su(t,union([P['cuisse'+n],P['tibia'+n],P['pied'+n]],.035),.08)
        t=t+.012*np.exp(-(p[...,0]/.05)**2)*(p[...,2]>-.3)*np.clip((p[...,1]-.8)*4,0,1)
        vis=np.clip(1-ell(p,(0,1.27,-.68),(.13,.17,.13))*18,0,1)
        t=t-(.004*bruit(p,38)+.003*bruit(p,90,2))*(1-vis)-.0012*bruit(p,210)*vis
        return -su(-t,P['bouche'],.006)
    def couleur(p,n):
        P=parts(p);x,y,z=np.abs(p[...,0]),p[...,1],p[...,2];c=np.tile(V(26,25,27),(len(p),1))
        sel=np.clip((n[...,1]*.9+n[...,2]*.35-.05+.16*bruit(p,22)-x*.9)*2.4,0,1)*np.clip((z+.12+.05*bruit(p,30))*7,0,1)*np.clip((y-.62)*6,0,1)
        c+=(V(150,150,152)-c)*sel[:,None]*.92
        nu=np.minimum(np.minimum(P['mainG'],P['mainD']),np.minimum(P['piedG'],P['piedD']))<.012
        vf=ell(p,(0,1.265,-.685),(.112,.142,.115));face=vf<0;poil=np.clip(vf*28,0,1)
        c[nu]=(48,44,45);poil[nu]=0;k=np.clip(1-vf*40,0,1)[:,None];c=c*(1-k)+V(43,38,39)*k*(1+.22*bruit(p,160))[:,None]
        orb=np.exp(-(np.maximum(ell(np.stack([x,y,z],-1),(.046,1.345,-.67),(.034,.022,.03)),0)/.008))[:,None];c=c*(1-.6*orb)
        bo=(P['bouche']<.004);c[bo]=(96,20,22);poil[bo]=0
        poil*=1-.6*np.clip((.3-y)*5,0,1);return c,poil
    return os_,parts,tot,couleur,((-.66,-.01,-.82),(.66,1.66,.72)),.026,.075

# grille plus serrée autour de la tête : le visage du gorille est vu de près
FIN={'gorille':[(-.15,.15,.0095),(1.10,1.44,.0085),(-.80,-.52,.0095)]}
def axe(a,b,pas,f):
    l=[a]
    while l[-1]<b:l.append(l[-1]+(f[2] if f and f[0]<=l[-1]<f[1] else pas))
    return np.array(l)
def ecrire(nom,f):
    os_,parts,tot,couleur,(a,b),pas,h=f();a,b=V(*a),V(*b);A=[axe(a[i],b[i],pas,FIN.get(nom,[None]*3)[i]) for i in range(3)]
    G=np.stack(np.meshgrid(*A,indexing='ij'),-1)
    v,t,_,_=marching_cubes(tot(G),0);v=np.stack([np.interp(v[:,i],np.arange(len(A[i])),A[i]) for i in range(3)],-1)
    e=pas*(.35 if nom!='gorille' else .14);N=np.stack([tot(v+np.eye(3)[i]*e)-tot(v-np.eye(3)[i]*e) for i in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);
    if (fn*N[t[:,0]]).sum()<0:t=t[:,::-1]
    c,extra=couleur(v,N);P=parts(v);noms=list(os_);D=np.stack([P[k] for k in noms],-1);D=D-D.min(1,keepdims=True)
    hh=np.full((len(v),1),h)
    if nom=='gorille':hh=np.where((v[:,2]<-.55)&(v[:,1]<1.36),.018,h)[:,None]
    W=np.exp(-D/hh*2.2);I=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,I,1);w[w<.03]=0;w/=w.sum(1,keepdims=True)
    H=json.dumps({'v':len(v),'i':len(t)*3,'os':[[k,noms.index(os_[k][0]) if os_[k][0] else -1,os_[k][1]] for k in noms]}).encode();H+=b' '*(-len(H)%4)
    out=struct.pack('<I',len(H))+H+np.round(v*10000).astype('<i2').tobytes()
    out+=b'\0'*(-len(out)%4)+t.astype('<u2').tobytes();out+=b'\0'*(-len(out)%4)
    out+=np.round(N*127).astype('i1').tobytes()+np.clip(c,0,255).astype('u1').tobytes()+np.round(extra*255).astype('u1').tobytes()+I.astype('u1').tobytes()+np.round(w*255).astype('u1').tobytes()
    ch=os.path.join(os.path.dirname(__file__),'..','jeu',nom+'.bin');open(ch,'wb').write(out);print(nom,len(v),len(t),len(out)//1024,'Ko')
ecrire('coureur',coureur);ecrire('gorille',gorille)
