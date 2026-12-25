$enc = New-Object System.Text.UTF8Encoding($false)
$rx = [regex]'(?s)<script>\(function\(\)\{function s\(\)\{document\.querySelectorAll\(.+?</script>'
$new = '<script>(function(){var a=[].slice.call(document.querySelectorAll(".pulse-ad"));if(!a.length)return;var t0=Date.now(),t=setInterval(function(){var late=Date.now()-t0>6000;a.forEach(function(x){var f=x.querySelector(".pulse-ad__frame");if(f&&f.querySelector("iframe,img,ins"))x.style.display="";else if(late)x.style.display="none";});if(Date.now()-t0>20000)clearInterval(t);},1500);})();</script>'
Get-ChildItem -Recurse -File -Include *.html,*.htm |
  Where-Object { $_.FullName -notmatch '\\(node_modules|vendor|\.git)\\' } |
  ForEach-Object {
    $p = $_.FullName
    $c = [IO.File]::ReadAllText($p)
    if ($c -notmatch 'pulse-ad__frame') { return }
    $o = $c
    $c = $rx.Replace($c, $new)
    if ($c -ne $o) { [IO.File]::WriteAllText($p, $c, $enc); Write-Host "PATCHED $p" }
  }
