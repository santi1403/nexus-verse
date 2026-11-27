uniform float uTime;
uniform float uDistance;
uniform float uSpeed;
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;
varying vec3 vWorldPosition;

void main() {
    // Asfalto digital con rejilla retro y líneas de carril en movimiento
    vec3 base = vec3(0.035, 0.012, 0.075);

    float across = abs(vUv.x - 0.5);
    float centerLine = smoothstep(0.492, 0.5, across) * 0.35;
    float laneLine = smoothstep(0.485, 0.5, abs(fract(vUv.x * 4.0) - 0.5)) * 0.12;

    float dash = step(0.66, fract(vUv.y * 240.0 - uDistance * 140.0));
    float rungs = step(0.972, fract(vUv.y * 190.0 - uTime * 1.1 - uDistance * 90.0));

    float edge = smoothstep(0.035, 0.0, vUv.x) + smoothstep(0.965, 1.0, vUv.x);

    vec3 color = base;
    color += uColorA * edge * 1.9;
    color += uColorB * centerLine * (0.55 + dash * 1.1);
    color += uColorB * laneLine * (0.3 + dash * 0.8);
    color += uColorA * rungs * 0.32;
    color += uColorA * (uSpeed / 150.0) * edge * 0.7;

    // Niebla de horizonte para fundir la pista con el cielo synthwave
    float horizon = smoothstep(0.0, 0.14, vUv.y);
    color = mix(vec3(0.28, 0.03, 0.32), color, horizon);

    gl_FragColor = vec4(color, 1.0);
}
