import React from 'react';

export default function QuickExitButton() {
  const handleQuickExit = () => {
    // Replace this page in the current tab; this does not erase browser history.
    window.location.replace('https://www.google.com');
  };

  return (
    <div className="quick-exit-context" role="group" aria-label="Domestic violence quick exit">
      <button type="button" onClick={handleQuickExit} className="quick-exit-button">
        Quick Exit
      </button>
      <span className="quick-exit-note">
        Opens a neutral page in this tab. It does not erase browser history or activity.
      </span>
    </div>
  );
}
