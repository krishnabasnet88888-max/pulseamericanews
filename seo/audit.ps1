$ErrorActionPreference = "Continue"
$Base  = "https://pulseamericanews.com"
$Out   = "seo/audit-raw"
New-Item -ItemType Directory -Force -Path $Out | Out-Null

$Paths = @(
  "/usa/fha-flood-disclosure-rule-hud.html",
  "/usa/fha-flood-notice-timeline.html",
  "/usa/fha-flood-certificate.html",
  "/usa/zone-x-fha-loan.html",
  "/usa/nfip-30-day-wait.html",
  "/usa/fha-flood-insurance-cost-monthly.html",
  "/usa/basement-flood-cover-nfip.html",
  "/usa/fema-map-revision-delay.html",
  "/usa/fema-map-revision-backlog.html",
  "/usa/flood-zone-seller-disclosure-state.html",
  "/usa/elevation-certificate-cost.html",
  "/usa/nfip-premium-cap-2027.html",
  "/uk/cmhc-vs-fha-flood.html",
  "/au/lmi-vs-fha-flood.html",
  "/world/canada/cmhc-vs-fha-flood.html",
  "/sitemap.xml",
  "/sitemap-news.xml",
  "/sitemap-index.xml",
  "/sitemap.html",
  "/ads.txt",
  "/lite/usa/fha-flood-disclosure-rule-hud.html"
)

$Surfaces = [ordered]@{
  canonical         = 'rel="canonical"'
  hreflang          = 'hreflang='
  robotsMeta        = '<meta name="robots"'
  maxImagePreview   = 'max-image-preview'
  articleSchema     = '"@type":"Article"'
  newsArticleSchema = '"@type":"NewsArticle"'
  faqSchema         = '"@type":"FAQPage"'
  authorSameAs      = '"sameAs"'
  dateModified      = '"dateModified"'
  speakable         = '"speakable"'
  sitemapRef        = 'rel="sitemap"'
  tagBlock          = 'id="tag-block"'
  faqBlock          = 'id="faq"'
  hero1600          = '1600'
}

$rows = @()
foreach ($p in $Paths) {
  $url  = "$Base$p"
  $safe = ($p -replace '[\\/:*?"<>|]', '_')
  try {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 25 -MaximumRedirection 5
    $code = $r.StatusCode
    $html = $r.Content
    Set-Content -Path "$Out\$safe.html" -Value $html -Encoding utf8
  } catch {
    $code = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }
    $html = ""
    Set-Content -Path "$Out\$safe.html" -Value "" -Encoding utf8
  }

  $lineOf = {
    param($needle)
    if (-not $html) { return "-" }
    $i = 1
    foreach ($l in ($html -split "`n")) {
      if ($l -match [regex]::Escape($needle)) { return $i }
      $i++
    }
    return "-"
  }

  $rec = [ordered]@{ URL = $p; Status = $code; Bytes = $html.Length }
  foreach ($k in $Surfaces.Keys) {
    $present = if ($html -and $html -match [regex]::Escape($Surfaces[$k])) { "YES" } else { "NO" }
    $line    = if ($present -eq "YES") { & $lineOf $Surfaces[$k] } else { "-" }
    $rec["$k`_present"] = $present
    $rec["$k`_line"]    = $line
  }
  $rec["internalLinks"] = if ($html) { ([regex]::Matches($html, 'href="/')).Count } else { 0 }
  $rows += [pscustomobject]$rec
}

$rows | Export-Csv -Path "seo/audit-surfaces.csv" -NoTypeInformation -Encoding utf8
$rows | Format-Table URL, Status, canonical_present, robotsMeta_present, maxImagePreview_present, faqSchema_present, tagBlock_present, internalLinks -AutoSize

Write-Host "`n--- SURFACES PRESENT BUT WRONG ---"
$rows | Where-Object {
  $_.canonical_present -eq "YES" -or $_.hreflang_present -eq "YES"
} | Select-Object URL, canonical_line, hreflang_line | Format-Table -AutoSize

Write-Host "`n--- HERO WIDTH ---"
foreach ($f in Get-ChildItem "$Out\*fha-flood*") {
  $w = Select-String -Path $f.FullName -Pattern 'width="(\d+)"' -AllMatches |
       ForEach-Object { $_.Matches.Groups[1].Value }
  "{0}: {1}" -f $f.Name, ($w -join ",")
}

Write-Host "`n--- CANONICAL CONVENTION SPLIT ---"
$rows | ForEach-Object {
  $c = Select-String -Path "$Out\$($_ .URL -replace '[\\/:*?"<>|]','_').html" -Pattern 'rel="canonical" href="([^"]+)"'
  if ($c) { [pscustomobject]@{ URL = $_.URL; Canonical = $c.Matches.Groups[1].Value } }
} | Format-Table -AutoSize