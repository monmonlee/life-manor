import sys, re
path, prefix = sys.argv[1], sys.argv[2]
s = open(path, encoding='utf-8').read()
n = s.count('localStorage')
s = s.replace('localStorage', '__ls')
shim = ('<script>window.__lsP=' + repr(prefix) + ';window.__ls=(function(P){var s;try{s=window.localStorage}catch(e){return null}'
  'var DK="manor:dirty:"+P;function dirty(k){try{var d=JSON.parse(s.getItem(DK)||"[]");if(d.indexOf(k)<0){d.push(k);s.setItem(DK,JSON.stringify(d))}}catch(e){}if(window.__lsKick)window.__lsKick()}'
  'function ks(){var a=[];for(var i=0;i<s.length;i++){var k=s.key(i);if(k&&k.indexOf(P)===0)a.push(k.slice(P.length))}return a}'
  'return{getItem:function(k){return s.getItem(P+k)},setItem:function(k,v){s.setItem(P+k,v);dirty(k)},removeItem:function(k){s.removeItem(P+k);dirty(k)},'
  'key:function(i){var a=ks();return i<a.length?a[i]:null},get length(){return ks().length},clear:function(){ks().forEach(function(k){s.removeItem(P+k);dirty(k)})}}})('
  + repr(prefix) + ');</script><script type="module" src="../lib/mirror.js"></script>')
handle = ('<a id="manor-handle" href="../" aria-label="回莊園" style="position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:2147483647;'
  'width:30px;height:64px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;'
  'background:rgba(20,35,28,.78);color:#fff;font:13px/1 -apple-system,\'PingFang TC\',sans-serif;text-decoration:none;'
  'border-radius:0 10px 10px 0">莊園</a>')
s, c1 = re.subn(r'(<head[^>]*>)', lambda m: m.group(1) + shim, s, count=1)
s = re.sub(r'<link rel="manifest" href="manifest.webmanifest">', '<link rel="manifest" href="../manifest.webmanifest">', s)
s, c2 = re.subn(r'</body>', handle + '</body>', s, count=1)
assert c1 == 1 and c2 == 1, (c1, c2)
# 莊園裡狀態列不讓內容鑽到底下（iOS 會在那裡加一層模糊，看起來霧霧的）
s = s.replace('content="black-translucent"', 'content="default"')
open(path, 'w', encoding='utf-8').write(s)
print(f'  {path}: 換掉 {n} 處 localStorage，加上前綴 {prefix}')
