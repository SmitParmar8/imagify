import React, { useState } from 'react';
import './ResultPageChatbot.css';

const ResultPageChatbot = ({ onUsePrompt, currentPrompt }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Expanded prompt database with more categories and prompts
  const promptDatabase = {
    nature: [
      "A breathtaking sunset over a mountain range with golden clouds",
      "A mystical forest with glowing mushrooms and fireflies",
      "A serene lake reflecting snow-capped mountains at dawn",
      "A field of vibrant wildflowers under a dramatic sky",
      "Fog rolling through a pine valley at sunrise",
      "Close-up of dewdrops on a spiderweb in the morning light",
      "A thunderstorm approaching over an open plain with dramatic lightning"
    ],
    abstract: [
      "A swirling galaxy of colors in space with nebula effects",
      "Geometric patterns forming a kaleidoscope of rainbow colors",
      "Abstract liquid art with metallic gold and silver flows",
      "Crystalline structures with prismatic light reflections",
      "Generative noise patterns forming organic shapes",
      "Minimalist color-block composition with textured gradients"
    ],
    portraits: [
      "A mysterious person wearing a flowing cloak in moonlight",
      "A warrior with glowing armor standing in an ancient temple",
      "A peaceful meditation scene with soft lighting",
      "A futuristic cyberpunk character with neon highlights",
      "An elderly storyteller with deep wrinkles and warm eyes",
      "A high-fashion studio portrait with dramatic rim lighting"
    ],
    fantasy: [
      "A majestic dragon soaring above floating islands",
      "An enchanted castle surrounded by magical aurora lights",
      "A phoenix rising from flames with golden feathers",
      "A wizard's tower with books floating in mid-air",
      "A fae market with glowing stalls and strange creatures",
      "A knight awakening an ancient sword in a moonlit grove"
    ],
    animals: [
      "A majestic lion with a golden mane in African savanna",
      "A colorful parrot perched on tropical flowers",
      "A graceful deer drinking from a crystal-clear stream",
      "A wise owl sitting on an ancient oak tree branch",
      "A close-up macro of a butterfly wing revealing patterns",
      "A pack of wolves under a full moon howling on a ridge"
    ],
    architecture: [
      "A futuristic skyline with glass spires and skybridges at dusk",
      "A rustic stone cottage covered in ivy beside a cobblestone path",
      "Brutalist concrete building with strong shadows and texture",
      "An ancient temple carved into a cliff with hanging lanterns",
      "A cozy Scandinavian interior with warm wood and soft textiles"
    ],
    sciFi: [
      "A neon-lit alien market on a rainy megacity street",
      "A sleek starship cockpit with holographic HUD",
      "Robotic sentinels patrolling a deserted industrial moon base",
      "Bio-engineered city structures with glowing organic veins"
    ],
    food: [
      "A gourmet plated dish with microgreens and artistic sauce strokes",
      "A steaming bowl of ramen with perfectly arranged toppings",
      "Macro shot of a juicy burger with sesame bun and melting cheese",
      "Colorful dessert table with macarons and pastries on display"
    ],
    fashion: [
      "Avant-garde runway look with sculptural fabrics and bold makeup",
      "Streetwear portrait with layered textures and urban graffiti backdrop",
      "Vintage 1950s couture gown photographed in film style"
    ],
    urban: [
      "A bustling market street at golden hour with vibrant stalls",
      "An empty alley lit by neon signs and mist",
      "Rooftop view of a dense city with laundry lines and antennas"
    ],
    macro: [
      "Extreme close-up of a watch mechanism with tiny gears",
      "Macro of frost patterns on a windowpane"
    ],
    stilllife: [
      "A classic still-life with fruit, glass, and dramatic chiaroscuro",
      "A modern tabletop arrangement of ceramics and dried flowers"
    ]
  };

  // Expanded style modifiers (camera, lighting, rendering, mood, resolution, etc.)
  const styleModifiers = [
    "in photorealistic style",
    "in watercolor painting style",
    "in digital art style",
    "in oil painting style",
    "in anime style",
    "in vintage photograph style",
    "cinematic lighting, dramatic contrast",
    "soft studio lighting, high-key portrait",
    "golden hour lighting",
    "moody film noir lighting",
    "ultra-detailed, hyperrealistic",
    "8k, extremely detailed",
    "bokeh background, shallow depth of field",
    "wide-angle composition",
    "macro detail, intricate textures",
    "flat-lay composition",
    "concept art, painterly brushstrokes",
    "trending on ArtStation",
    "octane render, cinematic photorealism",
    "Unreal Engine 5 quality, volumetric light"
  ];

  // Additional suffixes (short actionable tags users like to append)
  const suffixModifiers = [
    "— crisp detail, high dynamic range",
    "— pastel color palette, soft grain",
    "— dramatic shadows, volumetric fog",
    "— film grain, Kodak Portra vibe",
    "— concept art, painterly finish",
    "— studio shot, diffusion softbox",
    "— rim light, moody atmosphere",
    "— ultra wide, epic scale",
    "— close crop, emotional expression",
    "— soft pastel tones, minimal contrast"
  ];

  // Helper to combine base prompt with a few random modifiers to create suggestions
  const combineWithModifiers = (basePrompt) => {
    // pick up to 2 styleModifiers and 1 suffixModifier randomly
    const pickRandom = (arr, n) => {
      const copy = [...arr];
      const picks = [];
      for (let i = 0; i < n && copy.length; i++) {
        const idx = Math.floor(Math.random() * copy.length);
        picks.push(copy.splice(idx, 1)[0]);
      }
      return picks;
    };

    const styles = pickRandom(styleModifiers, 2);
    const suffix = pickRandom(suffixModifiers, 1);
    return `${basePrompt} ${styles.join(', ')} ${suffix.join ? suffix.join(' ') : suffix}`;
  };

  const generateSuggestions = (input) => {
    setIsLoading(true);

    const cleaned = input.toLowerCase().trim();
    const keywords = cleaned.split(/\s+/).filter(Boolean);
    let matchedPrompts = [];

    // Match categories by keyword presence (improved a bit)
    Object.keys(promptDatabase).forEach(category => {
      const cat = category.toLowerCase();
      if (keywords.some(keyword =>
        cat.includes(keyword) ||
        keyword.includes(cat) ||
        // small synonyms
        (keyword === 'animal' && cat === 'animals') ||
        (keyword === 'person' && cat === 'portraits') ||
        (keyword === 'city' && cat === 'urban') ||
        (keyword === 'sci-fi' && cat === 'scifi') ||
        (keyword === 'sci' && cat === 'scifi')
      )) {
        matchedPrompts = matchedPrompts.concat(promptDatabase[category]);
      }
    });

    // If no direct category match, do partial phrase matching inside prompts
    if (matchedPrompts.length === 0) {
      const allPrompts = Object.values(promptDatabase).flat();
      const partialMatches = allPrompts.filter(p =>
        keywords.some(k => p.toLowerCase().includes(k))
      );
      matchedPrompts = matchedPrompts.concat(partialMatches);
    }

    // If still empty, create prompts by combining the raw input with style/suffix modifiers
    if (matchedPrompts.length === 0) {
      // create several variants from user input
      for (let i = 0; i < 6; i++) {
        matchedPrompts.push(combineWithModifiers(input));
      }
    } else {
      // mix matched prompts with a few enhanced variants
      matchedPrompts = matchedPrompts.map((p) => p);
      // add some combined modifier variants for variety
      const additional = matchedPrompts.slice(0, 3).map(p => combineWithModifiers(p));
      matchedPrompts = [...additional, ...matchedPrompts];
    }

    // create final suggestion objects (unique, limit to 8)
    const unique = Array.from(new Set(matchedPrompts)).slice(0, 8);
    const finalSuggestions = unique.map(prompt => ({
      id: Math.random().toString(36).substr(2, 9),
      text: prompt,
      category: getCategoryFromPrompt(prompt)
    }));

    // small artificial delay to simulate generation
    setTimeout(() => {
      setSuggestions(finalSuggestions);
      setIsLoading(false);
    }, 450);
  };

  const getCategoryFromPrompt = (prompt) => {
    const promptLower = prompt.toLowerCase();
    for (const [category, prompts] of Object.entries(promptDatabase)) {
      // if this exact prompt exists in db, return category
      if (prompts.some(p => p.toLowerCase() === promptLower)) return category;
      // if prompt contains a keyword strongly associated with category, return it
      if (category === 'animals' && /\b(lion|owl|parrot|butterfly|deer|wolf)\b/.test(promptLower)) return 'animals';
      if (category === 'portraits' && /\b(person|portrait|warrior|character|portrait)\b/.test(promptLower)) return 'portraits';
      if (category === 'nature' && /\b(lake|mountain|forest|sunset|fog|wildflowers|stream)\b/.test(promptLower)) return 'nature';
      if (category === 'sciFi' && /\b(neon|starship|robot|alien|megacity|unreal|octane|holographic)\b/.test(promptLower)) return 'sciFi';
      // fallback: if the prompt contains the category word
      if (promptLower.includes(category.toLowerCase())) return category;
    }
    return 'custom';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (userInput.trim()) {
      generateSuggestions(userInput.trim());
    }
  };

  const handleUsePrompt = (promptText) => {
    onUsePrompt(promptText);
    setIsOpen(false);
    setUserInput('');
    setSuggestions([]);
  };

  return (
    <div className={`result-chatbot ${isOpen ? 'open' : 'closed'}`}>
      {/* Floating Chat Button */}
      <div className="chatbot-toggle" onClick={() => setIsOpen(!isOpen)}>
        <div className="toggle-icon">
          {isOpen ? '✕' : '✨'}
        </div>
        {!isOpen && <div className="toggle-text">Need prompt ideas?</div>}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <h3>✨ Prompt Assistant</h3>
            <button onClick={() => setIsOpen(false)} className="close-btn">✕</button>
          </div>

          <div className="chatbot-content">
            {currentPrompt && (
              <div className="current-prompt">
                <p><strong>Current:</strong> "{currentPrompt}"</p>
              </div>
            )}

            <p className="chatbot-intro">Describe what you want, and I'll suggest creative prompts!</p>

            <form onSubmit={handleSubmit} className="chatbot-form">
              <div className="input-group">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="e.g., 'beautiful landscape', 'fantasy character'..."
                  className="chatbot-input"
                />
                <button type="submit" className="submit-btn" disabled={isLoading}>
                  {isLoading ? '🤔' : '✨'}
                </button>
              </div>
            </form>

            {isLoading && (
              <div className="loading-section">
                <div className="loading-spinner"></div>
                <p>Generating creative prompts...</p>
              </div>
            )}

            {suggestions.length > 0 && !isLoading && (
              <div className="suggestions-section">
                <h4>💡 Suggested Prompts:</h4>
                <div className="suggestions-list">
                  {suggestions.map((suggestion) => (
                    <div key={suggestion.id} className="suggestion-item">
                      <div className="suggestion-text">{suggestion.text}</div>
                      <div className="suggestion-footer">
                        <span className="suggestion-category">{suggestion.category}</span>
                        <button
                          onClick={() => handleUsePrompt(suggestion.text)}
                          className="use-btn"
                        >
                          Use This
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultPageChatbot;
