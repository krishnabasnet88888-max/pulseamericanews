$style = @"
<style>/* ads-inline */
.ad-slot{display:flex;justify-content:center;align-items:center;margin:22px auto;max-width:100%;overflow:hidden}
.ad-slot iframe{max-width:100%;border:0}
.ad-slot-wide{max-width:728px}
.ad-slot-side{max-width:160px}
@media(max-width:520px){.ad-slot{margin:16px auto}}
</style>
"@
$enc = New-Object System.Text.UTF8Encoding($false)
Get-ChildItem -Recurse -File -Include *.html,*.htm |
  Where-Object { $_.FullName -notmatch '\\(node_modules|vendor|\.git)\\' } |
  ForEach-Object {
    $p = $_.FullName
    $c = [IO.File]::ReadAllText($p)
    if ($c -notmatch 'ADS-HEAD') { return }
    if ($c -match 'ads-inline') { Write-Host "SKIP  $p"; return }
    $c = $c.Replace('<!-- ADS-HEAD -->', "<!-- ADS-HEAD -->`r`n" + $style)
    [IO.File]::WriteAllText($p, $c, $enc)
    Write-Host "OK    $p"
  }
