import React from 'react';

export default function QuickExitButton() {
  const handleQuickExit = () => {
    // Leave this page without deleting sign-in data or claiming to erase history.
    window.location.replace('https://www.google.com');
  };

  return (
    <div
      className="quick-exit-context"
      role="group"
      aria-label="Quick exit for personal safety"
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        margin: '16px 0',
        padding: '12px 14px',
        border: '1px solid #d9534f',
        borderRadius: '10px',
        background: '#fff8f7',
      }}
    >
      <button
        type="button"
        onClick={handleQuickExit}
        aria-label="Quick Exit — leave this app"
        title="Leaves this tab; does not erase browser history or device activity."
        style={{
          minHeight: '48px',
          padding: '10px 18px',
          border: '2px solid #ffffff',
          borderRadius: '8px',
          background: '#b42318',
          color: '#ffffff',
          font: 'inherit',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Quick Exit
      </button>
      <span style={{ color: '#54201d', fontSize: '0.875rem', lineHeight: 1.45 }}>
        Opens a neutral page in this tab. It does not erase browser history, network records, or monitoring activity.
      </span>
    </div>
  );
}
