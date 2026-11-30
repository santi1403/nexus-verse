uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;

void main() {
    // Caústicas animadas recorriendo el tejido luminoso.
    float caustic = sin(vPosition.x * 3.0 + uTime * 1.7)
                  * sin(vPosition.y * 2.4 - uTime * 1.2) * 0.5 + 0.5;
    float veins = sin(vUv.x * 18.0 + vUv.y * 12.0 - uTime * 2.2) * 0.5 + 0.5;
    vec3 color = mix(uColorA, uColorB, caustic * 0.65 + veins * 0.35);

    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.4);
    color += uColorA * fresnel * 0.9;

    gl_FragColor = vec4(color, 1.0);
}
