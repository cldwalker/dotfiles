import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";

// Shows the current context size (the same count /context reports) via the
// status line's `status` segment.
//
// Polled rather than event-driven: session events (start, switch, rewind,
// /tree) fire before the session's messages are loaded, so reading the usage
// inside their handlers returns only the system prompt + tools.
export default function contextTokens(pi: ExtensionAPI) {
	pi.on("session_start", (_event, ctx) => {
		if (ctx.agent.kind !== "main") return;
		let last: string | undefined;
		const update = () => {
			const tokens = ctx.getContextUsage()?.tokens;
			const text = tokens === undefined ? undefined : `ctx ${format(tokens)}`;
			if (text === last) return;
			last = text;
			ctx.ui.setStatus("context-tokens", text);
		};
		update();
		ctx.setInterval(update, 5000);
	});
}

function format(tokens: number): string {
	if (tokens < 1000) return String(tokens);
	if (tokens < 1_000_000) return `${(tokens / 1000).toFixed(1)}k`;
	return `${(tokens / 1_000_000).toFixed(2)}M`;
}
