uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;

void main() {
    float grid = sin(vUv.x * 60.0 + uTime) * sin(vUv.y * 40.0 - uTime * 1.4);
    float bands = sin(vPosition.y * 0.3 + uTime * 1.6) * 0.5 + 0.5;
    vec3 color = mix(uColorA, uColorB, bands * 0.7 + grid * 0.3);
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
    color += uColorB * fresnel * 1.1;
    gl_FragColor = vec4(color, 1.0);
}
