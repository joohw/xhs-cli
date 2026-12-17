Unicode true
Name "XHS CLI"
OutFile "..\.client-build\XhsCLI-win-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\XhsCLI"
RequestExecutionLevel user
SetCompressor lzma
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\XhsCLI"
!include "MUI2.nsh"
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_INSTFILES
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
  SetOutPath "$INSTDIR"
  ; Remove language packs left by earlier versions before replacing the runtime.
  Delete "$INSTDIR\chrome-win64\locales\*.pak"
  File /r "${STAGE}\*"
  !insertmacro UpdatePath install
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "XHS CLI"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd

Section "Uninstall"
  !insertmacro UpdatePath remove
  Delete "$INSTDIR\bin\xhs.exe"
  RMDir "$INSTDIR\bin"
  DeleteRegKey HKCU "${REGKEY}"
  Delete "$INSTDIR\Uninstall.exe"
  Delete "$INSTDIR\UserPath.exe"
  Delete "$INSTDIR\LICENSE"
  RMDir /r "$INSTDIR\chrome-win64"
  RMDir /r "$INSTDIR\cli"
  RMDir "$INSTDIR"
SectionEnd
