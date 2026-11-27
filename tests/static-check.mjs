/**
 * NEXUS-VERSE // Verificación estática rápida (sin dependencias).
 * Comprueba: archivos vacíos, JSON válido, imports/rutas relativas existentes
 * y referencias de index.html.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || path.resolve(process.cwd());
const problems = [];
const files = [];

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'vendor') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else files.push(full);
    }
}
walk(root);

for (const file of files) {
    const stat = fs.statSync(file);
    const rel = path.relative(root, file).replace(/\\/g, '/');
    if (stat.size === 0) problems.push(`${rel}: archivo vacío`);
    if (file.endsWith('.json')) {
        try { JSON.parse(fs.readFileSync(file, 'utf8')); }
        catch (error) { problems.push(`${rel}: JSON inválido (${error.message})`); }
    }
    if (/\.(js|mjs)$/.test(file)) {
        const source = fs.readFileSync(file, 'utf8');
        const regex = /(?:from\s+|import\s*\(|fetch\s*\()\s*['"](\.\.?\/[^'"]+)['"]/g;
        let match;
        while ((match = regex.exec(source))) {
            const spec = match[1].split('?')[0];
            // Los fetch() de los mundos son relativos al documento (index.html), no al módulo
            const rootRelative = spec.startsWith('./worlds/') || spec === './manifest.json' || /^\.\/world-\d{2}\//.test(spec);
            const base = rootRelative ? root : path.dirname(file);
            const target = path.resolve(base, spec);
            if (!fs.existsSync(target)) problems.push(`${rel}:referencia no existe -> ${spec}`);
        }
    }
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const htmlRefs = [...html.matchAll(/(?:src|href)=["']([^"'#]+)["']/g)].map(m => m[1].split('?')[0]);
for (const ref of htmlRefs) {
    if (ref.startsWith('data:')) continue;
    if (!fs.existsSync(path.join(root, ref))) problems.push(`index.html: referencia no existe -> ${ref}`);
}

if (problems.length) {
    console.error(`NEXUS static-check: ${problems.length} problema(s)`);
    problems.forEach(p => console.error(' - ' + p));
    process.exit(1);
}
console.log(`NEXUS static-check OK: ${files.length} archivos verificados`);
