/**
 * Runs before first paint so a saved light/dark choice never flashes the wrong theme.
 * The site defaults to light; the toggle stores the visitor's choice in localStorage.
 */
const script = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
