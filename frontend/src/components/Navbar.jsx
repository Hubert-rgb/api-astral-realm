import Logo from './icons/Logo';

/** Top bar from the mockups: player name on the left, resources in the middle, exit / sign-out on the right. */
export default function Navbar({ playerName, center, actions }) {
  return (
    <nav className="navbar">
      <div className="navbar__left">
        <Logo size={30} showText={false} />
        <span className="navbar__player" title="Signed in as">
          <span className="navbar__star">*</span> {playerName}
        </span>
      </div>
      <div className="navbar__center">{center}</div>
      <div className="navbar__right">{actions}</div>
    </nav>
  );
}
