/**
 * Pure-code abstract network / particle mesh rendered behind the desktop.
 * Zero external images, razor-sharp SVG, reduced-motion aware.
 */

interface MeshNode {
  id: number;
  x: number;
  y: number;
  r: number;
  accent?: "cyan" | "green";
  pulse?: boolean;
}

const NODES: readonly MeshNode[] = [
  { id: 0, x: 90, y: 120, r: 2.2, accent: "cyan", pulse: true },
  { id: 1, x: 240, y: 80, r: 1.8 },
  { id: 2, x: 420, y: 150, r: 2.0 },
  { id: 3, x: 640, y: 95, r: 2.2, accent: "green", pulse: true },
  { id: 4, x: 860, y: 130, r: 1.8 },
  { id: 5, x: 1080, y: 85, r: 2.4, accent: "cyan" },
  { id: 6, x: 1290, y: 150, r: 2.0, pulse: true },
  { id: 7, x: 1380, y: 280, r: 1.8 },
  { id: 8, x: 160, y: 310, r: 2.0 },
  { id: 9, x: 350, y: 340, r: 1.8, accent: "cyan" },
  { id: 10, x: 560, y: 290, r: 1.6 },
  { id: 11, x: 960, y: 270, r: 1.8 },
  { id: 12, x: 1190, y: 330, r: 2.2, accent: "green", pulse: true },
  { id: 13, x: 110, y: 540, r: 2.4, accent: "green" },
  { id: 14, x: 290, y: 610, r: 1.8 },
  { id: 15, x: 480, y: 560, r: 2.0 },
  { id: 16, x: 740, y: 620, r: 1.8 },
  { id: 17, x: 1020, y: 580, r: 2.2, accent: "cyan", pulse: true },
  { id: 18, x: 1260, y: 540, r: 2.0 },
  { id: 19, x: 1370, y: 690, r: 2.2, accent: "cyan" },
  { id: 20, x: 190, y: 790, r: 2.0, accent: "cyan", pulse: true },
  { id: 21, x: 450, y: 810, r: 1.8 },
  { id: 22, x: 710, y: 825, r: 2.2, accent: "green" },
  { id: 23, x: 980, y: 790, r: 1.8 },
  { id: 24, x: 1210, y: 810, r: 2.0 },
];

const EDGES: readonly [number, number][] = [
  [0, 1],
  [0, 8],
  [1, 2],
  [1, 9],
  [2, 3],
  [2, 10],
  [3, 4],
  [3, 10],
  [4, 5],
  [4, 11],
  [5, 6],
  [5, 12],
  [6, 7],
  [6, 12],
  [7, 12],
  [7, 18],
  [8, 9],
  [8, 13],
  [9, 10],
  [9, 14],
  [10, 11],
  [11, 12],
  [11, 17],
  [12, 18],
  [13, 14],
  [13, 20],
  [14, 15],
  [14, 20],
  [14, 21],
  [15, 16],
  [15, 21],
  [16, 17],
  [16, 22],
  [17, 18],
  [17, 23],
  [18, 19],
  [18, 24],
  [19, 24],
  [20, 21],
  [21, 22],
  [22, 23],
  [23, 24],
];

export function NetworkBackground() {
  return (
    <div
      aria-hidden="true"
      data-testid="network-background"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <pattern
            id="desktop-dot-grid"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="0.9" fill="#94a3b8" opacity="0.14" />
          </pattern>
        </defs>

        {/* Subtle geometric dot matrix */}
        <rect width="1440" height="900" fill="url(#desktop-dot-grid)" />

        {/* Interconnected network edges */}
        <g stroke="#38bdf8" strokeWidth="0.9" opacity="0.14">
          {EDGES.map(([a, b]) => {
            const from = NODES[a];
            const to = NODES[b];
            return (
              <line
                key={`${a}-${b}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
              />
            );
          })}
        </g>

        {/* Subtle network particle nodes */}
        <g>
          {NODES.map((node) => {
            const fill =
              node.accent === "cyan"
                ? "#38bdf8"
                : node.accent === "green"
                  ? "#4ade80"
                  : "#94a3b8";
            return (
              <g key={node.id}>
                {node.accent && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.r * 3.2}
                    fill={fill}
                    opacity="0.09"
                    className={node.pulse ? "net-node-pulse" : undefined}
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.r}
                  fill={fill}
                  opacity={node.accent ? "0.6" : "0.35"}
                />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
