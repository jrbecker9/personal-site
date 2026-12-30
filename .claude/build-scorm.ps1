<#
    build-scorm.ps1
    Packs each practice activity in scorm/ as a SCORM 1.2 zip that an
    LMS can import: scorm/packages/<activity>-scorm12.zip

    The zips hold the same files the demo course runs, plus the
    imsmanifest.xml written here. Run this after changing anything in
    scorm/ (and after bump-cache.ps1), or the downloads fall behind.

    Usage:
      .\.claude\build-scorm.ps1
#>

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem

$scorm = Join-Path (Split-Path -Parent $PSScriptRoot) 'scorm'
$out = Join-Path $scorm 'packages'
if (-not (Test-Path $out)) { New-Item -ItemType Directory $out | Out-Null }

$utf8 = New-Object System.Text.UTF8Encoding($false)

# The same date on every file, so an unchanged activity gives an unchanged zip
$when = New-Object System.DateTimeOffset(2026, 1, 1, 0, 0, 0, [TimeSpan]::Zero)

foreach ($id in 'start-the-call', 'find-the-need', 'coach-the-call') {
    $html = [IO.File]::ReadAllText((Join-Path $scorm "$id.html"))
    $title = [regex]::Match($html, '<title>(.+?)</title>').Groups[1].Value
    $files = @("$id.html", 'activity.css', 'scorm.js', "$id.js", 'activity.js')
    $list = ($files | ForEach-Object { "      <file href=""$_""/>" }) -join "`r`n"

    $manifest = @"
<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="$id" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="org-$id">
    <organization identifier="org-$id">
      <title>$title</title>
      <item identifier="item-$id" identifierref="res-$id" isvisible="true">
        <title>$title</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res-$id" type="webcontent" adlcp:scormtype="sco" href="$id.html">
$list
    </resource>
  </resources>
</manifest>
"@

    $zip = Join-Path $out "$id-scorm12.zip"
    $stream = [IO.File]::Create($zip)
    $archive = New-Object IO.Compression.ZipArchive($stream, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($name in @('imsmanifest.xml') + $files) {
            if ($name -eq 'imsmanifest.xml') { $text = $manifest }
            else { $text = [IO.File]::ReadAllText((Join-Path $scorm $name)) }
            # The ?v= stamps are for the website; inside a package they do nothing
            if ($name -like '*.html') { $text = $text -replace '\?v=[\d-]+', '' }
            $entry = $archive.CreateEntry($name)
            $entry.LastWriteTime = $when
            $to = $entry.Open()
            $bytes = $utf8.GetBytes($text)
            $to.Write($bytes, 0, $bytes.Length)
            $to.Dispose()
        }
    } finally { $archive.Dispose(); $stream.Dispose() }
    Write-Host ("  {0,-34} {1:N1} KB" -f (Split-Path -Leaf $zip), ((Get-Item $zip).Length / 1KB))
}
