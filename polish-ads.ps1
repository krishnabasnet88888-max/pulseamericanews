$style = @"
<style>/* pulse-ads */
.pulse-ad{display:flex;flex-direction:column;align-items:center;gap:6px;margin:28px auto;max-width:100%;overflow:hidden;contain:layout}
.pulse-ad__label{font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted,#8b8b96);opacity:.7;line-height:1}
.pulse-ad__frame{display:flex;justify-content:center;width:100%;background:rgba(127,127,127,.05);border:1px solid rgba(127,127,127,.15);border-radius:8px;padding:8px;line-height:0}
.pulse-ad iframe{max-width:100%;border:0;display:block;margin:0 auto}
.pulse-ad--wide{max-width:746px}.pulse-ad--wide .pulse-ad__frame{min-height:108px}
.pulse-ad--med{max-width:486px}.pulse-ad--med .pulse-ad__frame{min-height:78px}
.pulse-ad--mob{max-width:338px}.pulse-ad--mob .pulse-ad__frame{min-height:68px}
.pulse-ad--box{max-width:318px}.pulse-ad--box .pulse-ad__frame{min-height:268px}
.pulse-ad--rail{max-width:178px}.pulse-ad--rail .pulse-ad__frame{min-height:318px}
.pulse-ad-row{display:flex;justify-content:center;align-items:flex-start;gap:16px;flex-wrap:wrap;margin:28px auto;max-width:100%}
.pulse-ad-row .pulse-ad{margin:0}
@media(max-width:759px){.pulse-ad--wide{display:none}}
@media(max-width:519px){.pulse-ad--med{display:none}}
@media(min-width:520px){.pulse-ad--mob{display:none}}
@media print{.pulse-ad,.pulse-ad-row{display:none!important}}
</style>
"@

$head = @"
<!-- PULSE-ADS -->
<script data-cfasync="false" src="https://afders.org/1/66c8f92a30763c751ee081aa25991b9f"></script>
<div class="pulse-ad pulse-ad--wide"><span class="pulse-ad__label">Advertisement</span><div class="pulse-ad__frame">
<script>atOptions={'key':'b1eedb2d9959911e46305eecc8cf6bd4','format':'iframe','height':90,'width':728,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/b1eedb2d9959911e46305eecc8cf6bd4"></script>
</div></div>
<div class="pulse-ad pulse-ad--med"><span class="pulse-ad__label">Advertisement</span><div class="pulse-ad__frame">
<script>atOptions={'key':'81d9d9ef8affaff3bb7bff8720d6a7c7','format':'iframe','height':60,'width':468,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/81d9d9ef8affaff3bb7bff8720d6a7c7"></script>
</div></div>
<div class="pulse-ad pulse-ad--mob"><span class="pulse-ad__label">Advertisement</span><div class="pulse-ad__frame">
<script>atOptions={'key':'308dcba45e19f7e5b202dbbe8c2708ba','format':'iframe','height':50,'width':320,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/308dcba45e19f7e5b202dbbe8c2708ba"></script>
</div></div>
<!-- /PULSE-ADS -->
"@

$mid = @"
<!-- PULSE-ADS-MID -->
<div class="pulse-ad pulse-ad--box"><span class="pulse-ad__label">Advertisement</span><div class="pulse-ad__frame">
<script>atOptions={'key':'ae6c5957c26248da4ca26a7e3d028525','format':'iframe','height':250,'width':300,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/ae6c5957c26248da4ca26a7e3d028525"></script>
</div></div>
<div class="pulse-ad"><span class="pulse-ad__label">Advertisement</span><div class="pulse-ad__frame">
<script async fetchpriority="high" data-cfasync="false" src="https://bicea.org/21/47f80dbdfdb9901a99f027736a7c8c25"></script>
<div id="container-47f80dbdfdb9901a99f027736a7c8c25"></div>
</div></div>
<!-- /PULSE-ADS-MID -->
"@

$foot = @"
<!-- PULSE-ADS-FOOT -->
<div class="pulse-ad-row">
<div class="pulse-ad pulse-ad--rail"><span class="pulse-ad__label">Advertisement</span><div class="pulse-ad__frame">
<script>atOptions={'key':'1b4140b68f92e2350c498cc456dd5ae5','format':'iframe','height':600,'width':160,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/1b4140b68f92e2350c498cc456dd5ae5"></script>
</div></div>
<div class="pulse-ad pulse-ad--rail"><span class="pulse-ad__label">Advertisement</span><div class="pulse-ad__frame">
<script>atOptions={'key':'fda5db55dda0276a670d10693ab74854','format':'iframe','height':300,'width':160,'params':{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/fda5db55dda0276a670d10693ab74854"></script>
</div></div>
</div>
<script data-cfasync="false" src="https://bicea.org/14/685f618b17bd916cc9da13454554d892"></script>
<script data-cfasync="false" src="https://arwf.org/4/7bbb70b876bbf7e3f5e9c5283af2e761"></script>
<script>(function(){function s(){document.querySelectorAll('.pulse-ad').forEach(function(a){var f=a.querySelector('.pulse-ad__frame');if(f&&!f.querySelector('iframe,img,ins'))a.style.display='none';});}if(document.readyState==='complete')s();else window.addEventListener('load',s);setTimeout(s,4000);})();</script>
<!-- /PULSE-ADS-FOOT -->
"@

$enc = New-Object System.Text.UTF8Encoding($false)

Get-ChildItem -Recurse -File -Include *.html,*.htm |
  Where-Object { $_.FullName -notmatch '\\(node_modules|vendor|\.git)\\' } |
  ForEach-Object {
    $p = $_.FullName
    $c = [IO.File]::ReadAllText($p)
    if ($c -notmatch 'PULSE-ADS') { Write-Host "SKIP   $p"; return }
    $c = $c -replace '(?s)<style>/\* pulse-ads \*/.*?</style>\s*', ''
    $c = $c -replace '(?s)<!-- PULSE-ADS -->.*?<!-- /PULSE-ADS -->\s*', ''
    $c = $c -replace '(?s)<!-- PULSE-ADS-MID -->.*?<!-- /PULSE-ADS-MID -->\s*', ''
    $c = $c -replace '(?s)<!-- PULSE-ADS-FOOT -->.*?<!-- /PULSE-ADS-FOOT -->\s*', ''
    if ($c -match '(?i)</head>') { $c = $c -replace '(?i)</head>', ($style + "`r`n" + $head + "`r`n</head>") }
    $paras = [regex]::Matches($c, '(?i)</p>')
    if ($paras.Count -ge 2) { $c = $c.Insert($paras[1].Index + 4, "`r`n" + $mid + "`r`n") }
    $c = $c.Replace('</body>', ($foot + "`r`n</body>"))
    [IO.File]::WriteAllText($p, $c, $enc)
    Write-Host "REFRAMED $p"
  }
