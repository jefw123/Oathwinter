# runecon.sh tag env... : 8 winters each
t=$1; shift; for s in 1 2 3 4 5 6; do echo $s; done | LAND=1005 xargs -P1 -I{} sh -c "env $* node econs.cjs ${JS:-../../game/js} 20 {} boreas mild 2>&1 | grep -a '^ROLL mild\|^COURT\|lowpc\|Error' > /tmp/ec_${t}_{}.txt"
python3 - $t <<'PY'
import sys,re,json,glob
t=sys.argv[1]; six=[];n=[];fall=[];low=[];hall=[]
for s in range(1,7):
    x=open(f'/tmp/ec_{t}_{s}.txt').read(); m=re.search(r'ROLL mild \d+ (\S+) day (\d+) six (\d+).*?falls (\d+)',x)
    if not m: print(s,x[:300]); continue
    six.append((int(m[3]),m[1],int(m[2]))); fall.append(int(m[4])); c=re.search(r'COURT (\{.*)',x); n.append(json.loads(c[1])['n'] if c else 0); l=re.search(r'"lowpc":([\d.]+)',x); low.append(float(l[1]))
print(t,'alive',six,'people',n,'falls',fall,'low%',low,'avg alive',sum(a[0] for a in six)/max(1,len(six)))
PY
