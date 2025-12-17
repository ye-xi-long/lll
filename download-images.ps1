# Download product images script
# Auto download all product images to local images folder

# Create images folder
$imagesDir = ".\images"
if (-not (Test-Path $imagesDir)) {
    New-Item -ItemType Directory -Path $imagesDir | Out-Null
    Write-Host "Created images folder" -ForegroundColor Green
}

# 商品图片列表 - 使用imgur等公共图床的备用图片
$images = @(
    @{url='https://i.imgur.com/YxZQfGZ.jpg'; file='product3.jpg'},
    @{url='https://i.imgur.com/N8zKQpL.jpg'; file='product5.jpg'},
    @{url='https://i.imgur.com/K7mWvRJ.jpg'; file='product6.jpg'},
    @{url='https://i.imgur.com/PqR5nXm.jpg'; file='product8.jpg'},
    @{url='https://i.imgur.com/Zy8LqWp.jpg'; file='product11.jpg'}
)

Write-Host "Start downloading product images..." -ForegroundColor Cyan
Write-Host ""

$success = 0
$failed = 0

foreach ($img in $images) {
    $filePath = Join-Path $imagesDir $img.file
    
    try {
        Write-Host "Downloading: $($img.file)..." -NoNewline
        Invoke-WebRequest -Uri $img.url -OutFile $filePath -TimeoutSec 30 -UseBasicParsing
        Write-Host " [OK]" -ForegroundColor Green
        $success++
    }
    catch {
        Write-Host " [FAILED]: $($_.Exception.Message)" -ForegroundColor Red
        $failed++
    }
    
    Start-Sleep -Milliseconds 500
}

Write-Host ""
Write-Host "Download completed! Success: $success, Failed: $failed" -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Yellow" })
Write-Host "Images saved to: $imagesDir" -ForegroundColor Cyan
