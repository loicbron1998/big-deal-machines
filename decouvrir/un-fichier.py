# Met la page et toutes ses images dans un seul fichier : application.html
import base64,re,os
ici=os.path.dirname(os.path.abspath(__file__));s=open(ici+'/index.html',encoding='utf8').read()
T={'webp':'image/webp','svg':'image/svg+xml','woff2':'font/woff2','png':'image/png'}
def d(f):return'data:'+T[f.rsplit('.',1)[1]]+';base64,'+base64.b64encode(open(os.path.join(ici,f),'rb').read()).decode()
s=re.sub(r'url\(([^)]+)\)',lambda m:'url('+d(m[1])+')',s)
s=re.sub(r'(src|href)="((?!https?:|#|tel:|data:)[^"]+)"',lambda m:f'{m[1]}="{d(m[2])}"',s)
s=re.sub(r"<!-- page d'essai.*?-->\n<meta name=\"robots\"[^\n]*\n",'<link rel="canonical" href="https://bigdealgym.ch/application">\n',s)
open(ici+'/application.html','w',encoding='utf8').write(s);print(len(s)//1024,'Ko')
