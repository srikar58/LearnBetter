import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Home(): React.ReactElement {
  const navigate = useNavigate();
  const [searchTerm, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed !== "") {
      navigate(`/results/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="Home">
      <header>
        <form className="search-box" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="What are you looking for?"
            value={searchTerm}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      </header>
    </div>
  );
}
