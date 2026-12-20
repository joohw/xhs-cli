# Run only on a clean Windows CI runner.
$ErrorActionPreference = 'Stop'
$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\XhsCLI'
$root = Join-Path $env:RUNNER_TEMP "小红书 CLI $([guid]::NewGuid())"
$links = 'DesktopDirectory','Programs' | ForEach-Object {
    Join-Path ([Environment]::GetFolderPath($_)) 'XHS CLI.lnk'
}
if ((Test-Path $key) -or ((Test-Path $links) -contains $true)) { throw 'Expected a clean runner' }
$shell = New-Object -ComObject Shell.Application
$setup = Resolve-Path '.client-build\XhsCLI-win-x64.exe'
# NSIS requires /D to be the last argument, without quotes.
$install = Start-Process $setup -ArgumentList "/S /D=$root" -Wait -PassThru -WindowStyle Hidden
if ($install.ExitCode) { throw "Installer failed: $($install.ExitCode)" }
if ((Get-ItemPropertyValue $key InstallLocation) -ne $root) { throw 'Wrong install location' }
foreach ($link in $links) {
    if (!(Test-Path -LiteralPath $link)) { throw "Missing shortcut: $link" }
    # WScript.Shell converts targets through the system ANSI code page.
    $target = $shell.NameSpace((Split-Path $link)).ParseName((Split-Path $link -Leaf)).GetLink.Path
    if ($target -ne "$root\XhsCLI.exe") { throw "Invalid shortcut: $link -> $target, expected $root\XhsCLI.exe" }
}
function Get-IconHash([string] $file, [int] $size) {
    $icon = [System.Drawing.Icon]::ExtractIcon($file, 0, $size)
    if (!$icon) { throw "Missing $size px icon in $file" }
    $stream = [IO.MemoryStream]::new()
    try {
        $icon.Save($stream)
        $stream.Position = 0
        (Get-FileHash -InputStream $stream).Hash
    } finally {
        $stream.Dispose()
        $icon.Dispose()
    }
}
foreach ($size in 16,24,32,48,128) {
    $expected = Get-IconHash "$PSScriptRoot\XhsCLI.ico" $size
    foreach ($file in 'XhsCLI.exe','chrome-win64\chrome.exe','chrome-win64\chrome.dll') {
        if ((Get-IconHash "$root\$file" $size) -ne $expected) {
            throw "Wrong $size px icon in $file"
        }
    }
}
& "$root\bin\xhs.exe" help
if ($LASTEXITCODE) { throw 'Installed command failed' }
$uninstall = Start-Process "$root\Uninstall.exe" -ArgumentList '/S' -Wait -PassThru -WindowStyle Hidden
if ($uninstall.ExitCode -or ((Test-Path $links) -contains $true) -or (Test-Path $key) -or (Test-Path $root)) {
    throw 'Uninstall did not clean up the installation'
}
