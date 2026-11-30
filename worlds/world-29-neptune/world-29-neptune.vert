uniform float uTime;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vWorldPos;

float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
float noise(vec3 p){
  vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.0-2.0*f);
  float n000=hash(i+vec3(0,0,0)); float n100=hash(i+vec3(1,0,0));
  float n010=hash(i+vec3(0,1,0)); float n110=hash(i+vec3(1,1,0));
  float n001=hash(i+vec3(0,0,1)); float n101=hash(i+vec3(1,0,1));
  float n011=hash(i+vec3(0,1,1)); float n111=hash(i+vec3(1,1,1));
  return mix(mix(mix(n000,n100,f.x),mix(n010,n110,f.x),f.y), mix(mix(n001,n101,f.x),mix(n011,n111,f.x),f.y), f.z);
}
float fbm(vec3 p){
  float v=0.0; float a=0.5;
  for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=0.5; }
  return v;
}

void main() {
    vUv = uv;
    vec3 pos = position;
    float n = fbm(normalize(pos) * 4.0 + uTime * 0.03);
    float n2 = fbm(normalize(pos) * 10.0 - uTime * 0.02);
    float disp = (n - 0.5) * 0.35 + (n2 - 0.5) * 0.08;
    pos += normal * disp;
    vNormal = normalize(normalMatrix * normal);
    vPosition = pos;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
}