#!/usr/bin/env bash
# Overture Maps'ten İstanbul mekanlarını indirir ve Supabase'e yüklenecek CSV'yi üretir.
# Kullanım (proje klasöründe): bash scripts/overture/indir.sh
set -euo pipefail

klasor="$(cd "$(dirname "$0")" && pwd)"
veri="$klasor/veri"
ortam="$HOME/.local/share/overture-venv"
mkdir -p "$veri"

# Ubuntu, sistem Python'una pip ile kurulumu engeller; araç ayrıca Python 3.11+ ister.
# uv ayrı bir sanal ortama kurulur; uygun Python yoksa onu da kendisi indirir.
if [ ! -x "$ortam/bin/uvx" ]; then
  echo "Kurulum hazırlanıyor..."
  if ! python3 -m venv --clear "$ortam"; then
    echo
    echo "Eksik paket var. Şunu çalıştırıp tekrar dene:"
    echo "  sudo apt install -y python3-venv"
    exit 1
  fi
  "$ortam/bin/pip" install --quiet uv
fi

echo "İstanbul mekanları indiriliyor, bağlantıya göre birkaç dakika sürebilir..."
"$ortam/bin/uvx" --python 3.12 overturemaps download --bbox=27.97,40.80,29.96,41.60 \
  -f geojsonseq --type=place -o "$veri/istanbul.geojsonl.yarim"
mv "$veri/istanbul.geojsonl.yarim" "$veri/istanbul.geojsonl"

node "$klasor/donustur.mjs" "$veri/istanbul.geojsonl" "$veri/places_overture.csv"
