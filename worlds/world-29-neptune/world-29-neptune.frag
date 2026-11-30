uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    float bands = sin(vPosition.y * 0.45 + uTime * 0.35) * 0.5 + 0.5;
    float swirls = sin(vUv.x * 30.0 + vUv.y * 16.0 - uTime * 0.6) * 0.5 + 0.5;
    vec3 color = mix(uColorA, uColorB, bands * 0.65 + swirls * 0.35);
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.4);
    color += uColorB * fresnel * 0.9;
    gl_FragColor = vec4(color, 1.0);
}