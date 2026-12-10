import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly
import subprocess,tempfile,pathlib
R=44100; D=24; root=pathlib.Path(__file__).parent.parent  # writes parallel-hearts-v04.wav beside this folder
rng=np.random.default_rng(19); out=np.zeros((R*D,2)); seq=[ord(c)-64 for c in 'ILOVEYOUANAS']; scale=[0,2,4,5,7,9,11]; base=65

def add(at,y,pan=0):
 i=int(at*R); indices=(i+np.arange(len(y)))%len(out)
 out[indices]+=y[:,None]*np.sqrt([(1-pan)/2,(1+pan)/2])
def note(at,m,d,amp,pan=0,kind='lead'):
 t=np.arange(int(R*d))/R; f=440*2**((m-69)/12); p=2*np.pi*f*t+.12*np.sin(2*np.pi*5.1*t)+.09*np.sin(2*np.pi*.7*t)
 if kind=='lead': y=np.sin(p)+.28*np.sin(3*p)+.09*np.sin(5*p)+.14*np.sin(p+.8*np.sin(2*p))
 elif kind=='bass': y=np.sin(p)+.24*np.sin(2*p)+.12*np.sin(3*p)
 else: y=np.sin(p)+.22*np.sin(2*p+.3)+.1*np.sin(3*p)
 env=np.minimum(t/.025,1)*np.minimum((d-t)/.09,1)*np.exp(-t*(2.2 if kind=='lead' else .7)/d)
 add(at,y*env*amp,pan)
 if kind=='lead': add(at+.22,y*env*amp*.19,-pan)
for j in range(5):
 for i,n in enumerate(seq):
  m=base+scale[(n-1)%7]+12*((n-1)//7%2)
  note(.22+j*4.8+i*.32,m,.56,.135,(-1)**i*.32)
for i,ch in enumerate([[53,60,65,69],[50,57,65,69],[46,53,62,65],[48,55,64,67]]*5):
 at=.12+i*1.2
 for k,m in enumerate(ch): note(at,m,1.35,.045,(k-1.5)*.23,'pad')
 for k in range(3): note(at+k*.4,ch[0]-12,.34,.09,0,'bass')
 for k in range(6): note(at+k*.2,ch[k%4]+12,.17,.024,(-1)**k*.45)
with tempfile.TemporaryDirectory() as d:
 p=d+'/voice.wav'; subprocess.run(['espeak','-v','en','-s','145','-w',p,"Welcome to Girvinia's world. I love you Anas."],check=True)
 sr,v=wavfile.read(p); v=resample_poly(v.astype(float)/32768,R,sr); v=sosfilt(butter(3,[500,1600],fs=R,btype='bandpass',output='sos'),v)
 for j in range(120):
  k=int(rng.integers(0,len(v)-2800)); grain=v[k:k+2800]*np.hanning(2800)*.032; add(.35+j*.19,grain[::-1] if j%3==0 else grain,(-1)**j*.5)
for i,m in enumerate([65,69,72,77,81]): note(19.2+i*.12,m,1.55,.055,(i-2)*.15,'pad')
# Quiet band-limited tape hiss and soft saturation.
noise=sosfilt(butter(2,[300,6500],fs=R,btype='bandpass',output='sos'),rng.normal(0,1,R*D))
out+=noise[:,None]*.0009; out=np.tanh(out*1.5)/1.5
n=220; delta=out[-1]-out[0]; out[:n]+=np.linspace(1,0,n)[:,None]*delta; out*=.82/np.max(np.abs(out)); wavfile.write(root/'Parallel_Hearts_v04_loop.wav',R,(out*32767).astype(np.int16))
