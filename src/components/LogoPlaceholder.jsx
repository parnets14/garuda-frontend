// Placeholder shown wherever the company logo used to be.
export default function LogoPlaceholder({ height = 38, width, radius = 8, style, className }) {
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        height,
        width: width || height,
        minWidth: width || height,
        borderRadius: radius,
        background: "#b58a2e",
        color: "#fff",
        fontWeight: 800,
        fontSize: Math.max(10, Math.round(height * 0.5)),
        letterSpacing: 0.5,
        fontFamily: "inherit",
        userSelect: "none",
        ...style,
      }}
      aria-label="A logo placeholder"
    >
      A
    </span>
  );
}
