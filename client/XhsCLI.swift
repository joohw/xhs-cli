import AppKit

func installCommand() throws {
    let files = FileManager.default
    let link = "/usr/local/bin/xhs"
    let target = "/Applications/XHS CLI.app/Contents/Resources/xhs"
    guard Bundle.main.bundleURL.path == "/Applications/XHS CLI.app" else {
        throw LaunchError("请将 XHS CLI.app 拖到「应用程序」文件夹，再从那里启动。")
    }
    guard files.isExecutableFile(atPath: target) else {
        throw LaunchError("缺少可执行命令 \(target)，请重新安装客户端。")
    }
    var info = stat()
    if lstat(link, &info) == 0 {
        if (info.st_mode & S_IFMT) == S_IFLNK,
           try files.destinationOfSymbolicLink(atPath: link) == target { return }
        throw LaunchError("\(link) 已被占用。请检查原有命令并解决冲突后重新启动。")
    }
    guard errno == ENOENT else {
        throw LaunchError("无法检查 \(link)（errno \(errno)）。")
    }
    // Both paths are constants. Never run bundle contents with elevated privileges.
    let source = """
    do shell script "/bin/mkdir -p /usr/local/bin && /bin/ln -sh '\(target)' '\(link)'" with administrator privileges with prompt "安装 xhs 命令到 /usr/local/bin，以便终端和 AI 助手调用。"
    """
    guard let script = NSAppleScript(source: source) else {
        throw LaunchError("无法初始化 xhs 命令安装程序。")
    }
    var error: NSDictionary?
    script.executeAndReturnError(&error)
    if let error {
        throw LaunchError("安装 \(link) 失败，请授权后重试。\n\(error)")
    }
    guard try files.destinationOfSymbolicLink(atPath: link) == target else {
        throw LaunchError("安装后检查失败，\(link) 未指向 \(target)。")
    }
}

struct LaunchError: LocalizedError {
    let message: String
    init(_ message: String) { self.message = message }
    var errorDescription: String? { message }
}

do {
    try installCommand()
    let alert = NSAlert()
    alert.messageText = "xhs 命令已安装"
    alert.informativeText = "打开终端，运行 xhs help 查看命令。"
    alert.runModal()
} catch {
    NSApplication.shared.activate(ignoringOtherApps: true)
    NSAlert(error: error).runModal()
    exit(1)
}
