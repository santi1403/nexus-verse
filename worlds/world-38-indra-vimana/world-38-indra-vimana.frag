uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPosition;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  float a=hash(i), b=hash(i+vec2(1.,0.)), c=hash(i+vec2(0.,1.)), d=hash(i+vec2(1.,1.));
  vec2 u=f*f*(3.-2.*f);
  return mix(a,b,u.x)+(c-a)*u.y*(1.-u.x)+(d-b)*u.x*u.y;
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=.5; } return v; }

void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPosition);
  float fres = pow(1.0 - max(dot(N,V),0.0), 3.0);
  float n = fbm(vUv * 8.0 + vec2(uTime*0.02, -uTime*0.015));
  float n2 = fbm(vUv * 18.0 - vec2(uTime*0.01, uTime*0.02));
  vec3 col = mix(uColorA, uColorB, smoothstep(0.25,0.85,n));
  col += uColorB * n2 * 0.35;
  col += uColorB * fres * 0.8;
  col *= 0.55 + 0.45 * max(dot(N, normalize(vec3(0.4,1.0,0.3))), 0.0);
  gl_FragColor = vec4(col, 1.0);
}
