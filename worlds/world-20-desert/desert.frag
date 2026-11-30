// Fragmento del desierto: arena en movimiento, eco luminoso y espejismo cintilante
uniform float uTime;
uniform float uPulse;
uniform float uMode;
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vHeight;

void main() {
    float ripples = sin(vPosition.x * 0.8 + vPosition.z * 0.35 + uTime * 0.6) * 0.5 + 0.5;
    float bands = sin(vUv.y * 26.0 - uTime * 1.4) * 0.5 + 0.5;
    vec3 sand = mix(uColorA, uColorB, ripples * 0.6 + bands * 0.4);
    sand += uColorB * uPulse * 0.45;
    sand *= 0.82 + 0.18 * smoothstep(-3.0, 7.0, vHeight);

    float shimmer = sin(vUv.x * 40.0 + uTime * 3.0) * sin(vUv.y * 14.0 - uTime * 2.0);
    vec3 mirage = mix(uColorB, uColorA, shimmer * 0.5 + 0.5);
    float alpha = mix(1.0, smoothstep(-0.35, 0.8, shimmer) * 0.32, uMode);

    vec3 color = mix(sand, mirage, uMode);
    gl_FragColor = vec4(color, alpha);
}
