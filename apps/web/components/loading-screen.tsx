import { HeartIcon, SettingsIcon } from "./icons";

type LoadingScreenProps = {
  coverAlt?: string | undefined;
  coverImageUrl?: string | undefined;
  fullScreen?: boolean;
  quote: string;
  subtitle: string;
  title: string;
};

export function LoadingScreen({
  coverAlt = "Couple cover image.",
  coverImageUrl,
  fullScreen = true,
  quote,
  subtitle,
  title
}: LoadingScreenProps) {
  return (
    <section
      aria-busy="true"
      aria-live="polite"
      className={`loading-screen ${fullScreen ? "loading-screen--full" : ""}`}
      role="status"
    >
      <div className="loading-screen__topbar">
        <div className="loading-screen__brand">Memory Wall</div>
        <div className="loading-screen__topbar-actions" aria-hidden="true">
          <span className="loading-screen__topbar-icon">
            <HeartIcon />
          </span>
          <span className="loading-screen__topbar-icon">
            <SettingsIcon />
          </span>
        </div>
      </div>

      <div className="loading-screen__stage">
        <div className="loading-screen__vinyl-wrap">
          <div className="loading-screen__vinyl-guide" />
          <div className="loading-screen__vinyl-shell">
            <div className="loading-screen__vinyl-face">
              <div className="loading-screen__vinyl-grooves" />
              <div className="loading-screen__vinyl-cover-frame">
                {coverImageUrl ? (
                  <img
                    alt={coverAlt}
                    className="loading-screen__vinyl-cover-image"
                    src={coverImageUrl}
                  />
                ) : (
                  <span className="loading-screen__vinyl-cover-placeholder">K&amp;A</span>
                )}
              </div>
              <div className="loading-screen__vinyl-core" />
            </div>
            <div className="loading-screen__vinyl-glint" />
          </div>
        </div>

        <div className="loading-screen__copy">
          <div className="loading-screen__copy-block">
            <h1 className="loading-screen__title">{title}</h1>
            <p className="loading-screen__subtitle">{subtitle}</p>
          </div>

          <div className="loading-screen__progress">
            <span className="loading-screen__progress-track">
              <span className="loading-screen__progress-fill">
                <span className="loading-screen__progress-flow" />
              </span>
            </span>
            <div className="loading-screen__progress-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <aside className="loading-screen__note">
          <p className="loading-screen__note-copy">{quote}</p>
        </aside>
      </div>
    </section>
  );
}
