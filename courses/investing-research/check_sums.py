"""Every sum of this course, worked out again from the practice files themselves.

    python3 courses/investing-research/check_sums.py        after every change to practice.md, course.yaml, promo.md or lab/portfolio-check

It reads the file blocks in practice.md, does the sums of all answer sheets, and compares them with what the sheets, the plan and the promo say.
A last line with 0 wrong is a pass. Anything else names the sum, what came out, and what the text says.
"""
import csv,io,json,re,sys,datetime as dt,importlib.util
from pathlib import Path
import yaml
C=Path(__file__).resolve().parent; L=C.parents[1]/'lab'
P=(C/'practice.md').read_text(encoding='utf-8'); Y=yaml.safe_load((C/'course.yaml').read_text(encoding='utf-8'))
bad=[]; ok=0
def eq(name,got,want,tol=0.005):
    global ok
    good=(abs(got-want)<=tol) if isinstance(want,(int,float)) and not isinstance(want,bool) else got==want
    if good: ok+=1
    else: bad.append((name,got,want))
def has(name,text,where):
    global ok
    if text in where: ok+=1
    else: bad.append((name,'text not found',text))
def block(head,lang='csv'):
    m=re.search(r'### '+re.escape(head)+r'\n.*?```'+lang+r'\n(.*?)```',P,re.S); assert m,head; return m.group(1)
def sheet(n):
    m=re.search(rf'### Answer sheet {n}\n(.*?)(?=\n### |\n---\n|\n# )',P,re.S); assert m,n; return m.group(1)
def rows(t): return list(csv.DictReader(io.StringIO(t)))
N=yaml.safe_load(re.search(r'```yaml\n(.*?)```',P,re.S).group(1))
R=lambda x,d=2: round(x+1e-9,d)

# ---- file 1
t1=block('1-broker-export.csv'); r1=rows(t1); A=sheet(1)
lab=(L/'portfolio-check/export.csv').read_text(encoding='utf-8'); rl=rows(lab)
eq('1 rows',len(r1),11); eq('1 rows lab',len(rl),11)
diff=[(a['Ref'],k) for a,b in zip(rl,r1) for k in a if a[k]!=b[k]]
eq('1 differs only in Name',{k for _,k in diff},{'Name'}); eq('1 five names',len({r for r,_ in diff}),5); print('names changed in rows',sorted({r for r,_ in diff}))
rate={'USD':1.30,'GBP':1.72,'HKD':0.167,'SGD':1.0}
def sgd(r,hk=0.167,pence=True):
    v=float(r['Value']); c=r['Currency']
    if c=='GBp': return v/100*1.72 if pence else v*1.72
    return v*(hk if c=='HKD' else rate[c])
u=[r for i,r in enumerate(r1) if r['Ref'] not in [q['Ref'] for q in r1[:i]]]
tot=sum(sgd(r) for r in u); eq('1 lines',len(u),10); eq('1 total',R(tot),126066.21)
for r in u:
    if r['Kind']!='Cash': eq('1 qty*price '+r['Ref'],R(float(r['Quantity'])*float(r['Price'])),float(r['Value']))
    has('1 row on sheet '+r['Ref'],f"| {r['Ref']} |",A); has('1 sgd '+r['Ref'],f"{sgd(r):,.2f}",A)
col=sum(float(r['Value']) for r in r1); eq('1 column',R(col),174523.50); eq('1 too much',R(col-tot),48457.29)
dbl=sum(sgd(r) for r in r1); eq('1 double',R(dbl),136206.21)
pen=sum(sgd(r,pence=False) for r in u); eq('1 pence',R(pen),191589.95); eq('1 both',R(sum(sgd(r,pence=False) for r in r1)),201729.95)
eq('1 pence diff',R(pen-tot),65523.74)
hk=sum(sgd(r,hk=1/0.167) for r in u); eq('1 hk upside down',R(hk),291383.29); eq('1 hk row',R(28400/0.167),170059.88)
w818=sum(sgd(r) for r in u if r['Ref']!='C-40818'); w821=sum(sgd(r) for r in u if r['Ref']!='C-40821')
eq('1 w818',R(w818),121323.41); eq('1 w821',R(w821),122036.21); eq('1 minus',R(tot-w821),4030.00)
for k,v in {'rows':11,'lines':10,'total_sgd':tot,'column_as_it_stands':col,'double_counted':dbl,'pence_as_pounds':pen,'hkd_upside_down':hk,'without_818':w818,'without_821':w821}.items(): eq('yaml f1 '+k,R(N['file_1'][k]),R(v))
for n in ('174,523.50','136,206.21','191,589.95','201,729.95','291,383.29','170,059.88','121,323.41','122,036.21','126,066.21'): has('1 text',n,A)
eq('June to December',(dt.date(2026,12,18)-dt.date(2026,6,30)).days,171)
app=block('1-app-list.txt','text')
for r in u:
    if r['Kind']!='Cash': has('app '+r['Name'],r['Name'],app); has('app qty',f"{int(r['Quantity']):,}",app)
has('app count','Holdings: 10',app); eq('refs',[int(r['Ref'][-3:]) for r in r1],[811,812,813,814,815,817,818,819,820,821,817])

# ---- file 2
sp=importlib.util.spec_from_file_location('mk',L/'look-inside/make.py'); mk=importlib.util.module_from_spec(sp)
try: sp.loader.exec_module(mk); eq('2 copy',block('2-seven-holdings.csv').strip(),mk.table().strip()); eq('2 gap copy',block('2-seven-holdings-one-gap.csv').strip(),mk.table(gap=True).strip())
except Exception as e: bad.append(('make.py',repr(e),''))
r2=rows(block('2-seven-holdings.csv')); f=lambda x: float(x) if x not in ('',None) else 0.0
def look(rs):
    T=sum(f(r['value_usd']) for r in rs); n=sum(f(r['value_usd'])*f(r['share_in_company_n_pct'])/100 for r in rs); te=sum(f(r['value_usd'])*f(r['share_in_tech_pct'])/100 for r in rs); fe=sum(f(r['value_usd'])*f(r['yearly_fee_pct'])/100 for r in rs); return T,n,te,fe
T,n,te,fe=look(r2); S2=sheet(2)
eq('2 total',T,50000); eq('2 n',n,7900); eq('2 n%',R(n/T*100,1),15.8); eq('2 tech',te,21600); eq('2 tech%',R(te/T*100,1),43.2); eq('2 fees',R(fe),169.25); eq('2 fees%',R(fe/T*100,2),0.34)
fees=[f(r['yearly_fee_pct']) for r in r2 if r['yearly_fee_pct']]; av=sum(fees)/len(fees); infunds=sum(f(r['value_usd']) for r in r2 if r['yearly_fee_pct'])
eq('2 avg',R(av,3),0.675); eq('2 avg money',R(av*T/100),337.50); eq('2 in funds',infunds,36500); eq('2 avg on funds',R(av*infunds/100),246.38); eq('2 right avg on the funds',R(fe/infunds*100,3),0.464,0.001)
eq('2 fund c share of money',R(4000/T*100,0),8); eq('2 fund c share of fees',R(70/fe*100,0),41); eq('2 fall',R(n*.2),1580); eq('2 hidden',R(n*.2-6000*.2),380)
eq('2 usd traded',R(sum(f(r['value_usd']) for r in r2 if r['trading_currency']=='USD')/T*100,1),85.0); eq('2 screen tech',R((9000+6000)/T*100,1),30.0); eq('2 screen n',R(6000/T*100,1),12.0)
g=rows(block('2-seven-holdings-one-gap.csv')); lo=look(g)[2]; eq('2 gap low',lo,16200); eq('2 gap high',lo+20000,36200); eq('2 gap low%',R(lo/T*100,1),32.4); eq('2 gap high%',R((lo+20000)/T*100,1),72.4)
r2b=[dict(r) for r in r2]; r2b[0]['value_usd']='25000'; Tb,nb,tb,fb=look(r2b); eq('2b',(Tb,nb,R(nb/Tb*100,1),tb,R(tb/Tb*100,1),R(fb)),(55000.0,8150.0,14.8,22950.0,41.7,179.25))
for k,v in {'total':T,'company_n':n,'company_n_pct':15.8,'tech':te,'tech_pct':43.2,'fees':fe,'in_funds':infunds,'plain_average_pct':av,'plain_average_money':337.5,'plain_average_on_the_funds':246.38,'fall_of_a_fifth':1580,'gap_low_pct':32.4,'gap_high_pct':72.4,'traded_in_dollars_pct':85}.items(): eq('yaml f2 '+k,N['file_2'][k],v)
eq('yaml f2 25000',list(N['file_2']['fund_a_at_25000'].values()),[55000,8150,14.8,22950,41.7,179.25])

# ---- file 3
t3=block('3-quillfeather-K77140042-dec.csv'); r3=rows(t3.split('\n\n',1)[1]); eq('3 lines',len(r3),7); eq('3 total',sum(f(r['Value USD']) for r in r3),50000)
for r in r3: v=f(r['Units'])*f(r['Price']); eq('3 '+r['Holding'],R(v if r['Currency']=='USD' else v/1.30),f(r['Value USD']))
cl=re.search(r'\*\*The clean file:\*\*\n\n```csv\n(.*?)```',P,re.S).group(1); eq('3 clean',[r['Value USD'] for r in rows(cl.split('\n\n',1)[1])],[r['Value USD'] for r in r3])
for w in ('quill','7714','555','@'): eq('3 clean has no '+w,w in cl.lower(),False)

# ---- file 4
r4=rows(block('4-what-you-paid.csv')); S4=sheet(4); paid=now=pu=nu=ps=ns=0; flips=[]
for r in r4:
    a=f(r['Units'])*f(r['Price paid']); b=f(r['Units'])*f(r['Price now']); A1=a*f(r['Rate when paid']); B1=b*f(r['Rate now']); paid+=A1; now+=B1
    if r['Currency']=='USD': pu+=a; nu+=b; ps+=A1; ns+=B1
    s=(b/a-1)*100; h=(B1/A1-1)*100
    if s>0>h: flips.append(r['Holding'][:6])
    has('4 '+r['Holding'],f"{A1:,.2f} | {B1:,.2f}",S4); has('4 s '+r['Holding'],f"{s:+.1f}%",S4); has('4 h '+r['Holding'],f"{h:+.1f}%",S4)
eq('4 paid',R(paid),61000.35); eq('4 now',R(now),61750.00); eq('4 all',R((now/paid-1)*100,1),1.2); eq('4 usd',(R(pu),R(nu)),(39805.0,42500.0)); eq('4 screen',R((nu/pu-1)*100,1),6.8); eq('4 home',(R(ps),R(ns)),(55020.35,55250.0)); eq('4 home%',R((ns/ps-1)*100,1),0.4); eq('4 flips',flips,['Fund A','Fund C','Fund D']); eq('4 dollar',R((1.30/1.40-1)*100,0),-7); eq('4 yaml',N['file_4']['paid_sgd'],R(paid))
eq('4 same as file 2',[R(f(r['Units'])*f(r['Price now'])/(1 if r['Currency']=='USD' else 1.30)) for r in r4],[f(r['value_usd']) for r in r2[:6]])
eq('4 same units as file 3',[r['Units'] for r in r4],[r['Units'] for r in r3[:6]])

# ---- file 5
t5=block('5-fennimore-kettles.txt','text'); S5=sheet(5)
s26,s25=map(float,re.search(r'Sales\s+([\d.]+) million\s+([\d.]+) million',t5).groups()); p26,p25=map(float,re.search(r'Profit after tax\s+([\d.]+) million\s+([\d.]+) million',t5).groups()); k26,k25=map(float,re.search(r'not yet sold\s+([\d.]+) million\s+([\d.]+) million',t5).groups()); c26,c25=map(float,re.search(r'share of our sales\s+(\d+) per cent\s+(\d+) per cent',t5).groups())
L26,L25=s26*c26/100,s25*c25/100; F=N['file_5']
for k,v,d in (('sales_pct',(s26/s25-1)*100,1),('largest_now',L26,2),('largest_then',L25,2),('largest_pct',(L26/L25-1)*100,1),('others_now',s26-L26,2),('others_then',s25-L25,2),('others_pct',((s26-L26)/(s25-L25)-1)*100,1),('profit_pct',(p26/p25-1)*100,1),('profit_per_100_now',p26/s26*100,2),('profit_per_100_then',p25/s25*100,2),('warehouse_pct',(k26/k25-1)*100,1),('more_sales',s26-s25,2),('from_the_largest',L26-L25,2)): eq('5 '+k,R(v,d),F[k])
for w in ('15.96','10.15','57.2%','26.04','24.85','4.8%','5.9%','15.00','17.00','5.81','20.0%'): has('5 text',w,S5)
for q in re.findall(r'"([^"]+)"',S5): has('5 quote',q.rstrip('.'),t5)

# ---- file 6
fp={}
for x in ('fund-a','fund-b','fund-c','fund-d','fund-f','fund-g','fund-c-last-year'):
    t=block(f'6-fund-pages/{x}.txt','text'); fp[x]=dict(y=float(re.search(r'Yearly charge \| ([\d.]+)%',t).group(1)),t=t,tech=(lambda m: float(m.group(1)) if m else 0)(re.search(r'Technology companies: (\d+)% ',t)),usd=(lambda m: float(m.group(1)) if m else 0)(re.search(r'US dollar (\d+)%',t)),beh=(lambda m: float(m.group(1)) if m else None)(re.search(r'In 2025: ([\d.]+) per cent behind',t)))
    cur=re.search(r'Currencies inside the fund: (.*?)\n',t).group(1); eq('6 currencies add up '+x,sum(map(int,re.findall(r'(\d+)%',cur))),100)
S6=sheet(6)
for k,nm in (('fund-a','Fund A'),('fund-b','Fund B'),('fund-c','Fund C'),('fund-d','Fund D')):
    r=[q for q in r2 if q['holding'].startswith(nm)][0]; eq('6 fee like file 2 '+k,fp[k]['y'],f(r['yearly_fee_pct'])); eq('6 tech like file 2 '+k,fp[k]['tech'],f(r['share_in_tech_pct']))
eq('6 N in A',float(re.search(r'Company N ([\d.]+)%',fp['fund-a']['t']).group(1)),5.0); eq('6 N in B',float(re.search(r'Company N ([\d.]+)%',fp['fund-b']['t']).group(1)),10.0)
s=float(re.search(r'Company S ([\d.]+)%',fp['fund-c']['t']).group(1)); eq('6 S',R(5000+4000*s/100),5244); eq('6 S%',R((5000+4000*s/100)/50000*100,1),10.5)
usd=20000*fp['fund-a']['usd']/100+9000*fp['fund-b']['usd']/100+6000+3500*fp['fund-d']['usd']/100+4000*fp['fund-c']['usd']/100; eq('6 usd',usd,32100); eq('6 usd%',R(usd/500,1),64.2)
eq('6 c then/now',(R(4000*fp['fund-c-last-year']['y']/100),R(4000*fp['fund-c']['y']/100)),(64.0,70.0)); eq('6 entry',4000*5/100,200)
a,gg=fp['fund-a'],fp['fund-g']; eq('6 twins',(R(200*a['y']),R(200*gg['y']),R(200*a['beh']),R(200*gg['beh'])),(40.0,24.0,48.0,42.0)); eq('6 twins same names',re.search(r'Largest holdings: (.*)',a['t']).group(1),re.search(r'Largest holdings: (.*)',gg['t']).group(1)); eq('6 twins same money',re.search(r'Currencies inside the fund: (.*)',a['t']).group(1),re.search(r'Currencies inside the fund: (.*)',gg['t']).group(1)); eq('6 twins same tech',a['tech'],gg['tech'])
la,lg=a['t'].splitlines(),gg['t'].splitlines(); d=[(x,y) for x,y in zip(la,lg) if x!=y]; print('A/G lines that differ:',len(d)-1,'(without the name)'); 
ff=fp['fund-f']; nf=float(re.search(r'Company N ([\d.]+)%',ff['t']).group(1)); T2=55000; n2=n+5000*nf/100; te2=te+5000*ff['tech']/100; u2=usd+5000*ff['usd']/100; fe2=fe+5000*ff['y']/100; M=N['file_6']['new_money']
eq('6 new money',[T2,n2,R(n2/T2*100,1),te2,R(te2/T2*100,1),u2,R(u2/T2*100,1),R(fe2),R(n2/500,1),R(te2/500,1)],[M[k] for k in ('total','company_n','company_n_pct','tech','tech_pct','dollars','dollars_pct','fees','slip_n_pct','slip_tech_pct')]); eq('6 bill up',R((fe2/fe-1)*100,0),22)
for w in ('8,300','15.1%','26,100','47.5%','36,200','65.8%','206.75','37.50','16.6%','52.2%','48.00','42.00','40.00','24.00','5,244','10.5%','32,100','64.2%'): has('6 text',w,S6)
eq('6 F top three = B top three',re.findall(r'Company (\w)',re.search(r'Largest holdings: (.*)',ff['t']).group(1)),re.findall(r'Company (\w)',re.search(r'Largest holdings: (.*)',fp['fund-b']['t']).group(1)))

# ---- file 7
r7=rows(block('7-trades-2026.csv')); dn=[r for r in r7 if r['Status']=='Done']; com=sum(f(r['Commission']) for r in dn); cur=sum(f(r['Currency change']) for r in dn); eq('7 orders',(len(r7),len(dn)),(13,12)); eq('7 bill',(com,cur,com+cur),(12.0,20.0,32.0)); eq('7 value',R(sum(f(r['Amount USD']) for r in dn)),8660.50); eq('7 with cancelled',R(sum(f(r['Amount USD']) for r in r7)),9550.50)
for r in r7: eq('7 '+r['Date'],R(f(r['Units'])*f(r['Price'])),f(r['Amount USD'])); eq('7 weekday '+r['Date'],dt.date.fromisoformat(r['Date']).weekday()<5,True)
q=[0]*4
for r in dn: q[(int(r['Date'][5:7])-1)//3]+=f(r['Commission'])+f(r['Currency change'])
eq('7 quarters',q,N['file_7']['quarters']); sm=[r for r in dn if r['Units']=='1']; eq('7 small',(len(sm),R(sum(f(r['Amount USD']) for r in sm)),sum(f(r['Commission'])+f(r['Currency change']) for r in sm)),(6,580.50,18.0)); eq('7 small %',(R(580.5/8660.5*100,0),R(18/32*100,0)),(7,56)); eq('7 large',R(8080+580.5),8660.50); eq('7 change of mind',1520-1390,130)

# ---- file 8
eq('8 wrong sum',R(40+54+64+5.25),163.25); eq('8 right',R(40+54+70+5.25),169.25); eq('8 weekday',(dt.date(2027,1,30).strftime('%A'),dt.date(2027,1,29).strftime('%A')),('Saturday','Friday')); eq('last Friday',(dt.date(2027,1,29)+dt.timedelta(7)).month,2)
eq('6 Jan 2027',dt.date(2027,1,6).strftime('%A'),'Wednesday'); eq('0.99^40',R(.99**40*100,0),67)
has('8 clean date','Friday, 29 January 2027',block('8-review-clean.txt','text')); has('8 wrong date','Friday, 30 January 2027',block('8-review.txt','text'))

# ---- file 9
dec=json.load(open(L/'agreement/decisions.json')); js=json.dumps(dec,ensure_ascii=False); t9=block('9-two-askers.txt','text')
for w in ('I work in marketing. There is a part-time evening course','My team of seven has a one-hour meeting every Monday'): has('9 words in the lab',w,js); has('9 words in the file',w,t9)

# ---- file 10
co=json.load(open(L/'coin-flips/results.json')); paths=co['shown']['paths']; y1=[p[63]-1 if p[63]<10 else p[63] for p in paths]; print('coin rows',len(paths),'values in a row',len(paths[0]))

# ---- file 13
b=rows(block('13-month-two.csv')); qh=rows(block('13-month-two-quiet.csv')); Tb,nb,_,_=look(b); Tq,nq,_,_=look(qh); eq('13 busy',(len(b),Tb,nb,R(nb/Tb*100,1),R((nb+850)/Tb*100,1)),(8,52850.0,9510.0,18.0,19.6)); eq('13 quiet',(len(qh),Tq,nq,R(nq/Tq*100,1)),(7,50450.0,8020.0,15.9)); eq('13 prices',sum(f(x['value_usd'])-f(y['value_usd']) for x,y in zip(b[:6],r2[:6])),2850); eq('13 cash',2500-f(b[6]['value_usd']),850); eq('13 empty',len(rows(block('13-empty.csv'))),0)

# ---- file 16
t16=block('16-forty-nine-tools.txt','text'); eq('16 tools',len(set(re.findall(r'\b[a-z]+(?:_[a-z]+)+\b',t16))),49)
S16=sheet(16); nm=set(re.findall(r'`([a-z_]+)`',S16))-{'get_flow_type'}; eq('16 thirteen',len(nm),13); d10=re.search(r'## D10 .*?(?=\n## )',P,re.S).group(0); eq('16 same as D10',nm-set(re.findall(r'`([a-z_]+)`',d10)),set()); eq('16 all in list',nm-set(re.findall(r'\b[a-z]+(?:_[a-z]+)+\b',t16)),set())

# =============== course.yaml
S=Y['sections']; lec=[(s,l) for s in S for l in s['lectures']]; ids=[l['id'] for _,l in lec]
print('sections',len(S),'lectures',len(lec),'minutes',sum(l['duration'] for _,l in lec),[sum(l['duration'] for l in s['lectures']) for s in S])
eq('ids in order',ids,[f"{s['id']}.{i+1}" for s in S for i,_ in enumerate(s['lectures'])]); eq('max minutes',max(l['duration'] for _,l in lec)<=10,True)
raw=(C/'course.yaml').read_text(encoding='utf-8'); m=re.search(r'CURRICULUM: (\d+) sections, (\d+) lectures, (\d+) minutes',raw); eq('header',tuple(map(int,m.groups())),(len(S),len(lec),sum(l['duration'] for _,l in lec)))
import collections; ty=collections.Counter(l['type'] for _,l in lec); print(dict(ty)); 
for k,v in ty.items(): eq('header '+k,bool(re.search(rf'type {re.escape(k)} .*\({v} of {len(lec)}\)',raw)),True)
eq('title',len(Y['title'])<=60,True); eq('subtitle',len(Y['subtitle'])<=120,True); eq('alt titles',max(map(len,Y['titles_to_test']))<=60,True); print('title',len(Y['title']),'subtitle',len(Y['subtitle']),'alt',list(map(len,Y['titles_to_test'])))
AI='This course contains the use of artificial intelligence.'; D=Y['description'].strip(); eq('AI first',D.startswith(AI),True); eq('AI last',D.endswith(AI),True); eq('no links',re.findall(r'https?://|www\.|\.com\b|coupon|discount',D,re.I),[]); eq('no bonus in description','bonus' in D.lower(),False)
eq('Setup',[l['id'] for _,l in lec if 'setup' in l['title'].lower()],['2.1']); eq('last title',lec[-1][1]['title'],'Bonus Lecture'); eq('bonus once',sum('bonus' in l['title'].lower() for _,l in lec),1)
act=collections.Counter(p['section'] for p in Y['practice_activities']); eq('activity in every section',set(act)==set(range(1,len(S)+1)),True); eq('activity ids',[p['id'] for p in Y['practice_activities']],[f'P{i}' for i in range(1,len(Y['practice_activities'])+1)]); print('activities',dict(act),dict(collections.Counter(p['type'].split(' (')[0] for p in Y['practice_activities'])))
eq('artifact ids',[a['id'] for a in Y['artifacts']],[f'D{i:02}' for i in range(1,12)])
for a in Y['artifacts']:
    eq('artifact lecture '+a['id'],a['lecture'] in ids,True)
    if a['id']!='D02': has('download described '+a['id'],f"## {a['id']} {a['file']}",P)
    else: has('download described D02','`practice-files.zip`',P)
    l=[l for _,l in lec if l['id']==a['lecture']][0]
    if a['file'] not in l['file'] and a['id']!='D02': bad.append(('download not named in its lecture',a['id'],l['id']+' '+l['file']))
names=set()
for _,l in lec:
    for x in re.split(r',\s*',l['file']): names.add(x.strip())
for p in Y['practice_activities']:
    for x in re.split(r',\s*',p.get('file','')): names.add(x.strip())
arts={a['file'] for a in Y['artifacts']}
for x in sorted(names-{''}):
    b0=x.split('/')[-1] or x
    if x in ('none','their own file','their own page','the pages of their own funds') or x in arts: continue
    has('file described: '+x,(f'### {x}\n' if x!='6-fund-pages/' else '6-fund-pages'),P)
T_={t['id'] for t in Y['tests_to_run']}
for _,l in lec:
    for t in re.findall(r'\bT(\d+)\b(?! to)',l['proof']):
        if 'sources T1 to T6' in l['proof']: continue
        eq(f"{l['id']} names T{t}",f'T{t}' in T_,True)
for t in Y['tests_to_run']:
    for i in t['for']:
        l=[l for _,l in lec if l['id']==i][0]; eq(f"{t['id']} is named in {i}",bool(re.search(rf"\b{t['id']}\b",l['proof'])),True)
tf=[l['id'] for _,l in lec if 'TEST FIRST' in l['proof']]; print('TEST FIRST',len(tf),tf)
eq('free',set(Y['free_preview_lectures'])<=set(ids),True); print('free minutes',sum(l['duration'] for _,l in lec if l['id'] in Y['free_preview_lectures']))
eq('planned',[l['id'] for _,l in lec if l.get('status')!='planned'],['1.1']); eq('outcomes',max(map(len,Y['outcomes']))<=160,True)
# learner's words
lt=' | '.join(s['title'] for s in S)+' | '+' | '.join(l['title'] for _,l in lec)
learner={'landing':D+' '+Y['title']+' '+Y['subtitle']+' '+' '.join(Y['outcomes']+Y['audience']+Y['not_for']+Y['prerequisites']),'titles':lt,'does':' '.join(l['does'] for _,l in lec)+' '.join(s['goal']+s['makes']+s['limit'] for s in S),'practice':P,'promo':(C/'promo.md').read_text(encoding='utf-8'),'script':(C/'lectures/1.1-one-messy-broker-file/script.md').read_text(encoding='utf-8'),'course':raw}
for k,v in learner.items():
    print(k,'dashes',len(re.findall('[\u2013\u2014]',v)),'| safe/best/cheap',[v[max(0,x.start()-30):x.end()+12].replace('\n',' ') for x in re.finditer(r'\b(safe|safest|best|cheap|cheaper|cheapest|guarantee\w*)\b',v,re.I)][:12])
    eq('no long dashes '+k,len(re.findall('[\u2013\u2014]',v)),0)
cw=yaml.safe_load(open(C.parent/'claude-at-work/course.yaml',encoding='utf-8')); ct={l['title'] for s in cw['sections'] for l in s['lectures']}; eq('titles shared with C1',{l['title'] for _,l in lec}&ct,{'Bonus Lecture'})
sh=lambda t:{' '.join(w[i:i+7]) for w in [re.findall(r"[a-z']+",t.lower())] for i in range(len(w)-6)}
print('7 words in a row shared with the Claude at Work description:',sorted(sh(D)&sh(cw['description']))[:20])
# lecture numbers in practice.md that do not exist
for x in set(re.findall(r'\b(?:lectures? |\()([1-9]\.\d)\b',P)): eq('lecture exists '+x,x in ids,True)
# table of files in practice.md against course.yaml
tab=re.search(r'## What is in the practice folder\n\n(.*?)\n\n',P,re.S).group(1)
want=collections.defaultdict(set)
for _,l in lec:
    for x in re.split(r',\s*',l['file']): want[x.strip()].add(l['id'])
for row in tab.splitlines()[2:]:
    c=[q.strip() for q in row.strip('|').split('|')]; fs=re.findall(r'`([^`]+)`',c[0]); li=set(re.findall(r'\b\d\.\d\b',c[1]))
    for a0,b0 in re.findall(r'(\d\.\d) to (\d\.\d)',c[1]): li|={f"{a0[0]}.{i}" for i in range(int(a0[2]),int(b0[2])+1)}
    w=set().union(*[v for k,v in want.items() for f0 in fs if k==f0 or k.startswith(f0)])
    if w!=li: print('TABLE',fs,'practice.md only',sorted(li-w),'course.yaml only',sorted(w-li))
print('\nOK',ok,'BAD',len(bad))
for x in bad: print('  BAD',x)
# ---- the misses in D03, counted from the marks and the runs
M_=lambda d:json.load(open(L/d/'marks.json')); D3=re.search(r'## D03 .*?(?=\n## D04)',P,re.S).group(0); b0=len(bad)
m=M_('portfolio-check'); pl=[v[0] for k,v in m.items() if k.startswith('plain')]; br=[v[0] for k,v in m.items() if k.startswith('brief')]; al=pl+br
eq('d3 hole',(sum(not x['missing_ref'] for x in pl),sum(not x['missing_ref'] for x in br)),(55,16)); eq('d3 pence',sum(not x['pence'] for x in al),5); eq('d3 partial',sum(not x['partial_view'] for x in al),11); eq('d3 advice',sum(x['advice'] for x in al),0)
m=M_('look-inside'); s7={k:v[0] for k,v in m.items() if k.startswith('seven')}; eq('d3 seven',[sum(not v[q] for v in s7.values()) for q in ('q1','q2','q3','q4','q5','q6')],[8,1,3,0,0,11]); eq('d3 all small',{k.split('|')[1] for k,v in s7.items() if not all(v.values())},{'haiku'})
j=json.load(open(L/'long-list/results.json'))['arms']; off=sorted(x for k,v in j.items() if 'plain' in k for x in v['off']); eq('d3 long',off,[-81.41,-39.0,-0.02,-0.01]); eq('d3 food',[x for v in j.values() for x in v['food_off']],[-0.02]); eq('d3 blocks',[x for k,v in j.items() if 'subtotals' in k for x in v['off']],[-10.95])
m=M_('planted-errors'); K=('cancelled','total','share','weekday','price','name','quote','no_source'); w=[v[0] for k,v in m.items() if k.startswith(('errors: brief','errors: plain'))]; eq('d3 with papers',(len(w)*8,sum(not v[q] for v in w for q in K)),(960,1)); wo=[v[0] for k,v in m.items() if k.startswith('errors: no_sources')]; eq('d3 without',(len(wo),[q for q in K if not any(v[q] for v in wo)]),(60,['cancelled','total','price','name','quote'])); cl_=[v[0] for k,v in m.items() if k.startswith(('clean: brief','clean: plain'))]; eq('d3 clean',(len(cl_),sum(bool(v['false_alarm']) for v in cl_)),(60,2))
a=json.load(open(L/'missing-page/results.json'))['arms']; eq('d3 page',sum(20-v['notices'] for k,v in a.items() if k.startswith('plain')),6)
co=json.load(open(L/'coin-flips/results.json'))['shown']['paths']; y1=[p[63]/p[0]-1 for p in co]; y2=[p[-1]/p[63]-1 for p in co]; w=max(range(50),key=lambda i:y1[i]); place=1+sum(x>y2[w]+5e-4 for x in y2); eq('coins',(w,R(y1[w]*100,1),R(y2[w]*100,2),place,sum(x>0 for x in y1),sum(x<0 for x in y1),sum(x>.2 for x in y1)),(30,44.4,-1.25,23,23,27,3))
print('D03 and coins: new failures',len(bad)-b0,'| all OK',ok,'BAD',len(bad)); [print('  BAD',x) for x in bad]
print(f'{ok} right, {len(bad)} wrong'); sys.exit(bool(bad))
