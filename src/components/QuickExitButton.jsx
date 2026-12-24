export default function QuickExitButton() {
  const handleQuickExit = () => {
    // Leave the app without clearing sign-in or other session data.
    // This redirects away but cannot erase browser history or device monitoring.
    window.location.replace('https://www.google.com');
  };

  return (
    <button
      type="button"
      onClick={handleQuickExit}
      aria-label="Quick Exit — leave this app"
      title="Leaves this tab; does not erase browser history or activity."
      style={{
        position: 'fixed',
        right: '16px',
        bottom: '16px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '48px',
        padding: '10px 16px',
        backgroundColor: '#b42318',
        color: '#ffffff',
        border: '2px solid #ffffff',
        borderRadius: '8px',
        fontWeight: 700,
        fontSize: '14px',
        cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.28)',
        zIndex: 10000,
      }}
    >
      Quick Exit
    </button>
  );
}
