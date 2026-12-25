$style = @"
<style>/* pulse-ads */
.pulse-ad{display:flex;justify-content:center;margin:22px auto;max-width:100%;overflow:hidden}
.pulse-ad iframe{max-width:100%;border:0;display:block}
.pulse-ad__frame{line-height:0}
@media(max-width:759px){.pulse-ad--wide{display:none}}
@media(max-width:519px){.pulse-ad--med{display:none}}
@media(min-width:520px){.pulse-ad--mob{display:none}}
</style>
"@

$head = @"
<!-- PULSE-ADS -->
<script data-cfasync="false" src="https://afders.org/1/66c8f92a30763c751ee081aa25991b9f"></script>
<div class="pulse-ad pulse-ad--wide"><div class="pulse-ad__frame">
<script>atOptions={'key':'b1eedb2d9959911e46305eecc8cf6bd4','format':'iframe','height':90,'width':728,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/b1eedb2d9959911e46305eecc8cf6bd4"></script>
</div></div>
<div class="pulse-ad pulse-ad--med"><div class="pulse-ad__frame">
<script>atOptions={'key':'81d9d9ef8affaff3bb7bff8720d6a7c7','format':'iframe','height':60,'width':468,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/81d9d9ef8affaff3bb7bff8720d6a7c7"></script>
</div></div>
<div class="pulse-ad pulse-ad--mob"><div class="pulse-ad__frame">
<script>atOptions={'key':'308dcba45e19f7e5b202dbbe8c2708ba','format':'iframe','height':50,'width':320,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/308dcba45e19f7e5b202dbbe8c2708ba"></script>
</div></div>
<!-- /PULSE-ADS -->
"@

$mid = @"
<!-- PULSE-ADS-MID -->
<div class="pulse-ad"><div class="pulse-ad__frame">
<script>atOptions={'key':'ae6c5957c26248da4ca26a7e3d028525','format':'iframe','height':250,'width':300,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/ae6c5957c26248da4ca26a7e3d028525"></script>
</div></div>
<script async fetchpriority="high" data-cfasync="false" src="https://bicea.org/21/47f80dbdfdb9901a99f027736a7c8c25"></script>
<div id="container-47f80dbdfdb9901a99f027736a7c8c25"></div>
<!-- /PULSE-ADS-MID -->
"@

$foot = @"
<!-- PULSE-ADS-FOOT -->
<div class="pulse-ad"><div class="pulse-ad__frame">
<script>atOptions={'key':'1b4140b68f92e2350c498cc456dd5ae5','format':'iframe','height':600,'width':160,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/1b4140b68f92e2350c498cc456dd5ae5"></script>
</div></div>
<div class="pulse-ad"><div class="pulse-ad__frame">
<script>atOptions={'key':'fda5db55dda0276a670d10693ab74854','format':'iframe','height':300,'width':160,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/fda5db55dda0276a670d10693ab74854"></script>
</div></div>
<script data-cfasync="false" src="https://bicea.org/14/685f618b17bd916cc9da13454554d892"></script>
<script data-cfasync="false" src="https://arwf.org/4/7bbb70b876bbf7e3f5e9c5283af2e761"></script>
<!-- /PULSE-ADS-FOOT -->
"@

$enc = New-Object System.Text.UTF8Encoding($false)

Get-ChildItem -Recurse -File -Include *.html,*.htm |
  Where-Object { $_.FullName -notmatch '\\(node_modules|vendor|\.git)\\' } |
  ForEach-Object {
    $p = $_.FullName
    $c = [IO.File]::ReadAllText($p)
    if ($c -match 'PULSE-ADS') { Write-Host "SKIP   $p"; return }
    if ($c -notmatch '(?i)</body>') { Write-Host "NOBODY $p"; return }
    if ($c -match '(?i)</head>') { $c = $c -replace '(?i)</head>', ($style + "`r`n" + $head + "`r`n</head>") }
    $paras = [regex]::Matches($c, '(?i)</p>')
    if ($paras.Count -ge 2) { $c = $c.Insert($paras[1].Index + 4, "`r`n" + $mid + "`r`n") }
    $c = $c.Replace('</body>', ($foot + "`r`n</body>"))
    [IO.File]::WriteAllText($p, $c, $enc)
    Write-Host "OK     $p"
  }
