import { messages } from './messages';
export function Widget() {
  return (
    <div
      lang="bn"
      style={{
        font: '14px/1.6 Inter, "Noto Sans Bengali", sans-serif',
        background: '#fff',
        color: '#0a0a0a',
      }}
    >
      {messages.bn.name}
    </div>
  );
}
