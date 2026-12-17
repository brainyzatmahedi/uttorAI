import messages from '../messages.json';
export default function Page() {
  return (
    <main className="p-4">
      <h1>{messages.bn.name}</h1>
    </main>
  );
}
