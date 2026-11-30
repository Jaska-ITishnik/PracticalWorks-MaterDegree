import type { HuffmanNode } from '../algorithms/huffman';
/** Presentation-only layout for the current queue of immutable subtrees. */
export function HuffmanForest({
  roots,
  latest,
  label,
  nodeLabel,
}: {
  roots: HuffmanNode[];
  latest: number | undefined;
  label: string;
  nodeLabel: (n: HuffmanNode) => string;
}) {
  let slot = 0;
  const positions = new Map<number, { x: number; y: number }>(),
    nodes: HuffmanNode[] = [],
    edges: { from: HuffmanNode; to: HuffmanNode; bit: string }[] = [];
  function layout(n: HuffmanNode, depth: number): number {
    nodes.push(n);
    let x: number;
    if (n.left && n.right) {
      const a = layout(n.left, depth + 1),
        b = layout(n.right, depth + 1);
      x = (a + b) / 2;
      edges.push({ from: n, to: n.left, bit: '0' }, { from: n, to: n.right, bit: '1' });
    } else {
      x = 55 + slot++ * 90;
    }
    positions.set(n.id, { x, y: 45 + depth * 85 });
    return x;
  }
  roots.forEach((root) => {
    layout(root, 0);
    slot++;
  });
  const width = Math.max(780, slot * 90),
    height = Math.max(...[...positions.values()].map((p) => p.y)) + 60;
  return (
    <svg
      className="fano-tree"
      style={{ minWidth: width }}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      {edges.map((e) => {
        const a = positions.get(e.from.id)!,
          b = positions.get(e.to.id)!;
        return (
          <g key={e.to.id}>
            <line x1={a.x} y1={a.y + 18} x2={b.x} y2={b.y - 18} stroke="#779084" />
            <text x={(a.x + b.x) / 2 + 8} y={(a.y + b.y) / 2}>
              {e.bit}
            </text>
          </g>
        );
      })}
      {nodes.map((n) => {
        const p = positions.get(n.id)!;
        return (
          <g key={n.id}>
            <title>{nodeLabel(n)}</title>
            <rect
              x={p.x - 34}
              y={p.y - 18}
              width="68"
              height="36"
              rx="9"
              stroke="#176c57"
              strokeWidth={n.id === latest ? 4 : 2}
              fill={n.id === latest ? '#e5edda' : 'white'}
            />
            <text x={p.x} y={p.y + 5} textAnchor="middle">
              {n.symbol !== undefined ? JSON.stringify(n.symbol) : n.weight}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
