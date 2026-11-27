uniform vec3 uAtmosphereColor;
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
    // Cálculo de efecto Fresnel atmosférico tipo atmósfera terrestre o gaseosa
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    // Clamped para evitar una corona "desmedida" visible desde lejos
    float intensity = pow(clamp(0.6 - dot(normal, viewDir), 0.0, 0.62), 2.5);
    
    vec3 atmosphere = uAtmosphereColor * intensity * 1.5;
    gl_FragColor = vec4(atmosphere, intensity * 0.85);
}