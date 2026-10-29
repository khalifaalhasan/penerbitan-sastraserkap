#Requires -RunAsAdministrator

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "[setup] Memasang WSL2 + Ubuntu." -ForegroundColor Cyan
Write-Host "[setup] Setelah selesai, reboot laptop lalu buka Ubuntu dari Start Menu." -ForegroundColor Yellow
Write-Host ""

wsl --install -d Ubuntu

if ($LASTEXITCODE -ne 0) {
    throw "Instalasi WSL gagal. Pastikan virtualization (VT-x/AMD-V) aktif di BIOS."
}

Write-Host ""
Write-Host "[setup] WSL berhasil dipasang." -ForegroundColor Green
Write-Host "[setup] REBOOT laptop sekarang." -ForegroundColor Yellow
Write-Host "[setup] Setelah reboot, buka Ubuntu, buat user Linux, lalu jalankan:" -ForegroundColor Yellow
Write-Host ""
Write-Host "  cd /mnt/d/WEBSITE/penerbitan-sarkap/penerbitan-sastraserkap"
Write-Host "  bash scripts/setup-wsl-docker.sh"
Write-Host ""
