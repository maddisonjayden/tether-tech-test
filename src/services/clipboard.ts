import { Clipboard } from 'react-native';

const timers = new Map<string, ReturnType<typeof setTimeout>>();

export async function copyWithTimeout(
  label: string,
  value: string,
  timeoutMs = 60_000,
): Promise<void> {
  await Clipboard.setString(value);

  const existing = timers.get(label);
  if (existing) {
    clearTimeout(existing);
  }

  timers.set(
    label,
    setTimeout(() => {
      Clipboard.setString('');
      timers.delete(label);
    }, timeoutMs),
  );
}

export async function readFromClipboard(): Promise<string> {
  return Clipboard.getString();
}
