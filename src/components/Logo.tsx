// Le logo FYM retenu (logo/logo-final.html) : lettres + pin vert pelouse.
// Les lettres prennent la couleur du texte autour (currentColor),
// ce qui permet de l'utiliser sur fond clair comme sur fond noir.

export function LogoMark({ height = 26, pinColor = "var(--green)" }: { height?: number; pinColor?: string }) {
  return (
    <svg viewBox="-2 -70 239.9 74" height={height} role="img" aria-label="Find Your Match">
      <path transform="translate(-4 0)" fill="currentColor" d="M4.0 0.0V-66.0H20.200000000000003V0.0ZM12.100000000000001 -23.5V-36.7H45.7V-23.5ZM12.100000000000001 -52.5V-66.0H49.1V-52.5Z M69.7 0.0V-22.0L48.2 -66.0H67.4L77.8 -36.6H78.0L88.30000000000001 -66.0H107.30000000000001L85.9 -22.0V0.0Z M108.5 0.0V-66.0H132.8L146.3 -19.1H146.5L159.7 -66.0H182.7V0.0H167.7V-49.7H167.5L152.6 0.0H138.4L123.7 -49.7H123.5V0.0Z" />
      <path transform="translate(184.38 -67.32) scale(1.3200)" fillRule="evenodd" fill={pinColor} d="M20 1C9.5 1 1 9.4 1 19.8C1 33.5 20 51 20 51S39 33.5 39 19.8C39 9.4 30.5 1 20 1Z M13 19.5a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" />
    </svg>
  );
}

export function Pin({ size = 16, color = "var(--green)" }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 40 52" width={size} height={size * 1.3} aria-hidden="true">
      <path fillRule="evenodd" fill={color} d="M20 1C9.5 1 1 9.4 1 19.8C1 33.5 20 51 20 51S39 33.5 39 19.8C39 9.4 30.5 1 20 1Z M13 19.5a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" />
    </svg>
  );
}
