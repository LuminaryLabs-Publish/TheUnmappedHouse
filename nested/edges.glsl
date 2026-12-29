#version 300 es
precision highp float;
uniform sampler2D source;
out vec4 color;
float L(vec3 v){return dot(v,vec3(.24,.66,.10));}
void main(){
 vec2 px=1./vec2(textureSize(source,0)),uv=gl_FragCoord.xy*px;
 vec3 cur=texture(source,uv).rgb;
 float middle=L(cur),a=L(textureOffset(source,uv,ivec2(-1,1)).rgb),
 b=L(textureOffset(source,uv,ivec2(1,1)).rgb),
 c=L(textureOffset(source,uv,ivec2(-1,-1)).rgb),
 d=L(textureOffset(source,uv,ivec2(1,-1)).rgb);
 float hi=max(max(max(a,b),max(c,d)),middle),lo=min(min(min(a,b),min(c,d)),middle);
 vec2 axis=vec2((c+d)-(a+b),(a+c)-(b+d));
 axis*=px/(.0001+max(abs(axis.x),abs(axis.y)));
 vec3 pair=(texture(source,uv-.5*axis).rgb+texture(source,uv+.5*axis).rgb)*.5;
 float weight=smoothstep(.047,.18,hi-lo)*.72;
 color=vec4(mix(cur,clamp(pair,vec3(lo),vec3(hi)),weight),1.);
}
