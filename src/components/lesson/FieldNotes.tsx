export function FieldNotes({ n }: { n: number }) {
  if (n === 19) return <section className="card col">
    <h3>Compare a rule with a model</h3>
    <p className="read">Spend 30 minutes of this build on the comparison. Keep credentials outside the browser and repository. For a live run, follow the <a href="https://developers.openai.com/api/docs/quickstart" target="_blank" rel="noopener">API quickstart</a> on your own machine with a spending limit, or use a local model.</p>
    <pre tabIndex={0}>{`Classify the description as transport, food or unknown.
Return just one label. If ambiguous, return unknown.
Description: Metro ticket`}</pre>
    <details><summary>Try a six-row offline simulation</summary>
      <p>These predictions are invented for testing your scorer. Replace them with your own model responses when ready.</p>
      <pre tabIndex={0}>{`items = ["Metro ticket", "Bus fare", "Lunch", "Tea", "Central store", ""]
expected = ["transport", "transport", "food", "food", "unknown", "unknown"]
replay = ["transport", "transport", "food", "food", "food", "unknown"]
def score(predictions):
    assert len(predictions) == len(expected)
    return sum(a == b for a, b in zip(expected, predictions))

print(score(replay), "of", len(expected))
# Compare with score([suggest(item) for item in items])`}</pre>
    </details>
  </section>;
  if (n === 21 || n === 22) return <section className="card col"><h3>Try concurrent waits locally</h3>
    <p>Calling an async function creates a coroutine. Awaiting lets other scheduled work run during a wait. Share one semaphore to limit concurrency. Try limits of one and two and compare elapsed time.</p>
    <pre tabIndex={0}>{`import asyncio, time

async def main():
    slots = asyncio.Semaphore(2)
    async def fetch(i):
        async with slots:
            await asyncio.wait_for(asyncio.sleep(0.1), timeout=1)
            return i
    start = time.perf_counter()
    print(await asyncio.gather(*(fetch(i) for i in range(6))))
    print(time.perf_counter() - start)

asyncio.run(main())`}</pre>
    <a href="https://docs.python.org/3/library/asyncio-task.html" target="_blank" rel="noopener">Read about tasks and cancellation</a>
  </section>;
  if (n === 3 || n === 41) return <section className="card col"><h3>Read a Linux file listing</h3>
    <p>Run <code>ls -la</code>. The first character marks the file type. The next three groups describe read, write and execute rights for owner, group and others. A leading dot in a filename hides it from ordinary listings. Use <code>pwd</code> to check your current folder.</p></section>;
  return null;
}
