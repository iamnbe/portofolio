import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="page">
      <h1>You have lost the plot.</h1>
      <p className="lead" style={{ margin: "24px 0 28px" }}>This page is not on the board.</p>
      <Link href="/" className="button solid">
        Back to the board
      </Link>
    </main>
  );
}
