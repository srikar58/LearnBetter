import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import PageOverview from "./components/PageOverview";
import ResultsPage from "./components/ResultsPage";
import User from "./components/User";

export default function App(): React.ReactElement {
  return (
    <BrowserRouter>
      <User />
      <div className="App">
        <div>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/results/:term" element={<ResultsPage />} />
            <Route
              path="search/:term/page/:pageID"
              element={<PageOverview />}
            />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
