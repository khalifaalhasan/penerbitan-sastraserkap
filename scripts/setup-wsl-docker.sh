#!/usr/bin/env bash
set -euo pipefail

# Setup WSL2 Ubuntu + Docker Engine (tanpa Docker Desktop) + Node 24/pnpm.
# Jalankan dari dalam Ubuntu WSL sebagai user biasa, bukan root:
#   bash scripts/setup-wsl-docker.sh

log() {
  printf '\n[setup] %s\n' "$1"
}

fail() {
  printf '\n[setup] ERROR: %s\n' "$1" >&2
  exit 1
}

if [ "$(id -u)" -eq 0 ]; then
  fail "Jalankan sebagai user Ubuntu biasa (bukan root). Script akan memakai sudo."
fi

if ! grep -qi microsoft /proc/version 2>/dev/null; then
  fail "Script ini harus dijalankan di dalam WSL Ubuntu."
fi

if ! command -v sudo >/dev/null 2>&1; then
  fail "sudo tidak ditemukan. Pastikan Anda memakai distro Ubuntu WSL."
fi

if ! command -v apt-get >/dev/null 2>&1; then
  fail "apt-get tidak ditemukan. Script ini mendukung Ubuntu/Debian."
fi

if ! grep -q '^systemd=true' /etc/wsl.conf 2>/dev/null; then
  log "Mengaktifkan systemd di /etc/wsl.conf"
  if grep -q '^\[boot\]' /etc/wsl.conf 2>/dev/null; then
    sudo sed -i '/^\[boot\]/a systemd=true' /etc/wsl.conf
  else
    printf '\n[boot]\nsystemd=true\n' | sudo tee -a /etc/wsl.conf >/dev/null
  fi
fi

if [ "$(ps -p 1 -o comm=)" != "systemd" ]; then
  cat <<'EOF'

[setup] systemd belum aktif.

Lakukan langkah berikut dari PowerShell Windows:

  wsl --shutdown

Lalu buka Ubuntu lagi dan jalankan ulang:

  bash scripts/setup-wsl-docker.sh

EOF
  exit 2
fi

log "Memasang dependensi dasar"
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg

log "Menambahkan repository resmi Docker"
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg |
  sudo gpg --dearmor --yes -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

ARCH="$(dpkg --print-architecture)"
CODENAME="$(. /etc/os-release && echo "$VERSION_CODENAME")"

echo "deb [arch=${ARCH} signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu ${CODENAME} stable" |
  sudo tee /etc/apt/sources.list.d/docker.list >/dev/null

log "Memasang Docker Engine + Compose plugin"
sudo apt-get update
sudo apt-get install -y \
  docker-ce \
  docker-ce-cli \
  containerd.io \
  docker-buildx-plugin \
  docker-compose-plugin

sudo systemctl enable --now docker

log "Menambahkan user ke grup docker"
sudo groupadd -f docker
sudo usermod -aG docker "$USER"

log "Memasang Node.js 24 + corepack/pnpm"
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo corepack enable

log "Verifikasi Docker"
sudo docker run --rm hello-world
sudo docker compose version

log "Verifikasi Node"
node --version
corepack pnpm --version

cat <<'EOF'

[setup] Selesai.

PENTING: grup docker baru aktif setelah sesi shell dibuka ulang.

Dari Ubuntu WSL, jalankan:

  exit

Lalu buka Ubuntu lagi, atau gunakan:

  newgrp docker

Setelah itu cek tanpa sudo:

  docker version
  docker compose version

Jalankan project dari dalam WSL:

  cd /mnt/d/WEBSITE/penerbitan-sarkap/penerbitan-sastraserkap
  corepack pnpm stack:up

Jika build terasa lambat karena project berada di /mnt/d, salin project ke
home WSL untuk performa lebih baik:

  rsync -a --exclude node_modules --exclude .next \
    /mnt/d/WEBSITE/penerbitan-sarkap/penerbitan-sastraserkap/ \
    ~/penerbitan-sastraserkap/

EOF
