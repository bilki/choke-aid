import InstallHint from './pwa/InstallHint';

export default function App() {
  return (
    <main className="app">
      <h1>Choke Aid</h1>
      <p role="note" className="placeholder-note">
        Placeholder content. This app does not yet contain verified medical
        guidance. In an emergency, call your local emergency number.
      </p>
      <InstallHint />
    </main>
  );
}
