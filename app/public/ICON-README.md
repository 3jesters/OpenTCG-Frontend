# OpenTCG Logo and Favicon

## 🎨 Logo Design

The OpenTCG logo features:
- **Trading Card Shape** - Represents the core TCG theme
- **Blue Gradient** - Modern, trustworthy color scheme (#2563eb to #1d4ed8)
- **Holographic Shine** - Mimics rare/holo card effects
- **Center Star** - Symbol of collection and achievement
- **Decorative Stars** - Adds visual interest and "sparkle"

## 📁 Current Files

- `logo.svg` - High-quality vector logo (512x512) ✅ Created

## 📝 Files Needed

To complete the icon set, you need to generate:
- `favicon.ico` - Browser tab icon (32x32 or 16x16)
- `logo192.png` - PWA icon (192x192)
- `logo512.png` - PWA icon (512x512)

## 🛠️ How to Generate Icons

### Option 1: Online Tool (Easiest)
1. Visit [RealFaviconGenerator](https://realfavicongenerator.net/)
2. Upload `public/logo.svg`
3. Download the generated package
4. Extract to `public/` directory

### Option 2: Using sharp-cli
```bash
npm install -g sharp-cli
cd public
sharp -i logo.svg -o logo192.png resize 192 192
sharp -i logo.svg -o logo512.png resize 512 512
sharp -i logo.svg -o favicon.ico resize 32 32
```

### Option 3: Using Inkscape (if installed)
```bash
inkscape public/logo.svg --export-filename=public/logo192.png --export-width=192
inkscape public/logo.svg --export-filename=public/logo512.png --export-width=512
inkscape public/logo.svg --export-filename=public/favicon.ico --export-width=32
```

### Option 4: Using ImageMagick (if installed)
```bash
cd public
convert -background none logo.svg -resize 192x192 logo192.png
convert -background none logo.svg -resize 512x512 logo512.png
convert -background none logo.svg -resize 32x32 favicon.ico
```

## 🎨 Color Palette

**Primary Blue:**
- `#2563eb` - Main brand color
- `#1d4ed8` - Darker shade
- `#1e40af` - Border color

**Accent Blue:**
- `#60a5fa` - Light blue
- `#93c5fd` - Very light blue

## ✅ What's Already Updated

- ✅ `index.html` - Title changed to "OpenTCG - Trading Card Game Platform"
- ✅ `manifest.json` - App name and theme color updated
- ✅ `logo.svg` - New TCG-themed logo created

## 🚀 Next Steps

1. Generate PNG/ICO files from `logo.svg` using one of the methods above
2. Replace the old React logo files in `public/` directory
3. Clear browser cache to see the new icon
4. Test on mobile/PWA to ensure all icons work

## 🎯 Design Notes

The logo is designed to be:
- Recognizable at small sizes (favicon)
- Scalable for high-DPI displays
- Thematic (trading card aesthetic)
- Modern and professional
- Distinct from other TCG platforms

