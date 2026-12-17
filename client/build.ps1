$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot\.."
if ((node -p 'process.arch') -ne 'x64') { throw 'Expected x64 Node' }
$stage = Join-Path $PWD ".client-build\stage-$([guid]::NewGuid())"
New-Item -Type Directory "$stage\cli","$stage\bin" | Out-Null
$zip = '.client-build\runtime.zip'
if (!(Test-Path $zip)) {
    curl.exe -fsSL 'https://storage.googleapis.com/chrome-for-testing-public/159.0.8154.107/win64/chrome-win64.zip' -o "$zip.tmp"
    if ($LASTEXITCODE) { throw 'Chrome download failed' }
    Move-Item "$zip.tmp" $zip
}
if ((Get-FileHash $zip).Hash -ne '7EAC7362D6C9208BCC0ADD657AA0EA3DB41D04F053C8315FED47E0FD36503B99') { throw 'Invalid Chrome checksum' }
tar.exe -xf $zip -C $stage
if ($LASTEXITCODE) { throw 'Chrome extraction failed' }
$locales = "$stage\chrome-win64\locales"
if (!(Test-Path "$locales\zh-CN.pak")) { throw 'Missing Chinese locale' }
Get-ChildItem $locales -Filter *.pak | Where-Object Name -notmatch '^zh-CN(_(FEMININE|MASCULINE|NEUTER))?\.pak$' | Remove-Item
Copy-Item LICENSE $stage
Copy-Item dist,package.json,package-lock.json "$stage\cli" -Recurse
npm ci --omit=dev --ignore-scripts --prefix "$stage\cli"
if ($LASTEXITCODE) { throw 'Dependency installation failed' }
Copy-Item (node -p "process.execPath") "$stage\cli\node.exe"
curl.exe -fsSL "https://raw.githubusercontent.com/nodejs/node/$(node -v)/LICENSE" -o "$stage\cli\NODE-LICENSE.txt"
if ($LASTEXITCODE) { throw 'Node license download failed' }
$compiler = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $compiler /nologo /target:exe "/out:$stage\bin\xhs.exe" client\Command.cs
if ($LASTEXITCODE) { throw 'Launcher compilation failed' }
& $compiler /nologo /target:exe "/out:$stage\UserPath.exe" client\UserPath.cs
if ($LASTEXITCODE) { throw 'PATH helper compilation failed' }
& "$stage\bin\xhs.exe" help
if ($LASTEXITCODE) { throw 'Packaged CLI smoke test failed' }
makensis.exe /V2 "/DSTAGE=$stage" client\installer.nsi
if ($LASTEXITCODE) { throw 'Installer compilation failed' }
