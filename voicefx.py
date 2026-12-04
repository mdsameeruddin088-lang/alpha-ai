import sys,wave
import numpy as np
f=sys.argv[1]
w=wave.open(f,"rb")
p=w.getparams()
x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)
w.close()
x=np.interp(np.arange(0,len(x)-1,0.84),np.arange(len(x)),x)
t=np.arange(len(x))/p.framerate
x=0.85*x+0.25*x*np.sin(2*np.pi*55*t)
d=int(0.04*p.framerate)
y=np.zeros(len(x)+3*d)
y[:len(x)]+=x
y[d:d+len(x)]+=0.25*x
y[2*d:2*d+len(x)]+=0.1*x
y=y/(np.max(np.abs(y))+1)*30000
o=wave.open(f,"wb")
o.setnchannels(p.nchannels)
o.setsampwidth(2)
o.setframerate(p.framerate)
o.writeframes(y.astype(np.int16).tobytes())
o.close()
