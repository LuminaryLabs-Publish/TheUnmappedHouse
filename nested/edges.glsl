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
 if(hi-lo<=.036){color=vec4(cur,1.);return;}
 vec2 axis=vec2((c+d)-(a+b),(a+c)-(b+d));
 axis*=px/(.0001+max(abs(axis.x),abs(axis.y)));
 vec3 pair=(texture(source,uv-.5*axis).rgb+texture(source,uv+.5*axis).rgb)*.5;
 // Cross-edge impulse detection preserves single-thread details and gold leaf.
 vec3 mn=min(cur,pair),mx=max(cur,pair);
 float diagonal=abs(a+d-b-c),contrast=hi-lo;
 float weight=smoothstep(.036,.14,contrast)*(.84-.4*smoothstep(.35,1.,diagonal));
 vec3 distant=(texture(source,uv-axis).rgb+texture(source,uv+axis).rgb)*.5;
 pair=mix(pair,clamp(distant,mn,mx),.3);
 color=vec4(mix(cur,pair,weight),1.);
}
