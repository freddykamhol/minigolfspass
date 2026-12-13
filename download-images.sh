#!/bin/bash
set -e

DIR="src/assets/images"
mkdir -p "$DIR"

echo "Lade Bilder herunter..."

curl -fsSL -o "$DIR/hero.jpg" "https://www.minigolfspass.de/wp-content/uploads/2024/09/DJI_20240907134825_0148_D-2048x1152.jpg"
echo "  ✓ hero.jpg"

curl -fsSL -o "$DIR/anlage.jpg" "https://www.minigolfspass.de/wp-content/uploads/2024/09/DJI_20240907132825_0121_D-2048x1152.jpg"
echo "  ✓ anlage.jpg"

curl -fsSL -o "$DIR/galerie.jpg" "https://www.minigolfspass.de/wp-content/uploads/2024/09/DJI_20240907135525_0156_D.jpg"
echo "  ✓ galerie.jpg"

curl -fsSL -o "$DIR/veranstaltungen.jpg" "https://www.minigolfspass.de/wp-content/uploads/2024/09/Veranstaltungen.jpg"
echo "  ✓ veranstaltungen.jpg"

curl -fsSL -o "$DIR/rg2022.png" "https://www.minigolfspass.de/wp-content/uploads/2024/09/RG-2022.png"
echo "  ✓ rg2022.png"

curl -fsSL -o "$DIR/rg2023.png" "https://www.minigolfspass.de/wp-content/uploads/2024/09/RG-2023.png"
echo "  ✓ rg2023.png"

curl -fsSL -o "$DIR/logo.png" "https://www.minigolfspass.de/wp-content/uploads/2024/09/cropped-Logo-NEU_PNG-300x300.png"
echo "  ✓ logo.png"

curl -fsSL -o "$DIR/biergarten.jpg" "https://www.minigolfspass.de/wp-content/uploads/2024/09/Karte-vor-Biergarten.jpg"
echo "  ✓ biergarten.jpg"

echo ""
echo "Alle Bilder wurden in $DIR gespeichert:"
ls -lh "$DIR"