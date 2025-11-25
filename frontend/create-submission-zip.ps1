# PowerShell script to create zip with both folders
$backendPath = "C:\Users\DimitriG\Documents\GitHub\HACKATHON_2025"
$frontendPath = "C:\Users\DimitriG\Documents\GitHub\RFHL-Portals-Hackathon_FRONTEND-2025"
$outputZip = "C:\Users\DimitriG\Documents\GitHub\AWS_OneBankRail.zip"

Write-Host "Starting zip creation process..."

# Remove existing zip if it exists
if (Test-Path $outputZip) {
    Write-Host "Removing existing zip file..."
    Remove-Item $outputZip -Force
}

# Create temp directory for staging
$tempDir = New-TemporaryFile | ForEach-Object { Remove-Item $_; New-Item -ItemType Directory -Path $_ }
$backendDest = Join-Path $tempDir "AWS_BACKEND"
$frontendDest = Join-Path $tempDir "AWS_FRONTEND"

Write-Host "Temp directory: $tempDir"

# Function to copy directory with exclusions
function Copy-DirectoryWithExclusions {
    param(
        [string]$SourcePath,
        [string]$DestPath,
        [string[]]$ExcludePatterns
    )
    
    if (-not (Test-Path $SourcePath)) {
        Write-Host "WARNING: Source path does not exist: $SourcePath"
        return
    }
    
    New-Item -ItemType Directory -Path $DestPath -Force | Out-Null
    
    Get-ChildItem -Path $SourcePath -Recurse -File | Where-Object {
        $relativePath = $_.FullName.Substring($SourcePath.Length + 1)
        $shouldExclude = $false
        foreach ($pattern in $ExcludePatterns) {
            if ($relativePath -like $pattern) {
                $shouldExclude = $true
                break
            }
        }
        -not $shouldExclude
    } | ForEach-Object {
        $relativePath = $_.FullName.Substring($SourcePath.Length + 1)
        $destFile = Join-Path $DestPath $relativePath
        $destDir = Split-Path $destFile -Parent
        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        }
        Copy-Item $_.FullName -Destination $destFile -Force
    }
    
    # Copy directories (excluding excluded ones)
    Get-ChildItem -Path $SourcePath -Recurse -Directory | Where-Object {
        $relativePath = $_.FullName.Substring($SourcePath.Length + 1)
        $shouldExclude = $false
        foreach ($pattern in $ExcludePatterns) {
            if ($relativePath -like $pattern -or $relativePath -like "$pattern\*") {
                $shouldExclude = $true
                break
            }
        }
        -not $shouldExclude
    } | ForEach-Object {
        $relativePath = $_.FullName.Substring($SourcePath.Length + 1)
        $destDir = Join-Path $DestPath $relativePath
        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        }
    }
}

# Common exclusion patterns
$commonExclusions = @(
    "node_modules\*",
    ".git\*",
    "dist\*",
    "build\*",
    ".next\*",
    ".vite\*",
    "__pycache__\*",
    "*.pyc",
    ".venv\*",
    "venv\*",
    ".env.local",
    ".DS_Store",
    "*.log",
    "pnpm-lock.yaml",
    "package-lock.json",
    ".pnp\*",
    ".yarn\*",
    "coverage\*",
    ".nyc_output\*"
)

# Copy backend with exclusions
Write-Host "Copying backend folder (HACKATHON_2025) to AWS_BACKEND..."
if (Test-Path $backendPath) {
    Copy-DirectoryWithExclusions -SourcePath $backendPath -DestPath $backendDest -ExcludePatterns $commonExclusions
    Write-Host "Backend copied successfully"
} else {
    Write-Host "ERROR: Backend path not found: $backendPath"
}

# Copy frontend with exclusions
Write-Host "Copying frontend folder (RFHL-Portals-Hackathon_FRONTEND-2025) to AWS_FRONTEND..."
if (Test-Path $frontendPath) {
    Copy-DirectoryWithExclusions -SourcePath $frontendPath -DestPath $frontendDest -ExcludePatterns $commonExclusions
    Write-Host "Frontend copied successfully"
} else {
    Write-Host "ERROR: Frontend path not found: $frontendPath"
}

# Create zip file
Write-Host "Creating zip file: $outputZip"
Compress-Archive -Path "$tempDir\*" -DestinationPath $outputZip -Force

# Cleanup
Write-Host "Cleaning up temp directory..."
Remove-Item $tempDir -Recurse -Force

Write-Host ""
Write-Host "=========================================="
Write-Host "SUCCESS! Zip created at:"
Write-Host $outputZip
Write-Host "=========================================="
Write-Host ""
Write-Host "Contents:"
Write-Host "  - AWS_BACKEND/ (from HACKATHON_2025)"
Write-Host "  - AWS_FRONTEND/ (from RFHL-Portals-Hackathon_FRONTEND-2025)"
Write-Host ""

