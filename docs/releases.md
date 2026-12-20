# 安装包和扩展发布

发布目标为 Cloudflare R2 的 `xhs-cli-releases`，绑定 https://downloads.xhs-cli.com 。GitHub Actions 使用变量 `R2_RELEASE_BUCKET` 和仓库机密 `CLOUDFLARE_ACCOUNT_ID`、`CLOUDFLARE_API_TOKEN`（限制为该桶的对象读写）、`EXTENSION_SIGNING_KEY`（RSA PKCS#8 DER 的 Base64）。限制发布标签和工作流的写入权限。

上传任务使用账户级 R2 API 令牌，只需为目标桶授予对象读写权限。工作流调用 Cloudflare 的令牌验证接口获取 ID，在运行器内生成 S3 凭据并通过 AWS CLI 上传。参见 [R2 认证说明](https://developers.cloudflare.com/r2/api/tokens/)。

## 扩展

首次上线先发布内置扩展，再发布包含更新器的客户端。用户需安装一次新版客户端。后续仅更新扩展时，递增 client/extension/manifest.json 的三段版本号，推送对应的 `extension-vX.Y.Z` 标签。首次版本为 `extension-v1.0.0`。

工作流测试后用 RSA-SHA256 签名，使用清单中的 SPKI 公钥验签。扩展包上限为 2 MiB，包含脚本、页面、样式、清单和 PNG 图标。账号配置仅在本机生成。工作流先写入 `extension/v1/X.Y.Z.json`，再写入 `extension/v1/latest.txt`。版本文件缓存一年，latest 必须重新验证。勿复用已发布的版本号。

如果发布流程在上传前失败，修复后可在 main 手动运行 Publish extension。工作流会确认扩展目录与对应标签的内容一致，再重新签名上传。

每次启动浏览器时验证缓存版本，后台下载更新并验签，通过后原子写入独立版本目录，下次启动生效。签名异常时停止加载并报错。更换公钥会改变扩展 ID，需更新客户端并使用新通道。

## 客户端

Windows 安装包不带 Authenticode 签名。发布前，工作流在独立的 Windows 运行器上测试安装、快捷方式、命令和卸载。下载后可用发布附件中的 `SHA256SUMS` 核对文件。

使用分支上的 Build installers 手动构建检查 Windows x64 和 macOS arm64、x64。正式发布时更新 package.json 和锁文件，推送对应的 `vX.Y.Z` 标签。macOS 发布构建执行签名和公证。检查 R2 的 `desktop/latest.txt`、`desktop/latest/SHA256SUMS` 和 GitHub Release 附件。

如果运行器调度失败，需要使用更新后的工作流重建尚未发布的安装包，可在 main 手动运行 Build installers，在 `release_tag` 填入原标签。所有构建均检出该标签，保留签名、公证和校验步骤。留空时只构建测试包。
