uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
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
  for(int i=0;i<6;i++){ v+=a*noise(p); p*=2.1; a*=0.5; }
  return v;
}

void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.4, 0.5, 0.7));

    vec3 p = normalize(vPosition) * 3.0;
    float n1 = fbm(p + uTime * 0.02);
    float n2 = fbm(p * 3.5 - uTime * 0.015);
    float n3 = fbm(p * 8.0 + n1 * 1.5);
    float bands = sin(vPosition.y * 0.55 + n1 * 2.0 + uTime * 0.15) * 0.5 + 0.5;
    float craters = smoothstep(0.58, 0.62, n2) * (1.0 - smoothstep(0.62, 0.72, n2));

    vec3 base = mix(uColorA, uColorB, clamp(bands * 0.55 + n1 * 0.45, 0.0, 1.0));
    base = mix(base, uColorA * 0.35, craters * 0.45);
    base += uColorB * pow(n3, 3.0) * 0.25;

    float diff = max(dot(N, L), 0.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 64.0) * 0.45;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 5.0);

    vec3 color = base * (0.22 + diff * 0.95);
    color += vec3(1.0, 0.95, 0.9) * spec * (0.4 + n2 * 0.6);
    color += mix(uColorB, vec3(0.8,0.9,1.0), 0.3) * rim * 0.85;
    color += uColorB * fres * 0.35;

    float atmosphere = pow(1.0 - max(dot(N, V), 0.0), 2.0);
    color = mix(color, uColorB * 1.3, atmosphere * 0.18);

    gl_FragColor = vec4(color, 1.0);
}