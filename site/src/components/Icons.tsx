// Small decorative line icons. Every use sits next to its text label.
const paths = {
  app: "M7 3H3v10h10V9M9.5 3H13v3.5M13 3 7.5 8.5",
  demo: "M5 3.5v9l7.5-4.5Z",
  website: "M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2ZM2 8h12M8 2c2 1.7 2.8 3.7 2.8 6S10 12.3 8 14M8 2C6 3.7 5.2 5.7 5.2 8s.8 4.3 2.8 6",
  source: "M5.5 4.5 2 8l3.5 3.500M10.500 4.500 14 8l-3.500 3.500",
  database: "M13 4c0 1.100-2.200 2-5 2s-5-.9-5-2 2.200-2 5-2 5 .9 5 2ZM3 4v8c0 1.100 2.200 2 5 2s5-.9 5-2V4M3 8c0 1.100 2.200 2 5 2s5-.9 5-2",
  none: "M4 8h8",
  arrow: "M3 8h9.500M9 4.500 12.500 8 9 11.500",
  info: "M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2ZM8 7.500V11M8 5v.2",
  filter: "M2.500 4h11M4.500 8h7M6.500 12h3",
  close: "M4 4l8 8M12 4l-8 8",
} as const;

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
