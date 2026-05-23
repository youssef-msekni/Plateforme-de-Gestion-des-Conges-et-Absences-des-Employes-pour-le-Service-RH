# PowerShell Script to run Spring Boot Backend without global Maven installation
$ErrorActionPreference = "Stop"

$mavenVersion = "3.9.6"
$mavenZip = "apache-maven-$mavenVersion-bin.zip"
$mavenUrl = "https://archive.apache.org/dist/maven/maven-3/$mavenVersion/binaries/$mavenZip"
$localMavenDir = Join-Path $PSScriptRoot ".maven"
$extractedDir = Join-Path $localMavenDir "apache-maven-$mavenVersion"
$mvnCmd = Join-Path $extractedDir "bin\mvn.cmd"

if (-not (Test-Path $mvnCmd)) {
    Write-Host "[INFO] Maven local non detecte. Telechargement de Apache Maven $mavenVersion..." -ForegroundColor Cyan
    if (-not (Test-Path $localMavenDir)) {
        New-Item -ItemType Directory -Path $localMavenDir | Out-Null
    }
    
    $zipPath = Join-Path $localMavenDir $mavenZip
    Write-Host "[INFO] Telechargement depuis $mavenUrl..." -ForegroundColor Gray
    Invoke-WebRequest -Uri $mavenUrl -OutFile $zipPath
    
    Write-Host "[INFO] Extraction des fichiers..." -ForegroundColor Gray
    Expand-Archive -Path $zipPath -DestinationPath $localMavenDir -Force
    
    Write-Host "[INFO] Nettoyage du fichier zip..." -ForegroundColor Gray
    Remove-Item -Path $zipPath -Force
    
    Write-Host "[OK] Maven installe localement avec succes!" -ForegroundColor Green
}

Write-Host "[INFO] Demarrage du backend Spring Boot..." -ForegroundColor Green
& $mvnCmd spring-boot:run
