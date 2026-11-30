// Fragmento biológico: fluorescencia verde, bandas de ADN y fresnel celular
uniform float uTime;
uniform float uPhase;
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    float bands = sin(vUv.y * 34.0 - uTime * 2.4 + uPhase) * 0.5 + 0.5;
    float veins = sin(vPosition.x * 3.0 + vPosition.y * 2.0 + uTime * 1.4) * 0.5 + 0.5;
    float glow = smoothstep(0.55, 1.0, bands * 0.6 + veins * 0.4);

    vec3 color = mix(uColorA, uColorB, veins);
    color += uColorA * glow * 0.75;

    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.2);
    color += uColorB * fresnel * 1.1;

    gl_FragColor = vec4(color, 0.92);
}
