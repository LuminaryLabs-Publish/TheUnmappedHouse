// No music or network assets. Filtered noise and transient resonators share an audio context.
export class Sound {
 level(amount){
  this.volume=amount
  if(this.ctx)this.bus.gain.setTargetAtTime(this.on&&!document.hidden?.52*amount:0,this.ctx.currentTime,.045)
 }
 start(){
  if(this.ctx)return
  let a=this.ctx=new AudioContext(),f=a.createBiquadFilter(),n=a.createBuffer(1,a.sampleRate*4,a.sampleRate)
  let p=n.getChannelData(0)
  for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1
  let source=a.createBufferSource();source.buffer=n;source.loop=true
  this.bus=a.createGain();this.bus.gain.value=0;this.bus.connect(a.destination)
  this.filter=f;let g=a.createGain();g.gain.value=.18;source.connect(f).connect(g).connect(this.bus)
  source.start()
 }
 toggle(on){if(on){this.start();this.ctx.resume()}this.on=on;this.level(this.volume??.75)}
 room(r){
  clearInterval(this.rain)
  if(!this.on)return
  this.filter.frequency.setTargetAtTime(r.audio.wind,this.ctx.currentTime,.5)
  this.hit(182,.45,r.audio.pan,.065)
  this.rain=setInterval(()=>this.hit(360+Math.random()*420,.16,Math.random()*1.6-.8,.018),r.audio.drip*1000)
 }
 hit(freq,len,pan=0,amp=.14){
  if(!this.on||document.hidden)return
  let a=this.ctx,t=a.currentTime,o=a.createOscillator(),v=a.createGain(),p=a.createStereoPanner()
  p.pan.value=pan;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.8,t+len)
  v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(amp,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(v).connect(p).connect(this.bus);o.start();o.stop(t+len+.02)
 }
}
