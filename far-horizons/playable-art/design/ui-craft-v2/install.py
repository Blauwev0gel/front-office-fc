from pathlib import Path
import sys
base,target=map(Path,sys.argv[1:]);s=base.read_text();new=Path(__file__).with_name('renderer.js').read_text();a=s.index("if(s.menu){let m=menu();if(s.menu==='chart')");b=s.index("\n$('tip').textContent",a);s=s[:a]+"if(s.menu){fhMenu()}"+s[b:];s=s.replace("text(hr+':'+m+(s.hour<12?'AM':'PM'),248,210,'right',9);","if(!s.menu&&!s.dialog)text(hr+':'+m+(s.hour<12?'AM':'PM'),248,210,'right',9);",1);s=s.replace('// Debug interface used by automated browser tests;',new+'\n// Debug interface used by automated browser tests;',1);target.write_text(s)
