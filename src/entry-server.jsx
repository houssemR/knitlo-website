// Server entry for the build-time pre-render (tools/prerender.mjs). Styles
// are the client bundle's; this only produces the markup.
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export function render() {
  return renderToString(<App />);
}
