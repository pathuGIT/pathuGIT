// Regenerates assets/network.svg and assets/divider.svg. Run: node make-network.js
const fs = require("fs");
const path = require("path");

const W = 1200, H = 380;
const DUR = 24; // seconds per loop
const MONO = "'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace";
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const between = (a, b) => a + (b - a) * rnd();
const f = (n) => n.toFixed(0);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const out = path.join(__dirname, "assets");
fs.mkdirSync(out, { recursive: true });

// a closed drift loop, so the animation repeats without a jump
const drift = (x, y) => {
  const pts = [[x, y]];
  for (let i = 0; i < 3; i++) pts.push([x + between(-38, 38), y + between(-32, 32)]);
  pts.push([x, y]);
  return pts;
};
const anim = (attr, values) =>
  `<animate attributeName="${attr}" values="${values.map(f).join(";")}" dur="${DUR}s" repeatCount="indefinite"/>`;

// one node per jittered grid cell gives even coverage
const nodes = [];
for (let row = 0; row < 4; row++)
  for (let col = 0; col < 11; col++)
    nodes.push(drift(((col + 0.5) * W) / 11 + between(-35, 35), ((row + 0.5) * H) / 4 + between(-30, 30)));

const edges = [];
nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => dist(a[0], b[0]) < 160 && edges.push([a, b])));

const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pathum Lakshan, software engineer">`,
  `<rect width="${W}" height="${H}" rx="14" fill="#000"/>`,
];

for (const [a, b] of edges) {
  const op = Math.max(0.08, 0.55 * (1 - dist(a[0], b[0]) / 170)).toFixed(2);
  svg.push(
    `<line x1="${f(a[0][0])}" y1="${f(a[0][1])}" x2="${f(b[0][0])}" y2="${f(b[0][1])}" stroke="#fff" stroke-opacity="${op}">` +
      anim("x1", a.map((p) => p[0])) + anim("y1", a.map((p) => p[1])) +
      anim("x2", b.map((p) => p[0])) + anim("y2", b.map((p) => p[1])) + "</line>"
  );
}

// signals: each one rides a link and stays on it while the link moves
const pool = [...edges];
for (let i = 0; i < 14; i++) {
  const [a, b] = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
  const values = (axis) => a.map((p, k) => (k % 2 ? b[k][axis] : p[axis]));
  const fade = between(2, 4).toFixed(1);
  svg.push(
    `<circle r="2.6" fill="#fff">` + anim("cx", values(0)) + anim("cy", values(1)) +
      `<animate attributeName="opacity" values="0;1;0" dur="${fade}s" repeatCount="indefinite"/></circle>`
  );
}

for (const n of nodes) {
  svg.push(
    `<circle cx="${f(n[0][0])}" cy="${f(n[0][1])}" r="${between(1.6, 3.8).toFixed(1)}" fill="#fff">` +
      anim("cx", n.map((p) => p[0])) + anim("cy", n.map((p) => p[1])) + "</circle>"
  );
}

// title card
const text = (y, size, extra, body) =>
  `<text x="600" y="${y}" text-anchor="middle" font-family="${MONO}" font-size="${size}" ${extra}>${body}</text>`;
svg.push('<rect x="285" y="105" width="630" height="170" rx="10" fill="#000" fill-opacity=".86" stroke="#fff" stroke-opacity=".35"/>');
svg.push(text(172, 46, 'font-weight="700" letter-spacing="4" fill="#fff"', "PATHUM LAKSHAN"));
svg.push(text(206, 16, 'letter-spacing="3" fill="#aaa"', "@pathuGIT · SRI LANKA"));

const roles = ["Software Engineer", "Full-Stack Developer", "Java + Spring Boot Builder", "Machine Learning Explorer"];
roles.forEach((role, i) => {
  // visible only during this role's slot
  const values = roles.map((_, k) => (k === i ? 1 : 0));
  svg.push(
    text(248, 21, `fill="#fff" opacity="${i === 0 ? 1 : 0}"`,
      `&gt; ${role}_<animate attributeName="opacity" values="${values.join(";")}" calcMode="discrete" dur="${3 * roles.length}s" repeatCount="indefinite"/>`)
  );
});
svg.push("</svg>");
fs.writeFileSync(path.join(out, "network.svg"), svg.join(""));

// thin network divider
const pts = Array.from({ length: 21 }, (_, i) => [20 + i * 58, 20 + between(-10, 10)]);
const line = pts.map((p) => `${f(p[0])},${f(p[1])}`);
fs.writeFileSync(
  path.join(out, "divider.svg"),
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 40"><rect width="1200" height="40" rx="8" fill="#000"/>' +
    `<polyline points="${line.join(" ")}" fill="none" stroke="#fff" stroke-opacity=".35"/>` +
    pts.map((p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.5" fill="#fff"/>`).join("") +
    `<circle r="4" fill="#fff"><animateMotion path="M${line.join(" L")}" dur="6s" repeatCount="indefinite"/></circle></svg>`
);
