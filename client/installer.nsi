Unicode true
Name "XHS CLI"
OutFile "..\.client-build\XhsCLI-win-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\XhsCLI"
RequestExecutionLevel user
SetCompressor lzma
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\XhsCLI"
!include "MUI2.nsh"
!include "FileFunc.nsh"
InstallDirRegKey HKCU "${REGKEY}" "InstallLocation"
!define MUI_ICON "XhsCLI.ico"
!define MUI_UNICON "XhsCLI.ico"
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\XhsCLI.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"

!include "WinMessages.nsh"
!macro UpdatePath action
  ClearErrors
  ExecWait '"$INSTDIR\UserPath.exe" --${action}-path' $0
  IfErrors 0 +2
    Abort "无法运行 XHS CLI 更新用户 PATH"
  StrCmp $0 0 +2
    Abort "更新用户 PATH 失败 ($0)"
  SendMessage 0xffff 0x001A 0 "STR:Environment" /TIMEOUT=5000
!macroend

Section "XHS CLI"
  ReadRegStr $0 HKCU "${REGKEY}" "UninstallString"
  StrCmp $0 "" fresh
  StrCmp $0 '"$INSTDIR\Uninstall.exe"' ready
  MessageBox MB_OK|MB_ICONSTOP "更换安装目录前，请先卸载旧版。账号和浏览器数据将保留。" /SD IDOK
  Abort
fresh:
  ${DirState} "$INSTDIR" $0
  StrCmp $0 1 0 ready
  MessageBox MB_OK|MB_ICONSTOP "请选择空目录安装 XHS CLI。" /SD IDOK
  Abort
ready:
  SetOutPath "$INSTDIR"
  ; Remove language packs left by earlier versions before replacing the runtime.
  Delete "$INSTDIR\chrome-win64\locales\*.pak"
  File /r "${STAGE}\*"
  !insertmacro UpdatePath install
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\XHS CLI.lnk" "$INSTDIR\XhsCLI.exe"
  CreateShortcut "$DESKTOP\XHS CLI.lnk" "$INSTDIR\XhsCLI.exe"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\XhsCLI.exe"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "XHS CLI"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd

Section "Uninstall"
  !insertmacro UpdatePath remove
  Delete "$INSTDIR\bin\xhs.exe"
  RMDir "$INSTDIR\bin"
  Delete "$SMPROGRAMS\XHS CLI.lnk"
  Delete "$DESKTOP\XHS CLI.lnk"
  Delete "$INSTDIR\XhsCLI.exe"
  DeleteRegKey HKCU "${REGKEY}"
  Delete "$INSTDIR\Uninstall.exe"
  Delete "$INSTDIR\UserPath.exe"
  Delete "$INSTDIR\LICENSE"
  RMDir /r "$INSTDIR\chrome-win64"
  RMDir /r "$INSTDIR\cli"
  RMDir "$INSTDIR"
SectionEnd
