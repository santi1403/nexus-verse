uniform float uTime;
uniform vec2 uResolution;
varying vec2 vUv;

// Función de distancia para geometría fractal recursiva (Mandelbulb simplificada)
float mandelbulbDE(vec3 pos) {
    vec3 z = pos;
    float dr = 1.0;
    float r = 0.0;
    int iterations = 0;

    for (int i = 0; i < 8; i++) {
        r = length(z);
        if (r > 4.0) break;
        
        // Calcular coordenadas polares y elevar a la potencia 8
        float theta = acos(z.z / r);
        float phi = atan(z.y, z.x);
        dr = pow(r, 7.0) * 8.0 * dr + 1.0;

        float zr = pow(r, 8.0);
        theta = theta * 8.0;
        phi = phi * 8.0;

        z = zr * vec3(sin(theta) * cos(phi), sin(theta) * sin(phi), cos(theta));
        z += pos;
    }
    return 0.5 * log(r) * r / dr;
}

void main() {
    vec2 st = (gl_FragCoord.xy * 2.0 - uResolution.xy) / min(uResolution.x, uResolution.y);
    
    // Cámara de Raymarching
    vec3 ro = vec3(0.0, 0.0, -3.0);
    vec3 rd = normalize(vec3(st, 1.0));

    // Rotación automática suave del fractal
    float t = uTime * 0.1;
    mat2 rot = mat2(cos(t), -sin(t), sin(t), cos(t));
    ro.xz *= rot;
    rd.xz *= rot;

    float d = 0.0;
    float accu = 0.0;

    for (int i = 0; i < 64; i++) {
        vec3 p = ro + rd * d;
        float dist = mandelbulbDE(p);
        if (dist < 0.001 || d > 10.0) break;
        d += dist;
        accu += 1.0;
    }

    // Coloración neón reactiva basada en los pasos de raymarching
    vec3 color = vec3(0.1, 0.0, 0.2) + vec3(0.0, 0.8, 1.0) * (accu / 64.0);
    if (d > 10.0) {
        color = vec3(0.02, 0.01, 0.05); // Fondo oscuro espacial
    }

    gl_FragColor = vec4(color, 1.0);
}