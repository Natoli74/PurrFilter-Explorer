import { useState, useEffect } from "react";
import "./App.css";

const API_KEY = import.meta.env.VITE_CAT_API_KEY;

function App() {
  const [currentCat, setCurrentCat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [banList, setBanList] = useState({
    breeds: [],
    origins: [],
    temperaments: [],
  });
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  const fetchRandomCat = async () => {
    setLoading(true);
    setError(null);

    try {
      let attempts = 0;
      let foundValidCat = false;
      let catData = null;

      // Try up to 20 times to find a cat not on the ban list
      while (!foundValidCat && attempts < 20) {
        const response = await fetch(
          `https://api.thecatapi.com/v1/images/search?has_breeds=1&api_key=${API_KEY}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch cat data");
        }

        const data = await response.json();

        if (data[0]?.breeds && data[0].breeds.length > 0) {
          const cat = data[0];
          const breed = cat.breeds[0];

          // Check if this cat matches any banned attributes
          const isBanned =
            banList.breeds.includes(breed.name) ||
            banList.origins.includes(breed.origin) ||
            breed.temperament
              ?.split(", ")
              .some((t) => banList.temperaments.includes(t));

          if (!isBanned) {
            catData = {
              image: cat.url,
              breed: breed.name,
              origin: breed.origin,
              temperament: breed.temperament,
              description: breed.description,
              lifeSpan: breed.life_span,
            };
            foundValidCat = true;
          }
        }

        attempts++;
      }

      if (foundValidCat && catData) {
        setCurrentCat(catData);
        setHistory((prev) => [catData, ...prev]);
      } else {
        setError(
          "No cats found matching your criteria. Try removing some filters!"
        );
      }
    } catch (err) {
      setError("Failed to fetch cat. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleBanItem = (category, item) => {
    setBanList((prev) => {
      const currentList = prev[category];
      if (currentList.includes(item)) {
        return {
          ...prev,
          [category]: currentList.filter((i) => i !== item),
        };
      } else {
        return {
          ...prev,
          [category]: [...currentList, item],
        };
      }
    });
  };

  const isBanned = (category, item) => {
    return banList[category].includes(item);
  };

  useEffect(() => {
    fetchRandomCat();
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>PurrFilter Explorer</h1>
        <p>Discover amazing cat breeds from around the world</p>
      </header>

      <main className="main-content">
        <div className="discovery-section">
          <div className="cat-card">
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Finding a purr-fect cat...</p>
              </div>
            ) : error ? (
              <div className="error">
                <p>{error}</p>
              </div>
            ) : currentCat ? (
              <>
                <div className="cat-image-container">
                  <img
                    src={currentCat.image}
                    alt={currentCat.breed}
                    className="cat-image"
                  />
                </div>
                <div className="cat-info">
                  <h2>{currentCat.breed}</h2>

                  <div className="attribute-group">
                    <label>Origin:</label>
                    <span
                      className={`attribute-value ${
                        isBanned("origins", currentCat.origin) ? "banned" : ""
                      }`}
                      onClick={() =>
                        toggleBanItem("origins", currentCat.origin)
                      }
                    >
                      {currentCat.origin}
                    </span>
                  </div>

                  <div className="attribute-group">
                    <label>Breed:</label>
                    <span
                      className={`attribute-value ${
                        isBanned("breeds", currentCat.breed) ? "banned" : ""
                      }`}
                      onClick={() => toggleBanItem("breeds", currentCat.breed)}
                    >
                      {currentCat.breed}
                    </span>
                  </div>

                  <div className="attribute-group">
                    <label>Temperament:</label>
                    <div className="temperament-tags">
                      {currentCat.temperament
                        ?.split(", ")
                        .map((trait, index) => (
                          <span
                            key={index}
                            className={`attribute-value tag ${
                              isBanned("temperaments", trait) ? "banned" : ""
                            }`}
                            onClick={() => toggleBanItem("temperaments", trait)}
                          >
                            {trait}
                          </span>
                        ))}
                    </div>
                  </div>

                  <div className="attribute-group">
                    <label>Life Span:</label>
                    <span className="info-value">
                      {currentCat.lifeSpan} years
                    </span>
                  </div>

                  <p className="description">{currentCat.description}</p>
                </div>
              </>
            ) : null}
          </div>

          <button
            className="discover-button"
            onClick={fetchRandomCat}
            disabled={loading}
          >
            {loading ? "Discovering..." : "🔄 Discover New Cat"}
          </button>

          <p className="hint">
            💡 Click on any breed, origin, or temperament to add it to your ban
            list
          </p>
        </div>

        <aside className="sidebar">
          <div className="ban-list-section">
            <h3>🚫 Ban List</h3>
            {banList.breeds.length === 0 &&
            banList.origins.length === 0 &&
            banList.temperaments.length === 0 ? (
              <p className="empty-state">
                Click on attributes to filter them out
              </p>
            ) : (
              <>
                {banList.breeds.length > 0 && (
                  <div className="ban-category">
                    <h4>Breeds</h4>
                    <div className="ban-items">
                      {banList.breeds.map((breed) => (
                        <span
                          key={breed}
                          className="ban-item"
                          onClick={() => toggleBanItem("breeds", breed)}
                        >
                          {breed} ×
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {banList.origins.length > 0 && (
                  <div className="ban-category">
                    <h4>Origins</h4>
                    <div className="ban-items">
                      {banList.origins.map((origin) => (
                        <span
                          key={origin}
                          className="ban-item"
                          onClick={() => toggleBanItem("origins", origin)}
                        >
                          {origin} ×
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {banList.temperaments.length > 0 && (
                  <div className="ban-category">
                    <h4>Temperaments</h4>
                    <div className="ban-items">
                      {banList.temperaments.map((temp) => (
                        <span
                          key={temp}
                          className="ban-item"
                          onClick={() => toggleBanItem("temperaments", temp)}
                        >
                          {temp} ×
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="history-section">
            <div className="history-header">
              <h3>📜 History</h3>
              {history.length > 0 && (
                <button 
                  className="clear-history-button" 
                  onClick={() => setHistory([])}
                >
                  Clear History
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="empty-state">Your discoveries will appear here</p>
            ) : (
              <div className="history-list">
                {history.map((cat, index) => (
                  <div
                    key={index}
                    className="history-item"
                    onClick={() => setCurrentCat(cat)}
                  >
                    <img src={cat.image} alt={cat.breed} />
                    <div className="history-info">
                      <strong>{cat.breed}</strong>
                      <small>{cat.origin}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
