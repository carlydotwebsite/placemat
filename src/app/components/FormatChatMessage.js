// Builds the HTML for one chat message in the overlay.
//
// Chat text and handles come from anyone watching the stream, so they are
// escaped before they go into the markup. The custom template itself is
// written by the streamer and is used as HTML on purpose.

export const DEFAULT_TEMPLATE = '<span class="author" style="color: {color}">{author}</span><div class="message">{message}</div>';

const HTML_ESCAPES = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;',
};

export function escapeHtml(value) {
	return String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

const toChannel = (value) => {
	const n = Number(value);
	if (!Number.isFinite(n)) return null;
	return Math.min(255, Math.max(0, Math.round(n)));
}

// Streamplace sends the chat profile color as {red, green, blue}. Anything
// else (no chat profile, or a malformed one) falls back to the overlay's
// default text color.
export function formatColor(color, fallback = '') {
	if (color && typeof color === 'object') {
		const red = toChannel(color.red);
		const green = toChannel(color.green);
		const blue = toChannel(color.blue);
		if (red !== null && green !== null && blue !== null) {
			return `rgb(${red}, ${green}, ${blue})`;
		}
	}
	return fallback ?? '';
}

// Fills {author}, {message} and {color} in a single pass, so placeholder-like
// text inside a message (e.g. someone typing "{color}") is left alone.
export function formatChatMessage({ author, message, color }, { template, defaultColor } = {}) {
	const values = {
		author: escapeHtml(author),
		message: escapeHtml(message),
		color: escapeHtml(formatColor(color, defaultColor)),
	};
	return (template || DEFAULT_TEMPLATE).replace(/\{(author|message|color)\}/g, (_, key) => values[key]);
}

// Reads the "Message Count" setting from the overlay URL; anything that
// isn't a positive number keeps the setup form's default of 5.
export function parseMessageCount(value, fallback = 5) {
	const n = parseInt(value, 10);
	return Number.isInteger(n) && n > 0 ? n : fallback;
}
