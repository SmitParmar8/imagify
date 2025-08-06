import React, { useRef, useEffect, useState } from 'react';
import './ImageFilters.css';

const ImageFilters = ({ originalImage, onFilteredImage }) => {
  const canvasRef = useRef(null);
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    vignette: 0,
    sepia: 0,
    hueRotate: 0
  });
  
  const [selectedPreset, setSelectedPreset] = useState('original');
  const [isProcessing, setIsProcessing] = useState(false);

  // Filter presets for quick application
  const filterPresets = {
    original: {
      brightness: 100, contrast: 100, saturation: 100, blur: 0, vignette: 0, sepia: 0, hueRotate: 0
    },
    vintage: {
      brightness: 90, contrast: 110, saturation: 80, blur: 0, vignette: 30, sepia: 40, hueRotate: 0
    },
    dramatic: {
      brightness: 85, contrast: 140, saturation: 120, blur: 0, vignette: 25, sepia: 0, hueRotate: 0
    },
    cool: {
      brightness: 105, contrast: 95, saturation: 90, blur: 0, vignette: 0, sepia: 0, hueRotate: 200
    },
    warm: {
      brightness: 110, contrast: 105, saturation: 110, blur: 0, vignette: 15, sepia: 20, hueRotate: 350
    },
    blackWhite: {
      brightness: 100, contrast: 120, saturation: 0, blur: 0, vignette: 20, sepia: 0, hueRotate: 0
    },
    soft: {
      brightness: 115, contrast: 90, saturation: 95, blur: 1, vignette: 10, sepia: 10, hueRotate: 0
    }
  };

  // Apply filters to canvas
  const applyFilters = () => {
    if (!originalImage || !canvasRef.current) return;

    setIsProcessing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.crossOrigin = "anonymous";
    img.onload = () => {
      // Set canvas size to match image
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Apply CSS filters
      ctx.filter = `
        brightness(${filters.brightness}%)
        contrast(${filters.contrast}%)
        saturate(${filters.saturation}%)
        blur(${filters.blur}px)
        sepia(${filters.sepia}%)
        hue-rotate(${filters.hueRotate}deg)
      `;
      
      // Draw image with filters
      ctx.drawImage(img, 0, 0);
      
      // Apply vignette effect manually if needed
      if (filters.vignette > 0) {
        applyVignetteEffect(ctx, canvas.width, canvas.height, filters.vignette);
      }
      
      // Get filtered image data URL
      const filteredImageUrl = canvas.toDataURL('image/png', 0.9);
      onFilteredImage(filteredImageUrl);
      setIsProcessing(false);
    };
    
    img.src = originalImage;
  };

  // Apply vignette effect
  const applyVignetteEffect = (ctx, width, height, intensity) => {
    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) / 2
    );
    
    const alpha = intensity / 100;
    gradient.addColorStop(0, `rgba(0,0,0,0)`);
    gradient.addColorStop(0.7, `rgba(0,0,0,${alpha * 0.3})`);
    gradient.addColorStop(1, `rgba(0,0,0,${alpha})`);
    
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    setSelectedPreset('custom');
  };

  // Apply preset filters
  const applyPreset = (presetName) => {
    setFilters(filterPresets[presetName]);
    setSelectedPreset(presetName);
  };

  // Reset filters
  const resetFilters = () => {
    applyPreset('original');
  };

  // Apply filters when filters change
  useEffect(() => {
    if (originalImage) {
      const debounceTimer = setTimeout(() => {
        applyFilters();
      }, 300);
      
      return () => clearTimeout(debounceTimer);
    }
  }, [filters, originalImage]);

  if (!originalImage) return null;

  return (
    <div className="image-filters">
      <div className="filters-header">
        <h3>🎨 Image Filters & Effects</h3>
        <button onClick={resetFilters} className="reset-btn">
          Reset All
        </button>
      </div>

      {/* Filter Presets */}
      <div className="filter-presets">
        <h4>Quick Presets:</h4>
        <div className="presets-grid">
          {Object.keys(filterPresets).map(preset => (
            <button
              key={preset}
              onClick={() => applyPreset(preset)}
              className={`preset-btn ${selectedPreset === preset ? 'active' : ''}`}
            >
              {preset.charAt(0).toUpperCase() + preset.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Manual Controls */}
      <div className="manual-controls">
        <h4>Manual Adjustments:</h4>
        
        <div className="control-group">
          <label>
            <span>Brightness: {filters.brightness}%</span>
            <input
              type="range"
              min="0"
              max="200"
              value={filters.brightness}
              onChange={(e) => handleFilterChange('brightness', e.target.value)}
              className="filter-slider"
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            <span>Contrast: {filters.contrast}%</span>
            <input
              type="range"
              min="0"
              max="200"
              value={filters.contrast}
              onChange={(e) => handleFilterChange('contrast', e.target.value)}
              className="filter-slider"
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            <span>Saturation: {filters.saturation}%</span>
            <input
              type="range"
              min="0"
              max="200"
              value={filters.saturation}
              onChange={(e) => handleFilterChange('saturation', e.target.value)}
              className="filter-slider"
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            <span>Blur: {filters.blur}px</span>
            <input
              type="range"
              min="0"
              max="10"
              value={filters.blur}
              onChange={(e) => handleFilterChange('blur', e.target.value)}
              className="filter-slider"
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            <span>Vignette: {filters.vignette}%</span>
            <input
              type="range"
              min="0"
              max="100"
              value={filters.vignette}
              onChange={(e) => handleFilterChange('vignette', e.target.value)}
              className="filter-slider"
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            <span>Sepia: {filters.sepia}%</span>
            <input
              type="range"
              min="0"
              max="100"
              value={filters.sepia}
              onChange={(e) => handleFilterChange('sepia', e.target.value)}
              className="filter-slider"
            />
          </label>
        </div>

        <div className="control-group">
          <label>
            <span>Hue Rotate: {filters.hueRotate}°</span>
            <input
              type="range"
              min="0"
              max="360"
              value={filters.hueRotate}
              onChange={(e) => handleFilterChange('hueRotate', e.target.value)}
              className="filter-slider"
            />
          </label>
        </div>
      </div>

      {/* Processing indicator */}
      {isProcessing && (
        <div className="processing-indicator">
          <div className="spinner"></div>
          <span>Applying filters...</span>
        </div>
      )}

      {/* Hidden canvas for processing */}
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default ImageFilters;
