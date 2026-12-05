import { useEffect, useState } from "react";

export function HomePage() {
  const [status, setStatus] = useState("loading...");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data: { status: string }) => setStatus(data.status))
      .catch(() => setStatus("server not reachable"));
  }, []);

  return (
    <>
      <h1>Forside</h1>
      <p>Server status: {status}</p>
    </>
  );
}
