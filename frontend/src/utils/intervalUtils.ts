export function startInterval(
  intervalRef: React.RefObject<boolean>,
  intervalFn: () => Promise<void>
) {
  if (!intervalRef.current) {
    async function run() {
      await intervalFn();
      if (intervalRef.current) {
        run();
      }
    }

    intervalRef.current = true;
    run();
  }
}

export function stopInterval(intervalRef: React.RefObject<boolean>) {
  if (intervalRef.current) {
    intervalRef.current = false;
  }
}
