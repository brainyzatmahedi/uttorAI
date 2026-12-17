import { render } from 'preact';
import { Widget } from './widget';
import { messages } from './messages';
document.title = messages.bn.name;
const host = document.getElementById('widget')!;
render(<Widget />, host.shadowRoot ?? host.attachShadow({ mode: 'open' }));
