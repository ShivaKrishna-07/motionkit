// Starts a new film from the template: src/projects/<name>/ (a copy of src/projects/template with its own
// composition ids), public/<name>/ for its media and sound, and its compositions registered in src/Root.tsx.
// Usage: node scripts/new.mjs <name>   (lowercase letters, digits and dashes, e.g. acme-launch)
import fs from "node:fs";
import path from "node:path";
import { args, fail, root } from "./lib/film.mjs";

const name = args().plain[0];
if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) fail("Give the film a name: lowercase letters, digits and dashes, starting with a letter (e.g. acme-launch)");
const dest = path.join(root, "src", "projects", name);
if (fs.existsSync(dest)) fail(`src/projects/${name} already exists`);
const pascal = name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());

fs.cpSync(path.join(root, "src", "projects", "template"), dest, { recursive: true });
// Its own ids, names, sound folder and output file
for (const file of ["settings.js", "index.tsx", "Film.tsx"]) {
  const p = path.join(dest, file);
  fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/Template/g, pascal).replace(/template/g, name));
}
fs.mkdirSync(path.join(root, "public", name, "audio"), { recursive: true });
fs.writeFileSync(path.join(root, "public", name, "README.md"), `# ${name}\n\nThis film's media: photos, logo and screenshots; footage/ (clips prepared by scripts/footage.mjs); audio/ (voice lines,\nmusic, beats.json, and audio/takes/ for lines you record yourself).\n\nUse them in scenes with <Footage src="${name}/footage/<clip>.mp4" />, <Photo src="${name}/<photo>" />, or staticFile("${name}/<file>").\n`);

const rootFile = path.join(root, "src", "Root.tsx");
let rootSrc = fs.readFileSync(rootFile, "utf8");
if (!rootSrc.includes("// new projects: imports") || !rootSrc.includes("{/* new projects: compositions */}")) fail("src/Root.tsx lost its markers; register the film there by hand");
rootSrc = rootSrc
  .replace("// new projects: imports", `import { ${pascal}Compositions } from "./projects/${name}";\n// new projects: imports`)
  .replace("{/* new projects: compositions */}", `<${pascal}Compositions />\n    {/* new projects: compositions */}`);
fs.writeFileSync(rootFile, rootSrc);

console.log(`Made src/projects/${name} (compositions ${pascal} and ${pascal}-Vertical) and public/${name}/.
Next:
  1. Write the brief, then the script in src/projects/${name}/script.js
  2. Set the look in theme.ts and plan the scenes in timeline.js
  3. npm run studio   (preview: the timing is estimated until the voice is recorded)
  4. node scripts/stills.mjs ${name} --every 2   (check the frames)`);
