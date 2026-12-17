function ridge(t: number) {
  const blend = (a: number, b: number) => (a + (b - a) * t).toFixed(1);
  return [
    `M0 ${blend(105, 137)}`,
    `C65 ${blend(104, 140)} ${blend(95, 142)} ${blend(31, 132)} ${blend(172, 193)} ${blend(31, 129)}`,
    `S${blend(312, 232)} ${blend(104, 119)} ${blend(390, 306)} ${blend(104, 119)}`,
    `S${blend(488, 434)} ${blend(66, 151)} ${blend(545, 510)} ${blend(66, 151)}`,
    `S620 ${blend(96, 135)} 672 ${blend(96, 135)}`,
  ].join(" ");
}

export function Landscape() {
  return (
    <svg className="landscape" viewBox="0 0 672 164" fill="currentColor" aria-hidden="true">
      <circle cx="436" cy="38" r="17" />
      <circle className="lunar-shadow" cx="443" cy="31" r="15" />
      <g stroke="currentColor" fill="none" strokeWidth="0.9">
        {Array.from({ length: 21 }, (_, i) => (
          <path key={i} d={ridge(i / 20)} />
        ))}
      </g>
    </svg>
  );
}
