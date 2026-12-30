// Entry chunk for the WebMCP agent tools (see src/webmcpTools.js).
//
// Kept as a separate Vite entry, loaded after the app bundle, so the tool
// registrations live in a small same-origin script that agents and
// agent-readiness checkers can discover statically, instead of at the end
// of the full app bundle. Registration itself is feature-detected and a
// no-op in browsers without WebMCP.
import { registerBpmAgentTools } from './webmcpTools';

void registerBpmAgentTools(window);
