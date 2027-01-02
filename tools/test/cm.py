# Lines where a // comment comes after code and is followed by something that looks like code: usage cm.py files
import re,sys
for f in sys.argv[1:]:
    for i,l in enumerate(open(f,encoding='utf-8'),1):
        s=re.sub(r"'(?:[^'\\\\]|\\\\.)*'|\"(?:[^\"\\\\]|\\\\.)*\"|`[^`]*`",lambda m:'S'*len(m.group()),l)
        m=re.search(r'(?<![:\w/])//',s)
        if m and re.search(r'\b(const|let|for \(|if \(|return)\b.*[;{]',s[m.end():]): print(f.split('/')[-1],i,l[m.start():m.start()+140].strip())
