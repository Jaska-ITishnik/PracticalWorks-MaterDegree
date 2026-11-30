import type { FanoNode } from '../algorithms/shannonFano';
/** Layout consumes the algorithm tree; it never constructs codes. */
export function FanoTree({
  root,
  step,
  label,
  groupLabel,
}: {
  root: FanoNode;
  step: number;
  label: string;
  groupLabel: (n: number, w: number) => string;
}) {
  const nodes: FanoNode[] = [];
  const visit = (n: FanoNode) => {
    if (n.createdAt > step) return;
    nodes.push(n);
    if (n.left) visit(n.left);
    if (n.right) visit(n.right);
  };
  visit(root);
  const width = Math.max(780, root.end * 90),
    depth = Math.max(...nodes.map((n) => n.prefix.length));
  const x = (n: FanoNode) => 40 + (((n.start + n.end) / 2) * (width - 80)) / root.end;
  const y = (n: FanoNode) => 45 + n.prefix.length * 95;
  return (
    <svg
      className="fano-tree"
      style={{ minWidth: width }}
      viewBox={`0 0 ${width} ${depth * 95 + 110}`}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      {nodes
        .filter((n) => n !== root)
        .map((n) => {
          const parent = nodes.find((p) => p.left === n || p.right === n)!;
          return (
            <g key={'edge' + n.prefix}>
              <line x1={x(parent)} y1={y(parent) + 17} x2={x(n)} y2={y(n) - 17} stroke="#779084" />
              <text x={(x(parent) + x(n)) / 2 + 8} y={(y(parent) + y(n)) / 2}>
                {n.prefix.slice(-1)}
              </text>
            </g>
          );
        })}
      {nodes.map((n) => (
        <g key={n.prefix}>
          <title>
            {n.symbol !== undefined
              ? JSON.stringify(n.symbol)
              : groupLabel(n.end - n.start, n.weight)}
          </title>
          <rect
            x={x(n) - 32}
            y={y(n) - 18}
            width="64"
            height="36"
            rx="10"
            fill={n.createdAt === step ? '#e5edda' : '#fff'}
            stroke="#176c57"
            strokeWidth="2"
          />
          <text x={x(n)} y={y(n) + 5} textAnchor="middle">
            {n.symbol !== undefined ? JSON.stringify(n.symbol) : n.weight}
          </text>
        </g>
      ))}
    </svg>
  );
}
