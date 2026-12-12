"""Run at repository root. Check local literal resources, not runtime requests."""
from pathlib import Path
import re
queue=list(map(Path,['arcades/index.html','tunis/index.html','gf-core-preview/lab/index.html','gf-core-preview/ambient.mjs']))
seen=set()
while queue:
    path=queue.pop().resolve()
    if path in seen:continue
    seen.add(path)
    assert path.exists(),path
    if path.suffix not in ('.html','.js','.mjs'):continue
    source=path.read_text(encoding='utf8')
    refs=re.findall(r"""(?:from\s*|import\s*)['"](\.[^'"]+)['"]""",source)
    if path.suffix=='.html':
        refs+=re.findall(r"""<(?:link|script|img)\s[^>]*?(?:src|href)=['"]([^'"]+)['"]""",source)
    for ref in refs:
        if not ref.startswith(('http','data:', '#','/')):
            queue.append(path.parent/ref.split('?')[0])
print(len(seen),'local files present')
