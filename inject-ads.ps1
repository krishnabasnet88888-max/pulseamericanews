$head = @"
<!-- ADS-HEAD -->
<script data-cfasync="false" src="https://afders.org/1/66c8f92a30763c751ee081aa25991b9f"></script>
<div class="ad-slot ad-slot-wide">
<script>atOptions = {'key':'b1eedb2d9959911e46305eecc8cf6bd4','format':'iframe','height':90,'width':728,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/b1eedb2d9959911e46305eecc8cf6bd4"></script>
</div>
<div class="ad-slot">
<script>atOptions = {'key':'81d9d9ef8affaff3bb7bff8720d6a7c7','format':'iframe','height':60,'width':468,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/81d9d9ef8affaff3bb7bff8720d6a7c7"></script>
</div>
<div class="ad-slot">
<script>atOptions = {'key':'308dcba45e19f7e5b202dbbe8c2708ba','format':'iframe','height':50,'width':320,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/308dcba45e19f7e5b202dbbe8c2708ba"></script>
</div>
<!-- /ADS-HEAD -->
"@

$mid = @"
<!-- ADS-MID -->
<div class="ad-slot">
<script>atOptions = {'key':'ae6c5957c26248da4ca26a7e3d028525','format':'iframe','height':250,'width':300,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/ae6c5957c26248da4ca26a7e3d028525"></script>
</div>
<script async fetchpriority="high" data-cfasync="false" src="https://bicea.org/21/47f80dbdfdb9901a99f027736a7c8c25"></script>
<div id="container-47f80dbdfdb9901a99f027736a7c8c25"></div>
<!-- /ADS-MID -->
"@

$foot = @"
<!-- ADS-FOOT -->
<script data-cfasync="false" src="https://arwf.org/4/7bbb70b876bbf7e3f5e9c5283af2e761"></script>
<!-- /ADS-FOOT -->
"@

$enc = New-Object System.Text.UTF8Encoding($false)

Get-ChildItem -Recurse -File -Include *.html,*.htm,*.php |
  Where-Object { $_.FullName -notmatch '\\(node_modules|vendor|\.git|backup)\\' } |
  ForEach-Object {
    $p = $_.FullName
    $c = [IO.File]::ReadAllText($p)
    if ($c -match 'ADS-HEAD') { Write-Host "SKIP   $p"; return }
    if ($c -notmatch '(?i)</body>') { Write-Host "NOBODY $p"; return }

    if ($c -match '(?i)</head>') { $c = $c -replace '(?i)</head>', ($head + "`r`n</head>") }
    $paras = [regex]::Matches($c, '(?i)</p>')
    if ($paras.Count -ge 2) {
      $c = $c.Insert($paras[1].Index + 4, "`r`n" + $mid + "`r`n")
    }
    $c = $c.Replace('</body>', ($foot + "`r`n</body>"))
    [IO.File]::WriteAllText($p, $c, $enc)
    Write-Host "OK     $p"
  }
