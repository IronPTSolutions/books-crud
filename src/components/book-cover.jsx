import { useState } from "react";

const themes = ["rose", "blue", "ochre", "violet", "green", "rust"];

export default function BookCover({ book }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const theme = themes[(Number(book.id) - 1) % themes.length] || "green";

  return (
    <div className={`cover-stage ${theme}`} aria-hidden="true">
      <div className="cover">
        {book.coverUrl && failedUrl !== book.coverUrl ? (
          <img src={book.coverUrl} loading="lazy" alt="" onError={() => setFailedUrl(book.coverUrl)} />
        ) : (
          <div className="cover-art">
            <strong>{book.title}</strong>
            <svg viewBox="0 0 100 80" fill="currentColor">
              <circle cx="62" cy="32" r="23" />
              <path d="M0 21Q30 34 58 63L100 35V80H0Z" opacity=".45" />
              <path d="M0 64Q34 63 100 21V80H0Z" opacity=".75" />
              <path d="M0 45Q45 57 100 75V80H0Z" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
