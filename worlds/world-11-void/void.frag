uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    float bands = sin(vPosition.y * 0.5 + uTime * 2.0) * 0.5 + 0.5;
    float veins = sin(vUv.x * 28.0 + vUv.y * 18.0 - uTime * 3.0) * 0.5 + 0.5;
    vec3 color = mix(uColorA, uColorB, bands * 0.7 + veins * 0.3);
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
    color += uColorB * fresnel * 0.8;
    gl_FragColor = vec4(color, 1.0);
}
